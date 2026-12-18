/* pqcrender.js — copy of the Talos deck's talosrender.js, plus a cross-hatch style and a yellow material.
   opts.pal = { bg, ink, body, deep, blue, accent, yellow, dot, text } (hex strings).
   Exposes window.VMRender.mount(canvas, opts) -> { set(opts), dispose() }.
   Styles: clean | fine | halftone | ps1 | hatch. Scenes: title | cardinality | storage | pipeline.
   Drag rotates the camera; it stops exactly where released (no inertia, no snapping) and the angle survives remounts. */
(function () {
  var STYLE = { clean: 0, fine: 1, halftone: 2, ps1: 3, hatch: 4 };
  var SCALE = { clean: 1, fine: 1.5, halftone: 1, ps1: 2, hatch: 1 };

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
    '  else if (mode == 4) { vec2 p = gl_FragCoord.xy / dot; float shade = 1.0 - v;',
    '    float l1 = abs(fract((p.x + p.y) * 0.5) - 0.5); float l2 = abs(fract((p.x - p.y) * 0.5) - 0.5);',
    '    float h = max(step(l1, 0.11) * step(0.12, shade), step(l2, 0.11) * step(0.3, shade));',
    '    col = mix(hue * 0.96, ink, h * 0.9); }',
    '  else { vec3 c8 = clamp(c * 255.0 + ps1d(gl_FragCoord.xy), 0.0, 255.0); col = floor(c8 / 8.0) / 31.0; }',
    '  gl_FragColor = vec4(mix(col, ink, edge), 1.0);',
    '}'
  ].join('\n');

  function mount(canvas, opts) {
    var T = window.THREE;
    opts = Object.assign({ scene: 'pipeline', style: 'clean', zoom: 6, center: [0.5, 0.55], thick: 1.5, onState: null, target: [0, 0.6, 0] }, opts || {});
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: false, alpha: false });
    renderer.setPixelRatio(1);
    var PAL = Object.assign({ bg: '#120A1F', ink: '#07030D', body: '#C9B6FF', deep: '#9D82E6', blue: '#6C52B8', accent: '#FF9F45', dot: '#B79CFF', text: '#EDE7FB' }, opts.pal || {});
    var BG = new T.Color(PAL.bg);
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
    var M = { body: mat(PAL.body), accent: mat(PAL.accent), white: mat(0xffffff), deep: mat(PAL.deep), blue: mat(PAL.blue), yellow: mat(PAL.yellow || '#F2D03B'), ink: mat(PAL.ink || '#000000') };

    // fading 3D dot floor (layer 1: excluded from the normal/edge pass, no depth writes)
    var R = opts.floor || 17, pts = [];
    for (var x = -R; x <= R; x++) for (var z = -R; z <= R; z++) if (x * x + z * z < R * R) pts.push(x, 0, z);
    var dg = new T.BufferGeometry(); dg.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    var dotU = { size: { value: 3 }, radius: { value: R }, color: { value: new T.Color(PAL.dot) } };
    var dots = new T.Points(dg, new T.ShaderMaterial({
      uniforms: dotU, transparent: true, depthWrite: false,
      vertexShader: 'uniform float size; uniform float radius; varying float vD; void main(){ vD = length(position.xz) / radius; gl_PointSize = size; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 color; varying float vD; void main(){ if (length(gl_PointCoord - 0.5) > 0.5) discard; float a = pow(clamp(1.0 - vD, 0.0, 1.0), 0.9) * 0.95; gl_FragColor = vec4(color, a); }'
    }));
    dots.layers.set(1); dots.renderOrder = 10; dots.position.y = -0.001; scene.add(dots);

    var root = new T.Group(); scene.add(root); var labelScene = new T.Scene();
    var api = { T: T, root: root, M: M, opts: opts, state: function (s) { if (opts.onState) opts.onState(s); } };
    api.label = function (text, x, y, z, lo) {
      lo = lo || {}; var fs = 28, cv = document.createElement('canvas'), cx = cv.getContext('2d');
      var tex = new T.CanvasTexture(cv), sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }));
      function draw() {
        var font = (lo.weight || 600) + ' ' + fs + 'px "IBM Plex Mono", ui-monospace, monospace';
        cx.font = font; var w = Math.ceil(cx.measureText(text).width) + 16, h = Math.ceil(fs * 1.5);
        cv.width = w; cv.height = h; cx.font = font; cx.textBaseline = 'middle'; cx.textAlign = 'center';
        cx.lineJoin = 'round'; cx.lineWidth = 8; cx.strokeStyle = PAL.bg; cx.strokeText(text, w / 2, h / 2);
        cx.fillStyle = lo.color || PAL.text; cx.fillText(text, w / 2, h / 2); tex.needsUpdate = true;
        var ppu = (canvas.clientHeight || canvas.height) / (2 * opts.zoom), k = (lo.size || 12) / fs;
        sp.scale.set(w * k / ppu, h * k / ppu, 1);
      }
      draw(); if (document.fonts && document.fonts.load) document.fonts.load('600 28px "IBM Plex Mono"').then(draw, function () {});
      sp.center.set(lo.left ? 0 : 0.5, 0); sp.position.set(x, y, z); labelScene.add(sp); return sp;
    };
    var update = (SCENES[opts.scene] || SCENES.pipeline)(api);

    var normalMat = new T.MeshNormalMaterial();
    var u = { tC: { value: null }, tN: { value: null }, tD: { value: null }, res: { value: new T.Vector2() }, thick: { value: 1.5 }, mode: { value: 0 }, ink: { value: (function () { var c = new T.Color(PAL.ink); return new T.Vector3(c.r, c.g, c.b); })() }, dot: { value: 5 } };
    var post = new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: POST_FRAG });
    var qScene = new T.Scene(), qCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    qScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), post));

    var views = window.__vmViews || (window.__vmViews = {}); var vkey = opts.key || (opts.scene + ':' + (document.title || ''));
    var saved = views[vkey]; try { if (!saved && window.sessionStorage) saved = JSON.parse(sessionStorage.getItem('vmview:' + vkey) || 'null'); } catch (err) {}
    var az = saved ? saved.az : Math.PI / 4, el = saved ? saved.el : Math.atan(1 / Math.SQRT2), drag = null;
    function saveView() { views[vkey] = { az: az, el: el }; try { if (window.sessionStorage) sessionStorage.setItem('vmview:' + vkey, JSON.stringify(views[vkey])); } catch (err) {} }
    function size() {
      var dpr = Math.min(opts.renderScale ? 4 : 2, (window.devicePixelRatio || 1) * (opts.renderScale || 1)), sc = SCALE[opts.style] || 1;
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
      update(dt, Math.max(0, (now - t0) / 1000));
      placeCam();
      renderer.setRenderTarget(rtC); renderer.render(scene, cam);
      cam.layers.disable(1); scene.overrideMaterial = normalMat; scene.background = null; renderer.setClearColor(0x000000, 1);
      renderer.setRenderTarget(rtN); renderer.render(scene, cam);
      scene.overrideMaterial = null; scene.background = BG; cam.layers.enable(1);
      renderer.setRenderTarget(null); renderer.render(qScene, qCam);
      if (labelScene.children.length) { renderer.autoClear = false; renderer.render(labelScene, cam); renderer.autoClear = true; }
    }
    raf = requestAnimationFrame(tick);
    return {
      set: function (o) { var resize = (o.style && o.style !== opts.style) || (o.renderScale && o.renderScale !== opts.renderScale); Object.assign(opts, o); if (resize) size(); else { u.thick.value = opts.thick * (Math.min(opts.renderScale ? 4 : 2, (window.devicePixelRatio || 1) * (opts.renderScale || 1)) / (SCALE[opts.style] || 1)); } },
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
    rack: function (api) {
      // three node slabs; containers drop onto the top one, then clear
      var T = api.T, root = api.root, W = 4, D = 3, H = 0.8;
      for (var i = 0; i < 3; i++) { var sl = boxMesh(api, W, H, D, i === 1 ? api.M.deep : api.M.body); sl.position.set(0, H / 2 + i * H, 0); root.add(sl); }
      var top = 3 * H, spots = [[-1.2, -0.7], [0, -0.7], [1.2, -0.7], [-1.2, 0.6], [0, 0.6], [1.2, 0.6]], cubes = [], t0 = 0, k = 0;
      return function (dt) {
        t0 -= dt;
        if (t0 <= 0) {
          t0 = 0.55;
          if (k === spots.length) { cubes.forEach(function (c) { root.remove(c); }); cubes = []; k = 0; t0 = 0.9; return; }
          var c = boxMesh(api, 0.8, 0.8, 0.8, k === 2 ? api.M.accent : api.M.white); c.position.set(spots[k][0], top + 4, spots[k][1]); c.userData.ty = top + 0.4; root.add(c); cubes.push(c); k++;
        }
        cubes.forEach(function (c) { c.position.y = Math.max(c.userData.ty, c.position.y - dt * 10); });
      };
    },
    talosnode: function (api) {
      // hardware, a thin Talos layer, kubelet + containerd, pods on top
      var root = api.root, L = function (w, h, d, m, y) { var me = boxMesh(api, w, h, d, m); me.position.set(0, y + h / 2, 0); root.add(me); return me; };
      L(4.4, 1.4, 4.4, api.M.blue, 0); L(4.4, 0.4, 4.4, api.M.accent, 1.4); L(3.6, 1.0, 3.6, api.M.body, 1.8);
      var pods = [[-1, -1], [0.3, -1], [-1, 0.3], [0.3, 0.3], [1.1, -1]].map(function (p) { var c = boxMesh(api, 0.7, 0.7, 0.7, api.M.white); c.position.set(p[0] + 0.1, 3.15, p[1] + 0.1); root.add(c); return c; });
      var pal = api.opts.pal || {}, lx = 2.5, lz = -2.5;
      api.label('your pods', lx, 3.1, lz, { size: 12, left: true });
      api.label('kubelet · containerd', lx, 2.2, lz, { size: 12, left: true });
      api.label('Talos', lx, 1.4, lz, { size: 12, left: true, color: pal.accent });
      api.label('hardware', lx, 0.5, lz, { size: 12, left: true });
      return function (dt, t) { pods.forEach(function (c, i) { c.position.y = 3.15 + Math.max(0, Math.sin(t * 2 + i * 1.3)) * 0.08; }); };
    },

    lock: function (api) {
      // a padlock: hatched body, round shackle that lifts now and then
      var T = api.T, M = api.M, g = new T.Group(); api.root.add(g);
      var body = boxMesh(api, 3.0, 2.4, 1.3, M.accent); body.position.set(0, 1.2, 0); g.add(body);
      var kh1 = new T.Mesh(new T.CylinderGeometry(0.26, 0.26, 0.14, 24), M.ink); kh1.rotation.x = Math.PI / 2; kh1.position.set(0, 1.5, 0.66); g.add(kh1);
      var kh2 = boxMesh(api, 0.2, 0.62, 0.14, M.ink); kh2.position.set(0, 1.12, 0.66); g.add(kh2);
      var sh = new T.Group(); g.add(sh);
      var R = 1.0, r = 0.24;
      var arch = new T.Mesh(new T.TorusGeometry(R, r, 16, 48, Math.PI), M.body); arch.position.set(0, 3.3, 0); sh.add(arch);
      var leg = new T.CylinderGeometry(r, r, 1.5, 16);
      var l1 = new T.Mesh(leg, M.body); l1.position.set(-R, 2.55, 0); sh.add(l1);
      var l2 = new T.Mesh(leg, M.body); l2.position.set(R, 2.55, 0); sh.add(l2);
      return function (dt, t) {
        g.rotation.y = 0.42 + Math.sin(t * 0.45) * 0.22;
        var o = Math.max(0, Math.sin(t * 0.7 - 1.2)); sh.position.y = 0.55 * Math.pow(o, 8);
      };
    },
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
    graph: function (api) {
      var T = api.T, root = api.root, g = api.opts.graph || { nodes: {}, flows: [] }, N = {};
      Object.keys(g.nodes).forEach(function (id) {
        var n = g.nodes[id], w = n.w || 1, d = n.d || 1, h = n.h || 1, cx = n.x + w / 2, cz = n.z + d / 2;
        var me = boxMesh(api, w, h, d, api.M[n.m || 'body']); me.position.set(cx, (n.y || 0) + h / 2, cz); root.add(me);
        var bars = [];
        if (n.panel) for (var b = 0; b < 5; b++) { var bm = boxMesh(api, 0.14, 1, 0.34, api.M.white); bm.position.set(n.x + w + 0.07, 0.5, n.z + 0.4 + b * (d - 0.8) / 4); root.add(bm); bars.push(bm); }
        if (n.label) api.label(n.label, cx, (n.y || 0) + h + (n.ly != null ? n.ly : 0.3 + Math.max(w, d) * 0.4), cz, { color: n.lc, size: n.ls });
        N[id] = { c: new T.Vector3(cx, Math.min(h, 1) * 0.45, cz), r: Math.max(w, d) / 2, bars: bars };
      });
      (g.labels || []).forEach(function (l) { api.label(l.text, l.x, l.y || 0.2, l.z, { color: l.color, size: l.size, weight: l.weight }); });
      (g.flows || []).forEach(function (f) {
        if (!f.rail) return; var A = N[f.a], B = N[f.b]; if (!A || !B) return;
        var a = A.c.clone().setY(f.y || 0.4), b = B.c.clone().setY(f.y || 0.4), len = a.distanceTo(b);
        var rl = boxMesh(api, len, 0.07, 0.07, api.M[f.rail === true ? 'deep' : f.rail]); rl.position.copy(a).lerp(b, 0.5);
        rl.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); root.add(rl);
      });
      var pk = [], timers = (g.flows || []).map(function (f) { return Math.random() * (f.every || 0.5); });
      var geo = new T.BoxGeometry(1, 1, 1);
      return function (dt, t) {
        (g.flows || []).forEach(function (f, i) {
          timers[i] -= dt;
          if (timers[i] <= 0) {
            timers[i] = (f.every || 0.5) * (0.7 + Math.random() * 0.6);
            var A = N[f.a], B = N[f.b]; if (!A || !B) return;
            var m = new T.Mesh(geo, api.M[f.m || 'white']); var s = f.size || 0.28; m.scale.setScalar(s);
            var jit = (Math.random() - 0.5) * (f.spread || 0);
            m.position.copy(A.c); m.position.y = f.y || 0.4; m.position.z += jit;
            m.userData = { to: B.c.clone().setY(f.y || 0.4).add(new T.Vector3(0, 0, jit * 0.3)), v: f.v || 3.2, r: B.r, back: f.back ? { from: B, to: A, m: f.back.m || 'white', size: f.back.size || 0.28, y: f.y || 0.4 } : null };
            root.add(m); pk.push(m);
          }
        });
        for (var i = pk.length - 1; i >= 0; i--) {
          var p = pk[i], dvec = p.userData.to.clone().sub(p.position), dist = dvec.length();
          if (dist < p.userData.r + 0.1) {
            var bk = p.userData.back; root.remove(p); pk.splice(i, 1);
            if (bk) { var r2 = new T.Mesh(geo, api.M[bk.m]); r2.scale.setScalar(bk.size); r2.position.copy(bk.from.c).setY(bk.y); r2.userData = { to: bk.to.c.clone().setY(bk.y), v: p.userData.v, r: bk.to.r, back: null }; root.add(r2); pk.push(r2); }
            continue; }
          p.position.add(dvec.multiplyScalar(Math.min(1, p.userData.v * dt / dist)));
        }
        Object.keys(N).forEach(function (id) { N[id].bars.forEach(function (bm, j) { var h = 0.35 + 0.9 * (0.5 + 0.5 * Math.sin(t * 1.6 + j * 1.1)); bm.scale.y = h; bm.position.y = 0.2 + h / 2; }); });
      };
    },
    series: function (api) {
      var T = api.T, root = api.root, N = 44, LEN = 8.4, mats = [api.M.body, api.M.deep, api.M.blue];
      var dx = 0.7071, dz = -0.7071, nx = 0.7071, nz = 0.7071;
      var lines = [-1.2, 0, 1.2].map(function (o, k) {
        var pos = new Float32Array(N * 2 * 3), idx = [];
        for (var i = 0; i < N; i++) {
          var a = -LEN / 2 + i * LEN / (N - 1), x = a * dx + o * nx, z = a * dz + o * nz;
          pos.set([x, 0, z], i * 6); pos.set([x, 1, z], i * 6 + 3);
          if (i < N - 1) { var j = i * 2; idx.push(j, j + 2, j + 1, j + 1, j + 2, j + 3); }
        }
        var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        var m = mats[k].clone(); m.side = T.DoubleSide; m.onBeforeCompile = mats[k].onBeforeCompile;
        root.add(new T.Mesh(g, m));
        var ea = LEN / 2 + 0.4; api.label('pod="api-' + k + '"', ea * dx + o * nx, 0.6 + (2 - k) * 0.8, ea * dz + o * nz, { size: 11, color: '#C9BEE3', weight: 400 });
        return { g: g, ph: k * 1.7, base: 0.6 + (2 - k) * 0.8 };
      });
      return function (dt, t) {
        lines.forEach(function (L) {
          var p = L.g.attributes.position;
          for (var i = 0; i < N; i++) {
            var u = i * 0.16 + t * 0.9 + L.ph;
            p.setY(i * 2 + 1, L.base + 0.22 * Math.sin(u) + 0.1 * Math.sin(u * 2.7 + 1.3) + 0.06 * Math.sin(u * 7.1));
          }
          p.needsUpdate = true; L.g.computeBoundingSphere();
        });
      };
    },
    scrape: function (api) {
      var T = api.T, root = api.root;
      function P(t, s) { return new T.Vector3(t + s, 0, s - t); }
      function add(w, h, d, m, c) { var me = boxMesh(api, w, h, d, m); me.position.set(c.x, h / 2, c.z); root.add(me); return me; }
      var pc = P(0, 0); add(2, 2, 2, api.M.body, pc); api.label('Prometheus', pc.x, 2.8, pc.z);
      var apps = [-2.2, 0, 2.2].map(function (sv) { var c = P(-5.5, sv); add(1, 1.2, 1, api.M.blue, c); return c; });
      api.label('your apps \u00b7 /metrics', apps[0].x, 2.1, apps[0].z, { size: 11 });
      var gc = P(5, 0); var gp = add(0.25, 2.4, 3, api.M.deep, gc); api.label('Grafana', gc.x, 3.3, gc.z);
      var bars = []; for (var b = 0; b < 5; b++) { var bm = boxMesh(api, 0.14, 1, 0.34, api.M.white); bm.position.set(gc.x + 0.2, 0.5, gc.z - 1.1 + b * 0.55); root.add(bm); bars.push(bm); }
      var arm = new T.Mesh(new T.BoxGeometry(0.3, 0.3, 1), api.M.deep); root.add(arm);
      var hand = boxMesh(api, 0.5, 0.26, 0.5, api.M.body); root.add(hand);
      var f1 = boxMesh(api, 0.1, 0.36, 0.1, api.M.body), f2 = boxMesh(api, 0.1, 0.36, 0.1, api.M.body); root.add(f1); root.add(f2);
      var blk = boxMesh(api, 0.32, 0.32, 0.32, api.M.white); root.add(blk);
      var base = new T.Vector3(pc.x, 1.6, pc.z), CYC = 2.4, qs = [], qt = 0;
      var qGeo = new T.BoxGeometry(0.22, 0.22, 0.22);
      function ease(k) { return k * k * (3 - 2 * k); }
      return function (dt, t) {
        var n = Math.floor(t / CYC), ph = (t % CYC) / CYC, app = apps[((n % 3) + 3) % 3];
        var tgt = new T.Vector3(app.x, 1.75, app.z), ext;
        if (ph < 0.3) ext = ease(ph / 0.3); else if (ph < 0.42) ext = 1; else if (ph < 0.75) ext = 1 - ease((ph - 0.42) / 0.33); else ext = 0;
        var tip = base.clone().lerp(tgt, Math.max(0.02, ext * 0.98)), len = base.distanceTo(tip);
        arm.position.copy(base).lerp(tip, 0.5); arm.lookAt(tip); arm.scale.set(1, 1, Math.max(0.01, len)); arm.visible = ext > 0.02;
        hand.position.copy(tip); hand.visible = arm.visible;
        var grip = ph < 0.3 ? 0.16 : (ph < 0.42 ? 0.16 - 0.1 * ((ph - 0.3) / 0.12) : 0.06);
        var dir = tgt.clone().sub(base).normalize(), side = new T.Vector3(-dir.z, 0, dir.x);
        f1.position.copy(tip).addScaledVector(side, grip).y -= 0.22; f2.position.copy(tip).addScaledVector(side, -grip).y -= 0.22; f1.visible = f2.visible = hand.visible;
        if (ph < 0.3) { blk.visible = true; blk.scale.setScalar(1); blk.position.set(app.x, 1.36, app.z); }
        else if (ph < 0.75) { blk.visible = true; blk.position.copy(tip).y -= 0.32; }
        else { var k = Math.min(1, (ph - 0.75) / 0.12); blk.scale.setScalar(Math.max(0.01, 1 - k)); blk.position.copy(base).y -= 0.2; blk.visible = k < 1; }
        qt -= dt;
        if (qt <= 0) { qt = 0.8; var q = new T.Mesh(qGeo, api.M.white); q.position.set(pc.x + 0.9, 1.3, pc.z); q.userData = { to: new T.Vector3(gc.x - 0.3, 1.3, gc.z) }; root.add(q); qs.push(q); }
        for (var i = qs.length - 1; i >= 0; i--) {
          var qq = qs[i], d = qq.userData.to.clone().sub(qq.position), L = d.length();
          if (L < 0.1) { root.remove(qq); qs.splice(i, 1); continue; }
          qq.position.add(d.multiplyScalar(Math.min(1, 3 * dt / L)));
        }
        bars.forEach(function (bm, j) { var h = 0.35 + 0.9 * (0.5 + 0.5 * Math.sin(t * 1.4 + j * 1.1)); bm.scale.y = h; bm.position.y = 0.3 + h / 2; });
      };
    },
    memory: function (api) {
      var T = api.T, root = api.root;
      function P(t, s) { return new T.Vector3(t + s, 0, s - t); }
      function lane(cx, opt) {
        var c = P(cx, 0), MEMY = 2.6, W = 2.6;
        var tray = boxMesh(api, W, 0.2, W, api.M.deep); tray.position.set(c.x, MEMY, c.z); root.add(tray);
        var disk = boxMesh(api, W + 0.6, 0.25, W + 0.6, api.M.deep); disk.position.set(c.x, 0.125, c.z); root.add(disk);
        api.label(opt.memLabel, c.x, MEMY + 1.9, c.z, { size: 11 }); api.label(opt.diskLabel, c.x + 0.9, 0.3, c.z + 2.6, { size: 11 });
        var fill = boxMesh(api, W - 0.3, 1, W - 0.3, api.M.body); fill.position.set(c.x, MEMY + 0.1, c.z); fill.scale.y = 0.001; root.add(fill);
        var stack = [], drops = [], rain = [], tFill = 0, tr = 0;
        return function (dt) {
          tr -= dt;
          if (tr <= 0) { tr = 0.07; var s = boxMesh(api, 0.18, 0.18, 0.18, api.M.white); s.position.set(c.x + (Math.random() - 0.5) * (W - 0.6), MEMY + 2.2, c.z + (Math.random() - 0.5) * (W - 0.6)); root.add(s); rain.push(s); }
          for (var i = rain.length - 1; i >= 0; i--) { var r = rain[i]; r.position.y -= dt * 6; if (r.position.y < MEMY + 0.1 + fill.scale.y) { root.remove(r); rain.splice(i, 1); } }
          tFill += dt; var k = Math.min(1, tFill / opt.fillTime), h = k * opt.maxH;
          fill.scale.y = Math.max(0.001, h); fill.position.y = MEMY + 0.1 + h / 2;
          if (k >= 1) {
            tFill = 0; var b = boxMesh(api, W - 0.3, opt.maxH, W - 0.3, api.M.body); b.position.copy(fill.position); root.add(b); drops.push(b);
            fill.scale.y = 0.001;
          }
          var top = 0.25; stack.forEach(function (sb) { top = Math.max(top, sb.position.y + sb.userData.h / 2 + 0.1); });
          for (var j = drops.length - 1; j >= 0; j--) {
            var d = drops[j], ty = top + opt.partH / 2; d.position.y -= dt * 5;
            var sc = Math.max(opt.partH / opt.maxH, d.scale.y - dt * 2); d.scale.y = sc;
            if (d.position.y <= ty) { d.position.y = ty; d.scale.y = opt.partH / opt.maxH; d.userData.h = opt.partH; stack.push(d); drops.splice(j, 1); }
          }
          if (stack.length >= opt.maxStack) { stack.forEach(function (sb) { root.remove(sb); }); stack.length = 0; }
        };
      }
      var L = lane(-3.6, { fillTime: 6.5, maxH: 1.3, partH: 0.6, maxStack: 4, memLabel: 'memory: last 1\u20133h', diskLabel: 'disk: block every 2h' });
      var R = lane(3.6, { fillTime: 0.7, maxH: 0.26, partH: 0.24, maxStack: 6, memLabel: 'memory: a few seconds', diskLabel: 'disk + OS file cache' });
      return function (dt, t) { L(dt); R(dt); };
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
