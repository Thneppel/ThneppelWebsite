/*
 * Matka "organ wall" background, live in WebGL2.
 *
 * A port of KIT-Wallpaper-Orgao/gerador/wallpaper_orgao10.py (wallpaper v12): the static maps
 * (veins, flow harmonics, cells, warp fields) are baked by tools/bake_orgao.py with the same seed;
 * light, blood flow, heartbeat, light scattering and focus are computed here, per pixel.
 *
 * Usage: Orgao.start(canvas, { base: "assets/orgao/" })
 *   - the first light (the "lantern") follows the pointer; idle, it drifts like in the wallpaper,
 *     around whichever [data-glow] element is on screen (or the middle of the viewport);
 *   - [data-light="0..1"] on sections sets how much light the page lets through there.
 *   - or pass opts.state = () => ({ light, anchor: [x, y] | null, pause }) to drive it yourself (slides);
 *     pause: true skips drawing while a flat slide covers the wall (--beat keeps ticking).
 */
(function () {
  const W = 1920, H = 1080, DUR = 24, BEATS = 16, FLOW_N = 12, BG = 12;

  const VERT = `#version 300 es
  in vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

  const FRAG = `#version 300 es
  precision highp float;
  uniform sampler2D v0, v1, v2, f0, f1, f2, f3, f4, f5, cellsT, low1, low2, low3;
  uniform vec2 uRes;          // canvas size in px
  uniform vec4 uP;            // cos p, sin p, cos 2p, sin 2p
  uniform vec2 uW;            // cos w, sin w (blood flow)
  uniform float uBeat, uVis;
  uniform vec3 uL1, uL2;      // x, y (wallpaper px), size
  uniform vec2 uE;            // light amounts
  uniform vec3 uPh1, uPh2;    // light shape phases
  out vec4 o;

  const vec2 SZ = vec2(${W}.0, ${H}.0);
  const float BGc = ${BG}.0;

  float g(float q, float s) { return exp(-q / (2.0 * s * s)); }
  float blob(vec2 p, vec2 l, vec3 ph) {
    vec2 d = p - l;
    float th = atan(d.y, d.x);
    float R = 1.0 + 0.20 * sin(2.0 * th + ph.x) + 0.10 * sin(3.0 * th + ph.y) + 0.05 * sin(5.0 * th + ph.z);
    return dot(d, d) / (R * R);
  }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float sgn(float v) { return v * 2.0 - 1.0; }

  void main() {
    // cover-fit the 1920x1080 wallpaper into the canvas, y down like the source
    vec2 fc = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
    float s = max(uRes.x / SZ.x, uRes.y / SZ.y);
    vec2 P = (fc - 0.5 * uRes) / s + 0.5 * SZ;
    vec2 uv = P / SZ;

    float cp = uP.x, sp = uP.y, c2p = uP.z, s2p = uP.w;
    vec4 w1 = texture(low1, uv) * 2.0 - 1.0;
    vec4 l2 = texture(low2, uv);
    vec4 l3 = texture(low3, uv);
    vec2 dxy = 14.0 * vec2(w1.x * cp + w1.y * sp, w1.z * cp + w1.w * sp);
    vec2 S = P + dxy + (l2.xy * 2.0 - 1.0) * 7.0 * uBeat;
    vec2 suv = S / SZ;

    // lights first: focus decides how sharp the tissue is
    float q1 = blob(P, uL1.xy, uPh1), q2 = blob(P, uL2.xy, uPh2);
    float ls = uL1.z, ms = uL2.z, e1 = uE.x, e2 = uE.y;
    float focus = max(e1 * g(q1, 260.0 * ls), e2 * g(q2, 160.0 * ms));
    float bias = (1.0 - focus) * 1.3 - 0.3;

    // veins with blood running inside (first flow harmonic)
    float keep = 1.0;
    float b, pulse;
    b = texture(v0, suv, bias).r;
    pulse = max(0.0, 0.375 * b + 0.5 * (sgn(texture(f0, suv, bias).r) * uW.x + sgn(texture(f1, suv, bias).r) * uW.y));
    keep *= 1.0 - 0.80 * clamp(b * (1.0 + 0.15 * uBeat) + 0.75 * pulse, 0.0, 1.0);
    b = texture(v1, suv, bias).r;
    pulse = max(0.0, 0.375 * b + 0.5 * (sgn(texture(f2, suv, bias).r) * uW.x + sgn(texture(f3, suv, bias).r) * uW.y));
    keep *= 1.0 - 0.70 * clamp(b * (1.0 + 0.15 * uBeat) + 0.75 * pulse, 0.0, 1.0);
    b = texture(v2, suv, bias).r;
    pulse = max(0.0, 0.375 * b + 0.5 * (sgn(texture(f4, suv, bias).r) * uW.x + sgn(texture(f5, suv, bias).r) * uW.y));
    keep *= 1.0 - 0.45 * clamp(b * (1.0 + 0.15 * uBeat) + 0.75 * pulse, 0.0, 1.0);
    float A = 1.0 - keep;
    float T = l2.z;

    // light scattering per channel: red travels far, green and blue only in the core
    float amb = 0.022 * uVis;
    float Lr = amb + e1 * (0.85 * g(q1, 150.0 * ls) + 0.15 * g(q1, 260.0 * ls))
                   + 0.75 * e2 * (0.85 * g(q2, 85.0 * ms) + 0.15 * g(q2, 150.0 * ms));
    float Lg = amb * 0.3 + e1 * g(q1, 78.0 * ls) + 0.75 * e2 * g(q2, 45.0 * ms);
    float Lb = e1 * g(q1, 52.0 * ls) + 0.75 * e2 * g(q2, 30.0 * ms);
    vec3 tr = vec3(exp(-1.2 * T) * (1.0 - 0.82 * A), exp(-2.6 * T) * (1.0 - 0.97 * A), exp(-3.0 * T) * (1.0 - 0.98 * A));

    // living cellular tissue
    vec2 cw = l3.yz * 2.0 - 1.0;
    vec2 cd = 5.0 * vec2(cw.x * c2p + cw.y * s2p, cw.y * c2p - cw.x * s2p);
    float C = texture(cellsT, (S + cd) / SZ, bias).r;
    float M = sgn(l2.w) * cp + sgn(l3.x) * sp;
    float surf = 0.70 + 0.60 * C + 0.25 * M;

    vec3 col = BGc + vec3(430.0 * Lr, 75.0 * Lg, 40.0 * Lb) * tr * surf;
    col -= A * 3.5 * uVis;
    col += (hash(floor(P * 1.5)) - 0.5) * 2.5;
    o = vec4(col / 255.0, 1.0);
  }`;

  // ---------------------------------------------------------------- helpers
  const TAU = Math.PI * 2;
  const fade = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const heartbeat = t => {
    const ph = (t * BEATS / DUR) % 1;
    return Math.exp(-(((ph - 0.08) / 0.05) ** 2)) + 0.6 * Math.exp(-(((ph - 0.26) / 0.06) ** 2));
  };

  // Opened from disk (file://), browsers refuse fetch() of local files: the textures then come
  // from assets/orgao/textures.js (the same files as base64), loaded with a plain <script>.
  function loadScript(src) {
    return new Promise((ok, fail) => {
      const s = document.createElement("script");
      s.src = src; s.onload = ok; s.onerror = () => fail(new Error("could not load " + src));
      document.head.append(s);
    });
  }

  async function getBlob(base, file) {
    const b64 = window.ORGAO_TEX && window.ORGAO_TEX[file];
    if (!b64) return (await fetch(base + file)).blob();
    const bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: file.endsWith(".png") ? "image/png" : "image/webp" });
  }

  async function loadTex(gl, base, file, unit) {
    const blob = await getBlob(base, file);
    const img = await createImageBitmap(blob, { premultiplyAlpha: "none", colorSpaceConversion: "none" });
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  }

  // ---------------------------------------------------------------- main
  async function start(canvas, opts = {}) {
    const base = opts.base || "assets/orgao/";
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return false;

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const files = [["v0", "v0.webp"], ["v1", "v1.webp"], ["v2", "v2.webp"], ["f0", "f0.webp"], ["f1", "f1.webp"],
      ["f2", "f2.webp"], ["f3", "f3.webp"], ["f4", "f4.webp"], ["f5", "f5.webp"], ["cellsT", "cells.webp"],
      ["low1", "low.png"], ["low2", "low2.png"], ["low3", "low3.png"]];
    if (location.protocol === "file:" && !window.ORGAO_TEX) await loadScript(base + "textures.js");
    await Promise.all(files.map(([name, file], i) => loadTex(gl, base, file, i).then(() =>
      gl.uniform1i(gl.getUniformLocation(prog, name), i))));

    const U = n => gl.getUniformLocation(prog, n);
    const u = { res: U("uRes"), P: U("uP"), W: U("uW"), beat: U("uBeat"), vis: U("uVis"), L1: U("uL1"), L2: U("uL2"),
      E: U("uE"), ph1: U("uPh1"), ph2: U("uPh2") };

    // ---- sizing: cap the pixel count, the image is soft anyway
    // sized from the canvas's own CSS box, not the window: on phones the window grows and shrinks
    // as the address bar hides, and redrawing at each step stretched the image
    let cw = 0, ch = 0, scale = 1, vw = innerWidth, vh = innerHeight;
    function resize() {
      const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
      if (cw && Math.abs(w - vw) < 1 && Math.abs(h - vh) < 1) return;
      vw = w; vh = h;
      scale = Math.min(devicePixelRatio || 1, Math.sqrt(1.4e6 / (w * h)));
      cw = Math.round(w * scale); ch = Math.round(h * scale);
      canvas.width = cw; canvas.height = ch;
      gl.viewport(0, 0, cw, ch);
    }
    resize();
    addEventListener("resize", resize);

    // screen px (CSS) -> wallpaper px
    const toWall = (x, y) => {
      const s = Math.max(vw / W, vh / H);
      return [(x - vw / 2) / s + W / 2, (y - vh / 2) / s + H / 2];
    };

    // ---- inputs: pointer, page mood, glow anchors
    const ptr = { x: 0, y: 0, last: -1e9 };
    // only a mouse or pen holds the lantern: a finger scrolling the page would drag the light around
    // pointer relative to the canvas (full screen in the brandbook, a card on the site); it only
    // holds the lantern while over the canvas
    addEventListener("pointermove", e => {
      if (e.pointerType === "touch") return;
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) return;
      ptr.x = x; ptr.y = y; ptr.last = performance.now();
    }, { passive: true });
    document.addEventListener("pointerleave", () => { ptr.last = -1e9; });

    const moods = [...document.querySelectorAll("[data-light]")];
    const anchors = [...document.querySelectorAll("[data-glow]")];
    function pageState() {
      let light = 1;
      for (const el of moods) if (el.getBoundingClientRect().top < innerHeight * 0.5) light = parseFloat(el.dataset.light);
      let anchor = null, best = 1e9;
      for (const el of anchors) {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const d = Math.abs(r.top + r.height / 2 - innerHeight / 2);
        if (d < best) { best = d; anchor = [r.left + r.width / 2, r.top + r.height / 2]; }
      }
      return { light, anchor };
    }

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const st = { l1: toWall(vw / 2, vh / 2), follow: 0, light: 1, e1: 1 };
    const t0 = performance.now();
    let prev = t0, lastDraw = 0;

    function frame(now) {
      requestAnimationFrame(frame);
      if (now - lastDraw < 1000 / 31) return;          // ~30 fps, like the wallpaper
      lastDraw = now;
      const dt = Math.min(0.1, (now - prev) / 1000); prev = now;
      const t = still.matches ? 0 : ((now - t0) / 1000) % DUR;
      const p = TAU * t / DUR;
      const beat = heartbeat(t);
      document.documentElement.style.setProperty("--beat", beat.toFixed(3));
      const ps = opts.state ? opts.state() : pageState();
      if (ps.pause) return;                            // covered by a flat slide: keep the beat, skip the GPU work
      const k = 1 - Math.exp(-dt * 4);
      st.light += (ps.light - st.light) * k;

      // lantern: pointer if it moved in the last 4 s, else the wallpaper's drift
      const active = now - ptr.last < 4000 ? 1 : 0;
      st.follow += (active - st.follow) * (1 - Math.exp(-dt * 2.5));
      const c = ps.anchor ? toWall(ps.anchor[0], ps.anchor[1]) : toWall(vw / 2, vh / 2);
      const amp = ps.anchor ? 0.35 : 1;
      const pe = p + 0.25 * Math.sin(p + 0.7);
      const auto = [
        c[0] + amp * (380 * Math.sin(pe + 0.2) + 140 * Math.sin(2 * pe + 1.1) + 25 * Math.sin(3 * pe + 0.3)),
        c[1] + amp * (120 * Math.sin(pe + 2.0) + 110 * Math.sin(2 * pe + 0.6) + 20 * Math.sin(4 * pe + 1.7))];
      const mp = toWall(ptr.x, ptr.y);
      const target = [auto[0] + (mp[0] - auto[0]) * st.follow, auto[1] + (mp[1] - auto[1]) * st.follow];
      const kl = 1 - Math.exp(-dt * (3 + 5 * st.follow));
      st.l1[0] += (target[0] - st.l1[0]) * kl;
      st.l1[1] += (target[1] - st.l1[1]) * kl;

      // second light: the wallpaper's path, around the same centre
      const qe = p + 0.30 * Math.sin(2 * p + 2.4);
      const l2 = [
        c[0] + amp * (-300 * Math.sin(qe + 1.9) + 120 * Math.sin(2 * qe + 0.2) + 20 * Math.sin(4 * qe + 2.6)),
        c[1] + amp * (200 * Math.sin(qe + 0.4) - 70 * Math.sin(2 * qe + 1.3) + 15 * Math.sin(3 * qe + 2.2))];

      // each light shrinks and goes out now and then; the lantern stays on while you hold it
      // (on a page the lantern never goes fully out, or a section could sit in total dark)
      const autoE1 = Math.max(0.45, fade(0.55 + 0.75 * Math.sin(2 * p + 0.3) + 0.2 * Math.sin(3 * p + 1.0)));
      const e1 = (autoE1 + (1 - autoE1) * st.follow) * st.light;
      const e2 = fade(0.45 + 0.80 * Math.sin(3 * p + 2.2) + 0.15 * Math.sin(5 * p)) * st.light * (1 - 0.6 * st.follow);
      const ls = (1 + 0.10 * Math.sin(3 * pe + 0.4)) * (0.45 + 0.55 * e1);
      const ms = (1 + 0.12 * Math.sin(2 * qe + 1.1)) * (0.40 + 0.60 * e2);
      const w = TAU * FLOW_N * t / DUR;

      gl.uniform2f(u.res, cw, ch);
      gl.uniform4f(u.P, Math.cos(p), Math.sin(p), Math.cos(2 * p), Math.sin(2 * p));
      gl.uniform2f(u.W, Math.cos(w), Math.sin(w));
      gl.uniform1f(u.beat, beat);
      gl.uniform1f(u.vis, Math.min(1, e1 + 0.75 * e2));
      gl.uniform3f(u.L1, st.l1[0], st.l1[1], ls);
      gl.uniform3f(u.L2, l2[0], l2[1], ms);
      gl.uniform2f(u.E, e1, e2);
      gl.uniform3f(u.ph1, pe + 0.8 * Math.sin(2 * p), -2 * p + 1.0, 3 * p + 0.5);
      gl.uniform3f(u.ph2, -qe + 2.0, 2 * p + 0.3, -3 * p + 1.4);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    requestAnimationFrame(frame);
    canvas.classList.add("on");
    return true;
  }

  window.Orgao = { start };
})();
