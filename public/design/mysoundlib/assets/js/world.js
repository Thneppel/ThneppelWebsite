/* MySoundLib "world": the continuous background of mysoundlib.com/affiliates, as a live layer for the brandbook.
 * A graphite field, one large glow that follows the slide it belongs to, and soft wave ribbons along the bottom.
 * World.start(canvas, { state }) — state() returns { on, x, y, mood: 'green' | 'coral', power } every frame. */
(() => {
  const MOODS = { green: [[15, 74, 60], [29, 205, 159]], coral: [[72, 22, 32], [239, 83, 80]] };
  const lerp = (a, b, k) => a + (b - a) * k;

  function start(canvas, opts) {
    const cx = canvas.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    // sized from the canvas's own CSS box: on phones the window changes height as the address bar hides
    let W = 0, H = 0, dpr = 1;
    function size() {
      const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
      if (W && Math.abs(w - W) < 1 && Math.abs(h - H) < 1) return;
      W = w; H = h; dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }
    size(); addEventListener('resize', size);

    let mx = 0, my = 0, tmx = 0, tmy = 0;
    // pointer relative to the canvas (full screen in the brandbook, a card on the site); outside it, rest
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) { tmx = tmy = 0; return; }
      tmx = x / W - .5; tmy = y / H - .5;
    }, { passive: true });

    const st = { x: .5, y: .5, p: 1, wv: 1, g: [...MOODS.green[0]], w: [...MOODS.green[1]] };
    let last = 0, drift = 0, first = true;

    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      const s = opts.state();
      if (!s.on) return;                                   // covered by flat slides: no GPU work
      const t = reduce.matches ? 0 : now / 1000;
      if (!reduce.matches) drift += dt * 22;
      const m = MOODS[s.mood] || MOODS.green, k = first ? 1 : 1 - Math.exp(-dt * 6), kc = 1 - Math.exp(-dt * 2.2);
      st.x = lerp(st.x, s.x, k); st.y = lerp(st.y, s.y, k); st.p = lerp(st.p, s.power ?? 1, kc); st.wv = lerp(st.wv, s.waves ?? 1, kc);
      for (let i = 0; i < 3; i++) { st.g[i] = lerp(st.g[i], m[0][i], kc); st.w[i] = lerp(st.w[i], m[1][i], kc); }
      first = false;
      mx += (tmx - mx) * Math.min(1, dt * 3); my += (tmy - my) * Math.min(1, dt * 3);

      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.fillStyle = '#161616'; cx.fillRect(0, 0, W, H);

      // the glow, breathing ~12 px
      const gcol = st.g.map(Math.round).join(',');
      const px = st.x + mx * 30, py = st.y + Math.sin(t * .3) * 12 + my * 20, R = Math.max(W, H) * .8;
      const gr = cx.createRadialGradient(px, py, 0, px, py, R);
      gr.addColorStop(0, `rgba(${gcol},${(.95 * st.p).toFixed(3)})`);
      gr.addColorStop(.6, `rgba(${gcol},0)`);
      cx.fillStyle = gr; cx.fillRect(0, 0, W, H);

      // soft wave ribbons: always rippling; a slide can ask for bigger ones (data-waves, 1 = default)
      const wv = st.wv, col = st.w.map(Math.round).join(','), X = drift + mx * 40, A0 = H * .075 * .55 * wv, baseY = H * (.86 - .1 * (wv - 1));
      cx.lineWidth = 1.6 + .5 * (wv - 1); cx.lineJoin = 'round';
      for (let L = 0; L < 5; L++) {
        const f = L / 4, ph = L * .9, sx = 1 / (W * (.32 + f * .18));
        cx.strokeStyle = `rgba(${col},${(.30 - f * .18).toFixed(3)})`;
        cx.beginPath();
        for (let x = -10; x <= W + 10; x += 6) {
          const u = (x + X * (.6 + f * .5)) * sx * Math.PI * 2, env = .55 + .45 * Math.sin((x / W) * Math.PI);
          const y = baseY + (f - .5) * H * .05 * wv + Math.sin(u + t * (.5 + f * .25) + ph) * A0 * env + Math.sin(u * 2.3 - t * .7 + ph * 1.7) * A0 * .35 * env;
          x === -10 ? cx.moveTo(x, y) : cx.lineTo(x, y);
        }
        cx.stroke();
      }
    }
    requestAnimationFrame(frame);
    canvas.classList.add('on');
  }
  window.World = { start };
})();
