/* vmrender.js — shared three.js scenes + stylized post pass for the VictoriaMetrics deck explorations.
   Exposes window.VMRender.mount(canvas, opts) -> { set(opts), dispose() }.
   Styles: clean | fine | halftone | ps1. Scenes: title | cardinality | storage | pipeline.
   Drag rotates the camera; it stops exactly where released (no inertia, no snapping) and the angle survives remounts. */
(function () {
  var STYLE = { clean: 0, fine: 1, halftone: 2, ps1: 3 };
  var SCALE = { clean: 1, fine: 1.5, halftone: 1, ps1: 2 };

  var POST_FRAG = [
    'uniform sampler2D tC; uniform sampler2D tN; uniform sampler2D tD;',
    'uniform vec2 res; uniform float thick; uniform int mode; uniform vec3 ink; uniform float dot;',
    'varying vec2 vUv;',
    'float b2(vec2 a){ a = floor(a); return fract(a.x * 0.5 + a.y * a.y * 0.75); }',
    'float bayer(vec2 a){ return b2(0.5 * a) * 0.25 + b2(a); }',
    'float ps1d(vec2 p){ float x = mod(floor(p.x), 4.0); float y = mod(floor(p.y), 4.0);',
    '  vec4 r = y < 0.5 ? vec4(-4.0, 0.0, -3.0, 1.0) : y < 1.5 ? vec4(2.0, -2.0, 3.0, -1.0) : y < 2.5 ? vec4(-3.0, 1.0, -4.0, 0.0) : vec4(3.0, -1.0, 2.0, -2.0);',
    '  return x < 0.5 ? r.x : x < 1.5 ? r.y : x < 2.5 ? r.z : r.w; }',
    'vec2 dirAt(int i){ return i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : i == 3 ? vec2(0.0, -1.0) : i == 4 ? vec2(0.7, 0.7) : i == 5 ? vec2(-0.7, 0.7) : i == 6 ? vec2(0.7, -0.7) : vec2(-0.7, -0.7); }',
    'void main(){',
    '  float d0 = texture2D(tD, vUv).x; vec3 n0 = texture2D(tN, vUv).xyz; vec3 c = texture2D(tC, vUv).rgb;',
    '  float ed = 0.0; float en = 0.0;',
    '  for (int i = 0; i < 8; i++) { vec2 o = dirAt(i) * thick / res; float d1 = texture2D(tD, vUv + o).x;',
    '    ed = max(ed, abs(d1 - d0)); en = max(en, distance(texture2D(tN, vUv + o).xyz, n0)); }',
    '  float edge = thick > 0.01 ? max(step(0.0025, ed), step(0.3, en)) : 0.0;',
    '  if (d0 > 0.99999) { gl_FragColor = vec4(mix(c, ink, edge), 1.0); return; }',
    '  float v = max(max(c.r, c.g), c.b); vec3 hue = c / max(v, 0.001); vec3 col;',
    '  if (mode == 0) { float q = v > 0.9 ? 1.0 : v > 0.66 ? 0.76 : 0.54; col = hue * q; }',
    '  else if (mode == 1) { float q = floor(v * 10.0 + bayer(gl_FragCoord.xy)) / 10.0; col = hue * q; }',
    '  else if (mode == 2) { vec2 p = gl_FragCoord.xy; vec2 r = vec2(p.x + p.y, p.x - p.y) * 0.7071;',
    '    vec2 cell = mod(r, dot) - dot * 0.5; float dist = length(cell) / (dot * 0.5);',
    '    float cov = clamp((0.95 - v) * 1.7, 0.0, 1.0); float inDot = step(dist, sqrt(cov) * 1.05);',
    '    col = mix(hue * 0.98, hue * 0.46, inDot); }',
    '  else { vec3 c8 = clamp(c * 255.0 + ps1d(gl_FragCoord.xy), 0.0, 255.0); col = floor(c8 / 8.0) / 31.0; }',
    '  gl_FragColor = vec4(mix(col, ink, edge), 1.0);',
    '}'
  ].join('\n');

  function mount(canvas, opts) {
    var T = window.THREE;
    opts = Object.assign({ scene: 'pipeline', style: 'clean', zoom: 6, center: [0.5, 0.55], thick: 1.5, onState: null, target: [0, 0.6, 0] }, opts || {});
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: false, alpha: false });
    renderer.setPixelRatio(1);
    var BG = new T.Color(0x120a1f);
    var W = 2, H = 2, rtC, rtN;
    var scene = new T.Scene(); scene.background = BG;
    var cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 120);
    cam.layers.enable(1);
    scene.add(new T.AmbientLight(0xffffff, 0.35));
    var sun = new T.DirectionalLight(0xffffff, 0.8); sun.position.set(0.35, 1, 0.6); scene.add(sun);

    var snapU = { value: new T.Vector2(1, 1) }, snapOn = { value: 0 };
    function mat(color) {
      var m = new T.MeshLambertMaterial({ color: color });
      m.onBeforeCompile = function (sh) {
        sh.uniforms.uSnap = snapU; sh.uniforms.uSnapOn = snapOn;
        sh.vertexShader = 'uniform vec2 uSnap; uniform float uSnapOn;\n' + sh.vertexShader.replace('#include <project_vertex>',
          '#include <project_vertex>\n if (uSnapOn > 0.5) { gl_Position.xy = floor(gl_Position.xy / gl_Position.w * uSnap + 0.5) / uSnap * gl_Position.w; }');
      };
      return m;
    }
    var M = { body: mat(0xc9b6ff), accent: mat(0xff9f45), white: mat(0xffffff), deep: mat(0x9d82e6), blue: mat(0x8fb4ff) };

    // fading 3D dot floor (layer 1: excluded from the normal/edge pass, no depth writes)
    var R = 17, pts = [];
    for (var x = -R; x <= R; x++) for (var z = -R; z <= R; z++) if (x * x + z * z < R * R) pts.push(x, 0, z);
    var dg = new T.BufferGeometry(); dg.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    var dotU = { size: { value: 3 }, radius: { value: R }, color: { value: new T.Color(0xb79cff) } };
    var dots = new T.Points(dg, new T.ShaderMaterial({
      uniforms: dotU, transparent: true, depthWrite: false,
      vertexShader: 'uniform float size; uniform float radius; varying float vD; void main(){ vD = length(position.xz) / radius; gl_PointSize = size; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 color; varying float vD; void main(){ if (length(gl_PointCoord - 0.5) > 0.5) discard; float a = pow(clamp(1.0 - vD, 0.0, 1.0), 0.9) * 0.95; gl_FragColor = vec4(color, a); }'
    }));
    dots.layers.set(1); dots.renderOrder = 10; dots.position.y = -0.001; scene.add(dots);

    var root = new T.Group(); scene.add(root);
    var api = { T: T, root: root, M: M, state: function (s) { if (opts.onState) opts.onState(s); } };
    var update = (SCENES[opts.scene] || SCENES.pipeline)(api);

    var normalMat = new T.MeshNormalMaterial();
    var u = { tC: { value: null }, tN: { value: null }, tD: { value: null }, res: { value: new T.Vector2() }, thick: { value: 1.5 }, mode: { value: 0 }, ink: { value: new T.Vector3(0.027, 0.012, 0.051) }, dot: { value: 5 } };
    var post = new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: POST_FRAG });
    var qScene = new T.Scene(), qCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    qScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), post));

    var views = window.__vmViews || (window.__vmViews = {}); var vkey = opts.key || (opts.scene + ':' + (document.title || ''));
    var saved = views[vkey]; try { if (!saved && window.sessionStorage) saved = JSON.parse(sessionStorage.getItem('vmview:' + vkey) || 'null'); } catch (err) {}
    var az = saved ? saved.az : Math.PI / 4, el = saved ? saved.el : Math.atan(1 / Math.SQRT2), drag = null;
    function saveView() { views[vkey] = { az: az, el: el }; try { if (window.sessionStorage) sessionStorage.setItem('vmview:' + vkey, JSON.stringify(views[vkey])); } catch (err) {} }
    function size() {
      var dpr = Math.min(2, window.devicePixelRatio || 1), sc = SCALE[opts.style] || 1;
      var cw = canvas.clientWidth || canvas.width, ch = canvas.clientHeight || canvas.height;
      W = Math.max(2, Math.round(cw * dpr / sc)); H = Math.max(2, Math.round(ch * dpr / sc));
      renderer.setSize(W, H, false);
      if (rtC) { rtC.dispose(); rtN.dispose(); }
      rtC = new T.WebGLRenderTarget(W, H); rtC.depthTexture = new T.DepthTexture(W, H); rtC.depthTexture.type = T.UnsignedIntType;
      rtN = new T.WebGLRenderTarget(W, H);
      u.tC.value = rtC.texture; u.tN.value = rtN.texture; u.tD.value = rtC.depthTexture; u.res.value.set(W, H);
      var px = dpr / sc;
      u.thick.value = opts.thick * px; u.mode.value = STYLE[opts.style] || 0; u.dot.value = Math.max(3, Math.round(5 * px));
      dotU.size.value = Math.max(2, Math.round(3.2 * px));
      snapU.value.set(W / 2, H / 2); snapOn.value = opts.style === 'ps1' ? 1 : 0;
    }
    size();

    function placeCam() {
      var f = opts.zoom, a = W / H, fx = opts.center[0], fy = opts.center[1];
      cam.left = -2 * f * a * fx; cam.right = 2 * f * a * (1 - fx); cam.top = 2 * f * fy; cam.bottom = -2 * f * (1 - fy);
      cam.updateProjectionMatrix();
      var t = opts.target, d = 40;
      cam.position.set(t[0] + d * Math.cos(el) * Math.sin(az), t[1] + d * Math.sin(el), t[2] + d * Math.cos(el) * Math.cos(az));
      cam.lookAt(t[0], t[1], t[2]);
    }
    function down(e) { drag = { x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch (err) {} e.preventDefault(); }
    function move(e) { if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY }; az -= dx * 0.008; el = Math.max(0.12, Math.min(1.25, el + dy * 0.006)); saveView(); }
    function up() { if (drag) saveView(); drag = null; }
    canvas.style.touchAction = 'none'; canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

    var visible = true, io = null;
    if (window.IntersectionObserver) { io = new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }); io.observe(canvas); }
    var raf = 0, last = performance.now(), t0 = last;
    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (!visible) { last = now; return; }
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      update(dt, (now - t0) / 1000);
      placeCam();
      renderer.setRenderTarget(rtC); renderer.render(scene, cam);
      cam.layers.disable(1); scene.overrideMaterial = normalMat; scene.background = null; renderer.setClearColor(0x000000, 1);
      renderer.setRenderTarget(rtN); renderer.render(scene, cam);
      scene.overrideMaterial = null; scene.background = BG; cam.layers.enable(1);
      renderer.setRenderTarget(null); renderer.render(qScene, qCam);
    }
    raf = requestAnimationFrame(tick);
    return {
      set: function (o) { var resize = (o.style && o.style !== opts.style); Object.assign(opts, o); if (resize) size(); else { u.thick.value = opts.thick * (Math.min(2, window.devicePixelRatio || 1) / (SCALE[opts.style] || 1)); } },
      dispose: function () { cancelAnimationFrame(raf); if (io) io.disconnect(); canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); renderer.dispose(); }
    };
  }

  // ---------- scenes ----------
  function boxMesh(api, w, h, d, m) { var me = new api.T.Mesh(new api.T.BoxGeometry(w, h, d), m); return me; }
  function stacker(api, ox, oz, opts) {
    // samples fall onto a stack of parts; every N samples a part drops in; at K parts they merge
    var T = api.T, parent = api.root, PW = opts.pw || 3, PD = opts.pd || 2, PH = 0.5, GAP = 0.12; ox += PW / 2; oz += PD / 2;
    var parts = [], samples = [], absorbed = 0, merging = null, ts = 0;
    function topY() { var y = 0; parts.forEach(function (p) { y = Math.max(y, p.userData.ty + p.userData.h); }); return y; }
    function addPart(h, m, fromY) { var p = boxMesh(api, PW, h, PD, m); p.userData = { h: h, ty: parts.length ? topY() + GAP : 0 }; p.position.set(ox, (fromY == null ? p.userData.ty : fromY) + h / 2, oz); parent.add(p); parts.push(p); return p; }
    addPart(PH * 2.2, api.M.body); addPart(PH, api.M.body);
    return function (dt) {
      ts -= dt;
      if (ts <= 0 && !merging) { ts = opts.rate || 0.16; var s = boxMesh(api, 0.3, 0.3, 0.3, api.M.white); s.position.set(ox + (Math.random() - 0.5) * (PW - 0.6), 5.5, oz + (Math.random() - 0.5) * (PD - 0.6)); parent.add(s); samples.push(s); }
      var ty = topY();
      for (var i = samples.length - 1; i >= 0; i--) { var s2 = samples[i]; s2.position.y -= dt * 9; if (s2.position.y < ty + 0.15) { parent.remove(s2); samples.splice(i, 1); absorbed++; } }
      if (absorbed >= (opts.per || 7) && !merging) { absorbed = 0; addPart(PH, api.M.body, ty + 3); }
      parts.forEach(function (p) { var target = p.userData.ty + p.userData.h / 2; p.position.y += (target - p.position.y) * Math.min(1, dt * 7); });
      if (!merging && parts.length >= (opts.max || 5)) merging = { t: 0 };
      if (merging) {
        merging.t += dt;
        if (merging.t < 0.5) parts.forEach(function (p, i) { if (i > 0) p.material = api.M.accent; });
        else {
          var k = Math.min(1, (merging.t - 0.5) / 0.6);
          parts.forEach(function (p, i) { if (i > 0) { p.userData.ty = parts[0].userData.h + GAP + (i - 1) * (PH + GAP) * (1 - k); p.scale.y = Math.max(0.05, 1 - k); } });
          if (k >= 1) {
            parts.slice(1).forEach(function (p) { parent.remove(p); });
            var h0 = parts[0].userData.h; parts.length = 1;
            var m = addPart(PH * 1.6, api.M.accent); m.userData.ty = h0 + GAP; m.position.y = m.userData.ty + m.userData.h / 2;
            setTimeout(function () { m.material = api.M.body; }, 500);
            if (h0 > PH * 5) { parent.remove(parts[0]); parts.shift(); parts[0].userData.ty = 0; }
            merging = null;
          }
        }
      }
    };
  }
  var SCENES = {
    title: function (api) { return stacker(api, -2, -1, { pw: 4, pd: 3 }); },
    cardinality: function (api) {
      var T = api.T, PX = 10, PZ = 10, PY = 4, N = PX * PZ * PY, g = 0.62, s = 0.46;
      var mesh = new T.InstancedMesh(new T.BoxGeometry(s, s, s), api.M.body, N); api.root.add(mesh);
      var cells = [];
      for (var y = 0; y < PY; y++) for (var z = 0; z < PZ; z++) for (var x = 0; x < PX; x++) {
        var at = (y === 0 && z === 0) ? x * 0.12 : (y === 0 ? 1.6 + z * 0.3 + x * 0.015 : 5 + (y - 1) * 1.3 + z * 0.06 + x * 0.006);
        cells.push({ p: [(x - PX / 2 + 0.5) * g, y * g + s / 2, (z - PZ / 2 + 0.5) * g], at: at });
      }
      var m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), sc = new T.Vector3(), lastUi = -1, LOOP = 13;
      return function (dt, t) {
        var tt = t % LOOP, out = tt > 11.6 ? Math.min(1, (tt - 11.6) / 0.8) : 0, shown = 0;
        for (var i = 0; i < N; i++) {
          var c = cells[i], k = Math.min(1, Math.max(0, (tt - c.at) / 0.3)); if (k > 0) shown++;
          var e = k * (1 - out); v.set(c.p[0], c.p[1] + (1 - Math.min(1, k)) * 1.5, c.p[2]); sc.setScalar(Math.max(0.0001, e));
          m4.compose(v, q, sc); mesh.setMatrixAt(i, m4);
        }
        mesh.instanceMatrix.needsUpdate = true;
        if (t - lastUi > 0.15) { lastUi = t; api.state({ count: (shown * 2500).toLocaleString('en-US'), phase: tt < 1.6 ? 'pods' : tt < 5 ? '\u00d7 services' : tt < 11.6 ? '\u00d7 clusters' : 'reset' }); }
      };
    },
    storage: function (api) {
      var T = api.T, root = api.root;
      // left: Prometheus head plate + disk plate; samples fill per-series rows, full rows become chunks
      var LX = -4;
      var head = boxMesh(api, 4, 0.3, 4, api.M.deep); head.position.set(LX, 0.15, -1); root.add(head);
      var disk = boxMesh(api, 4, 0.3, 2, api.M.deep); disk.position.set(LX, 0.15, 3); root.add(disk);
      var rows = [], flying = [], stored = [];
      for (var r = 0; r < 4; r++) rows.push({ z: -2.5 + r * 1.0, n: 0, t: Math.random() * 0.4, items: [] });
      var sG = new T.BoxGeometry(0.34, 0.34, 0.34), cG = new T.BoxGeometry(3.2, 0.26, 0.5);
      var right = stacker(api, 3, -1, { pw: 3, pd: 3, max: 4 });
      return function (dt, t) {
        rows.forEach(function (row) {
          row.t -= dt;
          if (row.t <= 0 && row.n < 7) { var m = new T.Mesh(sG, api.M.white); m.position.set(LX - 1.5 + row.n * 0.5, 3.5, row.z); m.userData.ty = 0.47; root.add(m); row.items.push(m); row.n++; row.t = 0.15 + Math.random() * 0.4; }
          var landed = true; row.items.forEach(function (m) { m.position.y = Math.max(m.userData.ty, m.position.y - dt * 9); if (m.position.y > m.userData.ty) landed = false; });
          if (row.n === 7 && landed && row.t <= 0) {
            row.items.forEach(function (m) { root.remove(m); }); row.items = []; row.n = 0; row.t = 0.5;
            var c = new T.Mesh(cG, api.M.body); c.position.set(LX, 0.43, row.z); c.userData = { p: 0, z0: row.z }; root.add(c); flying.push(c);
          }
        });
        for (var i = flying.length - 1; i >= 0; i--) {
          var c = flying[i]; c.userData.p += dt; var k = Math.min(1, c.userData.p / 0.8), e = k * k * (3 - 2 * k);
          var slot = stored.length % 3, layer = Math.floor(stored.length / 3) % 3;
          c.position.z = c.userData.z0 + (2.4 + slot * 0.6 - c.userData.z0) * e; c.position.y = 0.43 + Math.sin(k * Math.PI) * 1.2 + layer * 0.34 * e;
          if (k >= 1) { flying.splice(i, 1); stored.push(c); if (stored.length > 9) { stored.splice(0, stored.length).forEach(function (o) { root.remove(o); }); } }
        }
        right(dt, t);
      };
    },
    pipeline: function (api) {
      var T = api.T, root = api.root;
      function add(w, h, d, m, x, z) { var me = boxMesh(api, w, h, d, m); me.position.set(x, h / 2, z); root.add(me); return me; }
      [-2, 0, 2].forEach(function (z, i) { add(1, 1 + i * 0.5, 1, api.M.blue, -6.5, z + 0.5); });
      add(2, 1, 2, api.M.deep, -3, 0);
      add(3, 2, 3, api.M.body, 0.5, 0.5);
      add(0.25, 3, 4, api.M.deep, 5.125, 0);
      var bars = []; for (var b = 0; b < 6; b++) bars.push(add(0.16, 1, 0.4, api.M.accent, 5.35, -1.5 + b * 0.6));
      var pG = new T.BoxGeometry(0.3, 0.3, 0.3), pk = [], ts = 0, tw = 0, tq = 0, held = 0;
      return function (dt, t) {
        ts -= dt; tw -= dt; tq -= dt;
        if (ts <= 0) { ts = 0.2; var z = [-1.5, 0.5, 2.5][(Math.random() * 3) | 0]; var m = new T.Mesh(pG, api.M.white); m.position.set(-5.8, 0.35, z); m.userData = { v: 3, stop: -4, k: 's' }; root.add(m); pk.push(m); }
        if (tw <= 0 && held >= 3) { tw = 0.25; held -= 3; var w = new T.Mesh(pG, api.M.white); w.scale.setScalar(1.6); w.position.set(-1.9, 0.5, 0.5); w.userData = { v: 4.2, stop: -1.0, k: 'w' }; root.add(w); pk.push(w); }
        if (tq <= 0) { tq = 0.7; var qm = new T.Mesh(pG, api.M.accent); qm.position.set(2.1, 1.3, 0.5); qm.userData = { v: 3.6, stop: 4.9, k: 'q' }; root.add(qm); pk.push(qm); }
        for (var i = pk.length - 1; i >= 0; i--) { var p = pk[i]; p.position.x += p.userData.v * dt; if (p.userData.k === 's') p.position.z += (0 - p.position.z) * dt * 1.5; if (p.position.x >= p.userData.stop) { if (p.userData.k === 's') held++; root.remove(p); pk.splice(i, 1); } }
        bars.forEach(function (bm, i) { var h = 0.4 + 1.1 * (0.5 + 0.5 * Math.sin(t * 1.6 + i * 0.9)); bm.scale.y = h; bm.position.y = 0.25 + h / 2; });
      };
    }
  };
  window.VMRender = { mount: mount, scenes: Object.keys(SCENES) };
})();
