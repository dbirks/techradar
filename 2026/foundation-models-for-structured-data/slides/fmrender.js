/* fmrender.js — three.js scenes + ink-edge post pass for the "Foundation models for structured data" deck.
   Adapted from the VictoriaMetrics deck's vmrender.js: same isometric camera, edge pass and fading dot floor,
   with a sage palette and a light or dark theme per slide.
   Exposes window.FMRender.mount(canvas, opts) -> { set(opts), dispose() }.
   Scenes: table (a table whose last column fills in) | graph (boxes and moving packets).
   Drag rotates the camera; it stops where released and the angle survives remounts. */
(function () {
  var THEMES = {
    light: { bg: 0xe5eee1, ink: [0.12, 0.17, 0.13], dots: 0x6f8f72, fg: '#1E2B22', stroke: '#E5EEE1' },
    dark: { bg: 0x17211a, ink: [0.02, 0.04, 0.03], dots: 0x9dbc98, fg: '#E4EDE0', stroke: '#17211A' }
  };

  var POST_FRAG = [
    'uniform sampler2D tC; uniform sampler2D tN; uniform sampler2D tD;',
    'uniform vec2 res; uniform float thick; uniform vec3 ink;',
    'varying vec2 vUv;',
    'vec2 dirAt(int i){ return i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : i == 3 ? vec2(0.0, -1.0) : i == 4 ? vec2(0.7, 0.7) : i == 5 ? vec2(-0.7, 0.7) : i == 6 ? vec2(0.7, -0.7) : vec2(-0.7, -0.7); }',
    'void main(){',
    '  float d0 = texture2D(tD, vUv).x; vec3 n0 = texture2D(tN, vUv).xyz; vec3 c = texture2D(tC, vUv).rgb;',
    '  float ed = 0.0; float en = 0.0;',
    '  for (int i = 0; i < 8; i++) { vec2 o = dirAt(i) * thick / res; float d1 = texture2D(tD, vUv + o).x;',
    '    ed = max(ed, abs(d1 - d0)); en = max(en, distance(texture2D(tN, vUv + o).xyz, n0)); }',
    '  float edge = thick > 0.01 ? max(step(0.0025, ed), step(0.3, en)) : 0.0;',
    '  if (d0 > 0.99999) { gl_FragColor = vec4(mix(c, ink, edge), 1.0); return; }',
    '  float v = max(max(c.r, c.g), c.b); vec3 hue = c / max(v, 0.001);',
    '  float q = v > 0.9 ? 1.0 : v > 0.66 ? 0.8 : 0.6;',
    '  gl_FragColor = vec4(mix(hue * q, ink, edge), 1.0);',
    '}'
  ].join('\n');

  function mount(canvas, opts) {
    var T = window.THREE;
    opts = Object.assign({ scene: 'table', theme: 'light', zoom: 6, center: [0.5, 0.55], thick: 1.5, target: [0, 0.6, 0] }, opts || {});
    var TH = THEMES[opts.theme] || THEMES.light;
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: false, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    var BG = new T.Color(TH.bg);
    var W = 2, H = 2, rtC, rtN;
    var scene = new T.Scene(); scene.background = BG;
    var cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 120);
    cam.layers.enable(1);
    scene.add(new T.AmbientLight(0xffffff, 0.4));
    var sun = new T.DirectionalLight(0xffffff, 0.75); sun.position.set(0.35, 1, 0.6); scene.add(sun);

    function mat(color) { return new T.MeshLambertMaterial({ color: color }); }
    var M = {
      body: mat(0xb3ccab),   // light sage
      deep: mat(0x7a9c7b),   // mid sage
      dark: mat(0x4a6a51),   // dark sage
      white: mat(0xf6f8f2),
      accent: mat(0xe07f4f)  // terracotta: predictions and highlights
    };

    // fading 3D dot floor (layer 1: excluded from the normal/edge pass, no depth writes)
    var R = 17, pts = [];
    for (var x = -R; x <= R; x++) for (var z = -R; z <= R; z++) if (x * x + z * z < R * R) pts.push(x, 0, z);
    var dg = new T.BufferGeometry(); dg.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    var dotU = { size: { value: 3 }, radius: { value: R }, color: { value: new T.Color(TH.dots) } };
    var dots = new T.Points(dg, new T.ShaderMaterial({
      uniforms: dotU, transparent: true, depthWrite: false,
      vertexShader: 'uniform float size; uniform float radius; varying float vD; void main(){ vD = length(position.xz) / radius; gl_PointSize = size; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 color; varying float vD; void main(){ if (length(gl_PointCoord - 0.5) > 0.5) discard; float a = pow(clamp(1.0 - vD, 0.0, 1.0), 0.9) * 0.9; gl_FragColor = vec4(color, a); }'
    }));
    dots.layers.set(1); dots.renderOrder = 10; dots.position.y = -0.001; scene.add(dots);

    var root = new T.Group(); scene.add(root); var labelScene = new T.Scene();
    var api = { T: T, root: root, M: M, opts: opts, dots: dots, theme: TH };
    api.label = function (text, x, y, z, lo) {
      lo = lo || {}; var fs = 28, cv = document.createElement('canvas'), cx = cv.getContext('2d');
      var tex = new T.CanvasTexture(cv), sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }));
      function draw() {
        var font = (lo.weight || 600) + ' ' + fs + 'px "IBM Plex Mono", ui-monospace, monospace';
        cx.font = font; var w = Math.ceil(cx.measureText(text).width) + 16, h = Math.ceil(fs * 1.5);
        cv.width = w; cv.height = h; cx.font = font; cx.textBaseline = 'middle'; cx.textAlign = 'center';
        cx.lineJoin = 'round'; cx.lineWidth = 8; cx.strokeStyle = TH.stroke; cx.strokeText(text, w / 2, h / 2);
        cx.fillStyle = lo.color || TH.fg; cx.fillText(text, w / 2, h / 2); tex.needsUpdate = true;
        var ppu = (canvas.clientHeight || canvas.height) / (2 * opts.zoom), k = (lo.size || 12) / fs;
        sp.scale.set(w * k / ppu, h * k / ppu, 1);
      }
      draw(); if (document.fonts && document.fonts.load) document.fonts.load('600 28px "IBM Plex Mono"').then(draw, function () {});
      sp.center.set(0.5, 0); sp.position.set(x, y, z); labelScene.add(sp); return sp;
    };
    var update = (SCENES[opts.scene] || SCENES.table)(api);

    var normalMat = new T.MeshNormalMaterial();
    var u = { tC: { value: null }, tN: { value: null }, tD: { value: null }, res: { value: new T.Vector2() }, thick: { value: 1.5 }, ink: { value: new T.Vector3(TH.ink[0], TH.ink[1], TH.ink[2]) } };
    var post = new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: POST_FRAG });
    var qScene = new T.Scene(), qCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    qScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), post));

    var views = window.__fmViews || (window.__fmViews = {}); var vkey = opts.key || (opts.scene + ':' + (document.title || ''));
    var saved = views[vkey]; try { if (!saved && window.sessionStorage) saved = JSON.parse(sessionStorage.getItem('fmview:' + vkey) || 'null'); } catch (err) {}
    var az = saved ? saved.az : Math.PI / 4, el = saved ? saved.el : Math.atan(1 / Math.SQRT2), drag = null;
    function saveView() { views[vkey] = { az: az, el: el }; try { if (window.sessionStorage) sessionStorage.setItem('fmview:' + vkey, JSON.stringify(views[vkey])); } catch (err) {} }
    function dprNow() { return Math.min(opts.renderScale ? 4 : 2, (window.devicePixelRatio || 1) * (opts.renderScale || 1)); }
    function size() {
      var dpr = dprNow();
      var cw = canvas.clientWidth || canvas.width, ch = canvas.clientHeight || canvas.height;
      W = Math.max(2, Math.round(cw * dpr)); H = Math.max(2, Math.round(ch * dpr));
      renderer.setSize(W, H, false);
      if (rtC) { rtC.dispose(); rtN.dispose(); }
      rtC = new T.WebGLRenderTarget(W, H); rtC.depthTexture = new T.DepthTexture(W, H); rtC.depthTexture.type = T.UnsignedIntType;
      rtN = new T.WebGLRenderTarget(W, H);
      u.tC.value = rtC.texture; u.tN.value = rtN.texture; u.tD.value = rtC.depthTexture; u.res.value.set(W, H);
      u.thick.value = opts.thick * dpr;
      dotU.size.value = Math.max(2, Math.round(3.2 * dpr));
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
    function frame(dt, t) {
      update(dt, t);
      placeCam();
      renderer.setRenderTarget(rtC); renderer.render(scene, cam);
      cam.layers.disable(1); scene.overrideMaterial = normalMat; scene.background = null; renderer.setClearColor(0x000000, 1);
      renderer.setRenderTarget(rtN); renderer.render(scene, cam);
      scene.overrideMaterial = null; scene.background = BG; cam.layers.enable(1);
      renderer.setRenderTarget(null); renderer.render(qScene, qCam);
      if (labelScene.children.length) { renderer.autoClear = false; renderer.render(labelScene, cam); renderer.autoClear = true; }
    }
    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (!visible) { last = now; return; }
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      frame(dt, Math.max(0, (now - t0) / 1000));
    }
    if (opts.still != null) { for (var s = 0; s <= opts.still; s += 0.05) update(0.05, s); placeCam(); frame(0, opts.still); }
    else raf = requestAnimationFrame(tick);
    return {
      set: function (o) { var resize = o.renderScale && o.renderScale !== opts.renderScale; Object.assign(opts, o); if (resize) size(); },
      dispose: function () { cancelAnimationFrame(raf); if (io) io.disconnect(); canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); renderer.dispose(); }
    };
  }

  // ---------- scenes ----------
  function boxMesh(api, w, h, d, m) { return new api.T.Mesh(new api.T.BoxGeometry(w, h, d), m); }
  function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  var SCENES = {
    // A table laid flat: one row of header tiles, feature tiles whose height shows the value,
    // a label column where the front rows are blank until predictions drop in. Loops.
    table: function (api) {
      var T = api.T, root = api.root, o = api.opts.table || {};
      var COLS = o.cols || ['iron', 'copper', 'silicon', 'water', 'glycol', 'viscosity', 'code'];
      var ROWS = o.rows || 7, BLANK = o.blank || 3, S = 0.86, GAP = 1.0, NC = COLS.length;
      function X(c) { return (c - (NC - 1) / 2) * GAP; }
      function Z(r) { return (r - (ROWS - 1) / 2) * GAP; }
      COLS.forEach(function (name, c) {
        var hd = boxMesh(api, S, 0.24, S, api.M.dark); hd.position.set(X(c), 0.12, Z(-1.15)); root.add(hd);
        if (c === NC - 1) api.label(o.labelText || 'code', X(c), 0.5, Z(-1.15), { size: 12, weight: 600 });
      });
      for (var r = 0; r < ROWS; r++) for (var c = 0; c < NC - 1; c++) {
        var h = 0.12 + 0.6 * hash(r * 13 + c * 7);
        var cell = boxMesh(api, S, h, S, api.M.body); cell.position.set(X(c), h / 2, Z(r)); root.add(cell);
      }
      var known = ROWS - BLANK;
      for (var k = 0; k < known; k++) {
        var lab = boxMesh(api, S, 0.32, S, api.M.deep); lab.position.set(X(NC - 1), 0.16, Z(k)); root.add(lab);
      }
      var preds = [];
      for (var b = 0; b < BLANK; b++) {
        var p = boxMesh(api, S, 0.32, S, api.M.accent); p.position.set(X(NC - 1), 4, Z(known + b)); p.visible = false; root.add(p); preds.push(p);
        // a thin slot shows where the blank cell is
        var slot = boxMesh(api, S, 0.02, S, api.M.white); slot.position.set(X(NC - 1), 0.01, Z(known + b)); root.add(slot);
      }
      var LOOP = 7.5;
      return function (dt, t) {
        var tt = t % LOOP;
        preds.forEach(function (p, i) {
          var start = 1.2 + i * 0.7, k = Math.max(0, Math.min(1, (tt - start) / 0.45));
          var out = tt > 6.6 ? Math.min(1, (tt - 6.6) / 0.6) : 0;
          p.visible = k > 0 && out < 1;
          p.position.y = 0.16 + (1 - k * k) * 3.6;
          p.scale.setScalar(Math.max(0.001, 1 - out));
        });
      };
    },
    graph: function (api) {
      var T = api.T, root = api.root, g = api.opts.graph || { nodes: {}, flows: [] }, N = {};
      Object.keys(g.nodes).forEach(function (id) {
        var n = g.nodes[id], w = n.w || 1, d = n.d || 1, h = n.h || 1, cx = n.x + w / 2, cz = n.z + d / 2;
        if (n.stack) {
          for (var s = 0; s < n.stack; s++) { var sh = h / n.stack - 0.08; var sm = boxMesh(api, w, sh, d, api.M[n.m || 'body']); sm.position.set(cx, s * (sh + 0.08) + sh / 2, cz); root.add(sm); }
        } else { var me = boxMesh(api, w, h, d, api.M[n.m || 'body']); me.position.set(cx, h / 2, cz); root.add(me); }
        if (n.label) api.label(n.label, cx, h + (n.ly != null ? n.ly : 0.35), cz, { color: n.lc, size: n.ls, weight: n.lw });
        if (n.sub) api.label(n.sub, cx, h + (n.ly != null ? n.ly : 0.35) - 0.55 * (api.opts.zoom / 8), cz, { size: 10, weight: 400 });
        N[id] = { c: new T.Vector3(cx, Math.min(h, 1) * 0.45, cz), r: Math.max(w, d) / 2 };
      });
      (g.labels || []).forEach(function (l) { api.label(l.text, l.x, l.y || 0.2, l.z, { color: l.color, size: l.size, weight: l.weight }); });
      var pk = [], timers = (g.flows || []).map(function (f, i) { return hash(i) * (f.every || 0.5); });
      var geo = new T.BoxGeometry(1, 1, 1), seed = 0;
      return function (dt) {
        (g.flows || []).forEach(function (f, i) {
          timers[i] -= dt;
          if (timers[i] <= 0) {
            timers[i] = (f.every || 0.5) * (0.7 + hash(seed++) * 0.6);
            var A = N[f.a], B = N[f.b]; if (!A || !B) return;
            var m = new T.Mesh(geo, api.M[f.m || 'white']); var s = f.size || 0.28; m.scale.setScalar(s);
            var jit = (hash(seed++) - 0.5) * (f.spread || 0);
            m.position.copy(A.c); m.position.y = f.y || 0.4; m.position.z += jit;
            m.userData = { to: B.c.clone().setY(f.y || 0.4).add(new T.Vector3(0, 0, jit * 0.3)), v: f.v || 3.2, r: B.r };
            root.add(m); pk.push(m);
          }
        });
        for (var i = pk.length - 1; i >= 0; i--) {
          var p = pk[i], dvec = p.userData.to.clone().sub(p.position), dist = dvec.length();
          if (dist < p.userData.r + 0.1) { root.remove(p); pk.splice(i, 1); continue; }
          p.position.add(dvec.multiplyScalar(Math.min(1, p.userData.v * dt / dist)));
        }
      };
    }
  };
  window.FMRender = { mount: mount, scenes: Object.keys(SCENES) };
})();
