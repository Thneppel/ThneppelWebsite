/* The three product demos of mysoundlib.com (index.html), drawn in HTML and CSS: QuickSearch, library import, converter. Copied as they are. */
/* Feature demos: the same code-driven loops as affiliates.html. Each one runs only while on screen. */
  (function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function(id){ return document.getElementById(id); };
  var QS = (function(){
    var root = $('qsd'); if (!root) return { start: function(){}, stop: function(){} };
    var box = root.parentNode, q = function(id){ return $(id); };
    var ed = q('qEd'), qs = q('qQs'), txt = q('qTxt'), cur = q('qCur'), sel = q('qSel'), wph = q('qWph'), trim = q('qTrim'), tst = q('qTst');
    var fly = q('qFly'), mouse = q('qMouse'), drop = q('qDrop'), ph = q('qPh'), streak = q('qStreak'), tc = q('qTc');
    var car = q('qCar'), road = q('qRoad'), streak2 = q('qStreak2'), vu = q('qVu'), vuL = q('qVuL'), vuR = q('qVuR'), frm = root.querySelector('.frm');
    var rows = root.querySelectorAll('.qr'), wv = q('qWv');
    for (var k = 0; k < 64; k++) { var b = document.createElement('b'); b.style.height = (14 + 70 * Math.abs(Math.sin(k * .45) * Math.cos(k * .13 + .6))).toFixed(0) + '%'; wv.appendChild(b); }
    var bars = wv.querySelectorAll('b');
    var cl = function(x, a, b){ return Math.min(b === undefined ? 1 : b, Math.max(a || 0, x)); };
    var pr = function(t, a, d){ return cl((t - a) / d); };
    var eo = function(x){ return 1 - Math.pow(1 - x, 3); };
    var eio = function(x){ return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var L = function(a, b, x){ return a + (b - a) * x; };
    function spring(t, w, z){ if (t <= 0) return 0; w = w || 13; z = z || .5; var wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t)); }
    function pos(el){ var x = 0, y = 0; while (el && el !== root) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x: x, y: y }; }
    var LOOP = 8.6, t0 = 0, raf = 0, on = false;    /* inclinado em 3D como o card do slide de assinaturas: entra girando com mola e balança de leve */
    var S = 1, lastT = 0, intro = true;
    function tilt(T){
      var ci = reduce || !intro ? 1 : spring(T - .1, 9, .62), w = box.clientWidth, h = box.clientHeight || w;
      var ry = L(-34, -12, ci) + (reduce ? 0 : Math.sin(T * 1.3) * 2), rx = L(22, 10, ci) + (reduce ? 0 : Math.sin(T * 1.1) * 1.5);
      root.style.transform = 'translate(' + (w / 2 - 200).toFixed(1) + 'px,' + (h / 2 - 200).toFixed(1) + 'px) scale(' + S.toFixed(4) + ') rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
    }
    function fit(){ S = box.clientWidth / 400 * .94; tilt(lastT); }
    function render(t, T){
      lastT = T; tilt(T);
      /* editor: sempre ali, flutuando de leve */
      ed.style.transform = 'translateY(' + (Math.sin(T * 1.1) * 2).toFixed(2) + 'px)';
      /* QuickSearch abre com mola e anel */
      var p = spring(t - .35, 13, .55), qc = eio(pr(t, 5.9, .55));
      qs.style.opacity = cl((t - .35) * 6) * (1 - qc);
      qs.style.transform = 'translateZ(40px) translateY(' + ((1 - p) * -26 + qc * 18 + Math.sin(T * 1.3) * 1.5).toFixed(2) + 'px) scale(' + ((.62 + .38 * p) * (1 - .08 * qc)).toFixed(4) + ')';
      var ring = pr(t, .45, .6);
      qs.style.boxShadow = '0 30px 70px rgba(0,0,0,.7), 0 0 0 ' + (1 + ring * 10).toFixed(1) + 'px rgba(29,205,159,' + (ring > 0 && ring < 1 ? (1 - ring) * .35 : 0).toFixed(3) + ')';
      /* digita "woosh" */
      var n = Math.floor(pr(t, .95, .5) * 5); txt.textContent = 'woosh'.slice(0, n);
      cur.style.opacity = (n < 5 || Math.floor(T * 3) % 2) ? 1 : 0;
      /* resultados em cascata e seleção descendo para "Car woosh" */
      for (var r = 0; r < rows.length; r++) { var rp = eo(pr(t, 1.55 + r * .09, .3)); rows[r].style.opacity = rp; rows[r].style.transform = 'translateY(' + ((1 - rp) * 7).toFixed(2) + 'px)'; }
      sel.style.opacity = pr(t, 2, .15);
      sel.style.transform = 'translateY(' + (eio(pr(t, 2.55, .32)) * 30).toFixed(2) + 'px)';
      /* waveform: barras crescem, preview toca */
      var wvIn = eo(pr(t, 1.7, .5)), play = t >= 2.95 && t < 4.3;
      for (var j = 0; j < bars.length; j++) { var pulse = play ? .82 + .18 * Math.sin(T * 14 + j * .6) : 1; bars[j].style.transform = 'scaleY(' + (wvIn * pulse).toFixed(3) + ')'; }
      var php = pr(t, 2.95, 1.3); wph.style.opacity = play ? 1 : 0; wph.style.left = (6 + php * 276).toFixed(1) + 'px';
      /* corte do trecho */
      var tm = eo(pr(t, 4.3, .5)), tOn = t >= 4.3 ? 1 : 0;
      trim.style.opacity = tOn * (1 - qc); trim.style.width = (tm * 38).toFixed(2) + '%';
      tst.style.opacity = tOn * (1 - qc);
      /* arrasta para a faixa A2 */
      var A = pos(trim), B = pos(drop), aw = trim.offsetWidth || 1, ah = trim.offsetHeight, bw = drop.offsetWidth, bh = drop.offsetHeight;
      var m = eio(pr(t, 5, .85)), lift = eo(pr(t, 4.95, .12));
      if (t >= 4.95 && t < 5.9) {
        var x = L(A.x, B.x, m), y = L(A.y, B.y, m) - Math.sin(m * Math.PI) * 46, w = L(aw, bw, m), h = L(ah, bh, m);
        fly.style.opacity = 1;
        fly.style.width = w.toFixed(1) + 'px'; fly.style.height = h.toFixed(1) + 'px';
        fly.style.transform = 'translateZ(60px) translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + (1 + .06 * lift * (1 - m)).toFixed(3) + ') rotate(' + (Math.sin(m * Math.PI) * -4).toFixed(2) + 'deg)';
        fly.style.boxShadow = '0 ' + (12 + 10 * Math.sin(m * Math.PI)).toFixed(1) + 'px 30px rgba(0,0,0,.55)';
      } else fly.style.opacity = 0;
      /* cursor: chega no trecho, agarra, solta e sai */
      var mIn = eo(pr(t, 4.55, .4)), mOut = pr(t, 6.1, .35);
      var cx0 = A.x + aw * .5, cy0 = A.y + ah * .5;
      var cx = t < 5 ? L(cx0 + 70, cx0, mIn) : L(cx0, B.x + bw * .5, m), cy = t < 5 ? L(cy0 + 40, cy0, mIn) : L(cy0, B.y + bh * .5, m) - Math.sin(m * Math.PI) * 46;
      mouse.style.opacity = t >= 4.55 ? mIn * (1 - mOut) : 0;
      mouse.style.transform = 'translateZ(70px) translate(' + (cx + 6 * mOut).toFixed(1) + 'px,' + (cy + 10 * mOut).toFixed(1) + 'px) scale(' + (t >= 4.95 && t < 5.9 ? .9 : 1) + ')';
      /* encaixe na timeline */
      var land = t >= 5.85, fl = 1 - pr(t, 5.85, .7), out = pr(t, 8.05, .4);
      var hp = t < 6.3 ? 40 : L(40, 88, pr(t, 6.3, 1.7));
      var over = land && hp >= 52 && hp <= 74;
      drop.style.opacity = land ? 1 - out : 0;
      drop.style.boxShadow = '0 0 ' + (10 + 24 * fl + (over ? 18 : 0)).toFixed(1) + 'px rgba(122,240,207,' + (.35 + .5 * fl + (over ? .35 : 0)).toFixed(3) + ')';
      drop.style.filter = 'brightness(' + (1 + .5 * fl + (over ? .25 : 0)).toFixed(3) + ')';
      ph.style.left = hp.toFixed(2) + '%'; ph.style.opacity = 1 - out * (t > 8.3 ? 1 : 0);
      /* o som toca: rastro de luz no monitor */
      /* o som toca quando a agulha passa pelo clipe: um carro cruza o monitor */
      var P0 = 6.72, P1 = 7.5, cz = pr(t, P0, P1 - P0), ce = .5 * cz + .5 * eio(cz), carX = L(-70, 270, ce), carOn = cz > 0 && cz < 1, sn = Math.sin(cz * Math.PI);
      car.style.opacity = carOn ? 1 : 0;
      car.style.transform = 'translateX(' + carX.toFixed(1) + 'px) scale(1.35) skewX(' + (-8 * sn).toFixed(2) + 'deg)';
      road.style.opacity = carOn ? .9 : 0; road.style.transform = 'translateX(' + (carX + 40).toFixed(1) + 'px)';
      streak.style.opacity = carOn ? sn : 0; streak.style.transform = 'translateX(' + (carX - 110).toFixed(1) + 'px)';
      streak2.style.opacity = carOn ? .9 * sn : 0; streak2.style.transform = 'translateX(' + (carX - 78).toFixed(1) + 'px)';
      var pk = Math.exp(-Math.pow((t - (P0 + P1) / 2) / .22, 2)), fsh = carOn ? pk : 0;
      frm.style.transform = 'translateX(' + (Math.sin(T * 90) * 1.2 * fsh).toFixed(2) + 'px)'; frm.style.filter = 'brightness(' + (1 + .18 * fsh).toFixed(3) + ')';
      var playing = t >= P0 - .02 && t < P1 + .25, lev = playing ? Math.min(1, .25 + .85 * pk + .25 * cl((t - P0) * 8) * cl((P1 + .25 - t) * 6)) : 0;
      vu.style.opacity = (cl((t - P0 + .25) * 6) * (1 - cl((t - P1 - .35) * 5))).toFixed(3);
      vuL.style.height = (100 * lev * (.86 + .14 * Math.abs(Math.sin(T * 37))) * Math.min(1, 1.25 - .5 * ce)).toFixed(1) + '%';
      vuR.style.height = (100 * lev * (.86 + .14 * Math.abs(Math.sin(T * 29 + 1))) * Math.min(1, .75 + .5 * ce)).toFixed(1) + '%';
      var fr = Math.floor((29 * 24 + 21 + Math.max(0, hp - 40) * 3)); tc.textContent = '00:01:' + String(Math.floor(fr / 24)).padStart(2, '0') + ':' + String(fr % 24).padStart(2, '0');
    }
    function loop(now){
      if (!on) return;
      var T = (now - t0) / 1000;
      render(T % LOOP, T);
      raf = requestAnimationFrame(loop);
    }
    fit();
    window.addEventListener('resize', fit);
    if (window.ResizeObserver) new ResizeObserver(fit).observe(box);
    render(reduce ? 7 : 0, 0);
    return {
      prep: function(){ intro = false; fit(); render(0, 0); },
      start: function(noIntro){ if (!noIntro) intro = true; fit(); if (reduce) { render(7, 0); return; } if (on) return; on = true; t0 = performance.now() - 0; raf = requestAnimationFrame(loop); },
      stop: function(){ on = false; cancelAnimationFrame(raf); }
    };
  })();

  var U = {
    cl: function(x, a, b){ return Math.min(b === undefined ? 1 : b, Math.max(a || 0, x)); },
    pr: function(t, a, d){ return U.cl((t - a) / d); },
    eo: function(x){ return 1 - Math.pow(1 - x, 3); },
    eio: function(x){ return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
    L: function(a, b, x){ return a + (b - a) * x; },
    spring: function(t, w, z){ if (t <= 0) return 0; w = w || 13; z = z || .5; var wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t)); },
    pos: function(el, root){ var x = 0, y = 0; while (el && el !== root) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x: x, y: y }; }
  };
  function UILoop(rootId, size, LOOP, still, render){
    var root = $(rootId); if (!root) return { start: function(){}, stop: function(){} };
    var box = root.parentNode, raf = 0, on = false, t0 = 0;
    function fit(){ var w = box.clientWidth, h = box.clientHeight || w, s = Math.min(w, h) / size; root.style.transform = 'translate(' + ((w - size * s) / 2).toFixed(1) + 'px,' + ((h - size * s) / 2).toFixed(1) + 'px) scale(' + s + ')'; }
    function loop(now){ if (!on) return; var T = (now - t0) / 1000; render(T % LOOP, T); raf = requestAnimationFrame(loop); }
    fit(); window.addEventListener('resize', fit);
    if (window.ResizeObserver) new ResizeObserver(fit).observe(box);
    render(reduce ? still : 0, 0);
    return {
      start: function(){ fit(); if (reduce) { render(still, 0); return; } if (on) return; on = true; t0 = performance.now(); raf = requestAnimationFrame(loop); },
      stop: function(){ on = false; cancelAnimationFrame(raf); }
    };
  }

  /* Biblioteca: arquivos voam para dentro da janela e viram linhas */  var LIB = (function(){
    var root = $('libd'); if (!root) return UILoop('libd');
    var FILES = [['Wind_DIGIVC1-13', '.wav', '1:04.69'], ['Thunder_DIGIVC1-21', '.wav', '0:43.86'], ['Car woosh', '.mp3', '0:06.86'], ['Reverse riser 01', '.wav', '0:05.16'], ['WaterCreek_22', '.wav', '0:44.34'], ['Bassy swoosh', '.mp3', '0:06.05']];
    var rowsEl = $('libRows'), chipsEl = $('libChips'), stat = $('libStat'), badge = $('libBadge'), win = $('libWin');
    var wave = '<svg width="9" height="7" viewBox="0 0 10 8"><rect x="0" y="3" width="2" height="2" fill="#1dcd9f"/><rect x="4" y="0" width="2" height="8" fill="#1dcd9f"/><rect x="8" y="2" width="2" height="4" fill="#1dcd9f"/></svg>';
    var star = '<svg width="8" height="8" viewBox="0 0 24 24"><path d="M12 2l3 6.9 7.5.6-5.7 4.9 1.8 7.3L12 17.8 5.4 21.7l1.8-7.3L1.5 9.5 9 8.9z" fill="none" stroke="#1dcd9f" stroke-width="2.2" stroke-linejoin="round"/></svg>';
    var START = [[14, 10], [150, 4], [60, 30], [196, 24], [22, 40], [120, 36]];
    var items = FILES.map(function(f, i){
      var c = document.createElement('div'); c.className = 'chip'; c.innerHTML = wave + f[0] + '<b>' + f[1] + '</b>'; chipsEl.appendChild(c);
      var r = document.createElement('div'); r.className = 'row'; r.style.top = (i * 19) + 'px';
      r.innerHTML = '<span class="c1">' + star + f[0] + f[1] + '</span><span class="c2">SFX</span><span class="c3">' + f[2] + '</span>'; rowsEl.appendChild(r);
      return { c: c, r: r, sx: START[i][0], sy: START[i][1], dep: .55 + i * .34 };
    });
    var lastN = -1;
    return UILoop('libd', 300, 7.2, 5.5, function(t, T){
      var out = U.eio(U.pr(t, 6.5, .45));
      win.style.transform = 'translateY(' + (Math.sin(T * 1.1) * 1.6).toFixed(2) + 'px)';
      var base = U.pos(rowsEl, root), n = 0;
      items.forEach(function(it, i){
        var a = U.eo(U.pr(t, it.dep - .3, .3)), m = U.eio(U.pr(t, it.dep, .6));
        var tx = base.x + 8, ty = base.y + i * 19 + 3;
        var x = U.L(it.sx, tx, m), y = U.L(it.sy, ty, m) - Math.sin(m * Math.PI) * 22;
        var vis = t >= it.dep - .3 && t < it.dep + .62;
        it.c.style.opacity = vis ? a * (1 - U.pr(t, it.dep + .5, .12)) : 0;
        it.c.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + (U.L(.86, 1, a) * U.L(1, .8, m)).toFixed(3) + ') rotate(' + (Math.sin(m * Math.PI) * (i % 2 ? 5 : -5)).toFixed(2) + 'deg)';
        var rp = U.eo(U.pr(t, it.dep + .55, .3));
        it.r.style.opacity = (rp * (1 - out)).toFixed(3);
        it.r.style.transform = 'translateX(' + ((1 - rp) * -10).toFixed(1) + 'px)';
        it.r.style.background = 'rgba(29,205,159,' + (.16 * (1 - U.pr(t, it.dep + .55, .6)) * (rp > 0 ? 1 : 0)).toFixed(3) + ')';
        if (t >= it.dep + .55 && out < 1) n++;
      });
      if (n !== lastN) { stat.textContent = 'Catalog: ' + n + ' sound' + (n === 1 ? '' : 's') + ' loaded'; lastN = n; }
      var bd = U.spring(t - (items[items.length - 1].dep + .9), 14, .55);
      badge.style.opacity = (U.cl(bd * 2) * (1 - out)).toFixed(3);
      badge.style.transform = 'scale(' + (.7 + .3 * bd).toFixed(3) + ')';
    });
  })();

  var CONV = (function(){
    var root = $('cvd'); if (!root) return UILoop('cvd');
    var FILES = [['voice_note_0412', '.opus'], ['field_rain_take3', '.flac'], ['interview_raw', '.m4a'], ['street_ambience', '.ogg'], ['impact_metal_02', '.aiff']];
    var rowsEl = $('cvRows'), go = $('cvGo'), mouse = $('cvMouse'), foot = $('cvFoot'), win = $('cvWin');
    var wave = '<svg width="9" height="7" viewBox="0 0 10 8"><rect x="0" y="3" width="2" height="2" fill="#1dcd9f"/><rect x="4" y="0" width="2" height="8" fill="#1dcd9f"/><rect x="8" y="2" width="2" height="4" fill="#1dcd9f"/></svg>';
    var items = FILES.map(function(f, i){
      var r = document.createElement('div'); r.className = 'cr';
      r.innerHTML = '<span class="c1">' + wave + f[0] + f[1] + '</span><span class="c2"><span class="fm">' + f[1] + '</span></span><span class="c3"><span class="ss">Waiting</span></span><i class="pb"></i>';
      rowsEl.appendChild(r);
      return { fm: r.querySelector('.fm'), ss: r.querySelector('.ss'), pb: r.querySelector('.pb'), ext: f[1], st: 1.65 + i * .5, state: '' };
    });
    var lastFoot = '';
    return UILoop('cvd', 300, 7.6, 6, function(t, T){
      var out = U.pr(t, 6.9, .35);
      win.style.transform = 'translateY(' + (Math.sin(T * 1.1) * 1.6).toFixed(2) + 'px)';
      /* cursor vai até o botão e clica */
      var g = U.pos(go, root), gx = g.x + go.offsetWidth * .55, gy = g.y + go.offsetHeight * .6;
      var mv = U.eio(U.pr(t, .4, .75)), mo = U.pr(t, 1.7, .4);
      mouse.style.opacity = (U.pr(t, .3, .2) * (1 - mo)).toFixed(3);
      var click = U.pr(t, 1.2, .25), press = click > 0 && click < 1 ? Math.sin(click * Math.PI) : 0;
      mouse.style.transform = 'translate(' + U.L(gx + 60, gx, mv).toFixed(1) + 'px,' + (U.L(gy - 70, gy, mv) + mo * 14).toFixed(1) + 'px) scale(' + (1 - .14 * press).toFixed(3) + ')';
      go.style.transform = 'scale(' + (1 - .08 * press).toFixed(3) + ')';
      go.style.boxShadow = '0 0 0 ' + (click * 8).toFixed(1) + 'px rgba(29,205,159,' + (click > 0 && click < 1 ? (1 - click) * .4 : 0).toFixed(3) + ')';
      /* cada arquivo: barra enche, vira .wav, Done */
      var done = 0;
      items.forEach(function(it){
        var p = U.pr(t, it.st, .55), isDone = t >= it.st + .55 && out < 1, running = t >= it.st && !isDone && out < 1;
        var state = isDone ? 'ok' : running ? 'run' : 'wait';
        if (state !== it.state) {
          it.state = state;
          it.fm.textContent = isDone ? '.wav' : it.ext; it.fm.className = 'fm' + (isDone ? ' ok' : '');
          it.ss.textContent = isDone ? 'Done ✓' : running ? 'Converting…' : 'Waiting'; it.ss.className = 'ss' + (isDone ? ' ok' : running ? ' run' : '');
        }
        it.pb.style.opacity = running ? 1 : isDone ? 1 - U.pr(t, it.st + .55, .3) : 0;
        it.pb.style.transform = 'scaleX(' + (running ? U.eio(p) : isDone ? 1 : 0).toFixed(3) + ')';
        var pop = isDone ? U.spring(t - it.st - .55, 18, .45) : 1;
        it.fm.style.transform = 'scale(' + (isDone ? .7 + .3 * pop : 1).toFixed(3) + ')';
        it.fm.style.display = 'inline-block';
        if (isDone) done++;
      });
      var f = done === items.length ? '5 files converted · WAV' : '5 files · 38.2 MB';
      if (f !== lastFoot) { foot.textContent = f; foot.style.color = done === items.length ? '#7af0cf' : ''; lastFoot = f; }
    });
  })();

  var demos = [['qsd', QS], ['libd', LIB], ['cvd', CONV]];
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        var d = demos.filter(function(x){ return $(x[0]) && $(x[0]).parentNode === en.target; })[0];
        if (!d) return;
        if (en.isIntersecting) d[1].start(); else d[1].stop();
      });
    }, { threshold: 0.25 });
    demos.forEach(function(d){ var r = $(d[0]); if (r) io.observe(r.parentNode); });
  } else demos.forEach(function(d){ d[1].start(); });
  })();
  