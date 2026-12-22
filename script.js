// Portfolio interactions. Plain JavaScript, no dependencies.
(function () {
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- toast ---------- */
  var toastEl = d.querySelector('.toast'), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 1800);
  }
  function copy(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(done); }, function () { toast('Copy failed: select the text instead'); });
    } else {
      var ta = d.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      d.body.appendChild(ta); ta.select();
      try { d.execCommand('copy'); toast(done); } catch (e) { toast('Copy failed: select the text instead'); }
      d.body.removeChild(ta);
    }
  }

  /* ---------- theme ---------- */
  var tbtn = d.getElementById('theme'), meta = d.querySelector('meta[name="theme-color"]');
  function theme() {
    var a = root.getAttribute('data-theme');
    if (a) return a;
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function syncTheme() {
    var t = theme();
    if (tbtn) tbtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0D151B' : '#F6F8F7');
  }
  if (tbtn) tbtn.addEventListener('click', function () {
    var n = theme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', n); store('theme', n); syncTheme();
  });
  syncTheme();

  /* ---------- mobile menu ---------- */
  var menu = d.getElementById('menu'), mbtn = d.getElementById('menu-btn');
  function closeMenu() { if (!menu) return; menu.classList.remove('open'); mbtn.setAttribute('aria-expanded', 'false'); mbtn.setAttribute('aria-label', 'Open menu'); }
  if (mbtn && menu) {
    mbtn.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      mbtn.setAttribute('aria-expanded', open); mbtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') closeMenu(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------- scroll: progress bar, nav shadow, back to top ---------- */
  var nav = d.querySelector('.nav'), bar = d.querySelector('.progress span'), top = d.querySelector('.to-top'), ticking = false;
  function onScroll() {
    var y = window.scrollY || root.scrollTop, h = root.scrollHeight - innerHeight;
    if (bar) bar.style.setProperty('--p', h > 0 ? Math.min(1, y / h) : 0);
    if (nav) nav.classList.toggle('scrolled', y > 8);
    if (top) top.classList.toggle('show', y > 900);
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- active section in the nav ---------- */
  if (hasIO && menu) {
    var links = {};
    Array.prototype.forEach.call(menu.querySelectorAll('a[href^="#"]'), function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var secIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].classList.toggle('active', k === e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (k) { var s = d.getElementById(k); if (s) secIO.observe(s); });
  }

  /* ---------- count-up numbers ---------- */
  function countUp(el) {
    var end = parseFloat(el.getAttribute('data-count')), dec = +(el.getAttribute('data-dec') || 0);
    var pre = el.getAttribute('data-pre') || '', suf = el.getAttribute('data-suf') || '';
    var t0 = null, dur = 1300;
    function fmt(v) { return v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + fmt(end * e) + suf;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- reveal on scroll ---------- */
  if (hasIO && !reduce) {
    var groups = '.spec, .cap-grid, .pj-grid, .soft, .stages, .three, .fams, .timeline, .skills';
    var targets = [];
    Array.prototype.forEach.call(d.querySelectorAll('.sec .wrap > *, .sheet .wrap > *, .contact-in > *'), function (el) {
      if (el.matches(groups)) {
        Array.prototype.forEach.call(el.children, function (c, i) { c.style.setProperty('--d', (i * 0.07).toFixed(2) + 's'); targets.push(c); });
      } else targets.push(el);
    });
    // Only content below the first screen animates in; everything visible on load stays put.
    function below(el) { return el.getBoundingClientRect().top > innerHeight; }
    targets = targets.filter(below);
    targets.forEach(function (el) { el.classList.add('rv'); });
    var rvIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in'); rvIO.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (el) { rvIO.observe(el); });

    Array.prototype.forEach.call(d.querySelectorAll('.lat, .bars'), function (b) {
      Array.prototype.forEach.call(b.querySelectorAll('.trk i'), function (i, k) { i.style.setProperty('--d', (k * 0.08).toFixed(2) + 's'); });
    });
    var viewIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in'); viewIO.unobserve(e.target);
        if (e.target.hasAttribute('data-count')) countUp(e.target);
      });
    }, { threshold: 0.3 });
    Array.prototype.forEach.call(d.querySelectorAll('.diagram, .chart, .audit, .lat, .bars, [data-count]'), function (el) {
      if (!below(el)) { el.classList.add('in'); return; }
      if (el.hasAttribute('data-count')) el.textContent = (el.getAttribute('data-pre') || '') + (0).toFixed(+(el.getAttribute('data-dec') || 0)) + (el.getAttribute('data-suf') || '');
      viewIO.observe(el);
    });
  }

  /* ---------- hero showcase ---------- */
  var fig = d.querySelector('[data-showcase]');
  if (fig) {
    var panels = fig.querySelectorAll('.hp'), tabs = fig.querySelectorAll('.sc-t'), words = d.querySelectorAll('.rot-w');
    var cap = fig.querySelector('.sc-cap'), pause = fig.querySelector('.sc-pause'), cur = 0, capT;
    function go(n) {
      n = (n + panels.length) % panels.length;
      if (n === cur) return;
      var prev = cur; cur = n;
      Array.prototype.forEach.call(panels, function (p, i) { p.classList.toggle('is-active', i === cur); });
      Array.prototype.forEach.call(tabs, function (t, i) { t.classList.toggle('is-on', i === cur); t.setAttribute('aria-pressed', i === cur); });
      Array.prototype.forEach.call(words, function (w, i) {
        w.classList.remove('is-out');
        if (i === prev) w.classList.add('is-out');
        w.classList.toggle('is-on', i === cur);
      });
      if (cap) {
        cap.classList.add('swap'); clearTimeout(capT);
        capT = setTimeout(function () { cap.textContent = panels[cur].getAttribute('data-cap'); cap.classList.remove('swap'); }, 200);
      }
    }
    Array.prototype.forEach.call(tabs, function (t, i) {
      t.addEventListener('click', function () { go(i); });
      var line = t.querySelector('i');
      if (line) line.addEventListener('animationend', function (e) { if (e.animationName === 'fill' && i === cur) go(cur + 1); });
    });
    if (pause) pause.addEventListener('click', function () {
      var p = fig.classList.toggle('paused');
      pause.setAttribute('aria-pressed', p);
      pause.setAttribute('aria-label', p ? 'Play the showcase' : 'Pause the showcase');
    });
    if (reduce && pause) pause.hidden = true;
  }

  /* ---------- code tabs ---------- */
  Array.prototype.forEach.call(d.querySelectorAll('[data-tabs]'), function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    function select(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
        d.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
        if (j === null) return;
        var n = tabs[(j + tabs.length) % tabs.length]; select(n); n.focus(); e.preventDefault();
      });
    });
    var cbtn = box.querySelector('.copy-code');
    if (cbtn) cbtn.addEventListener('click', function () {
      var p = box.querySelector('.tab-panel:not([hidden]) code');
      if (p) copy(p.textContent, 'Code copied');
    });
  });

  /* ---------- copy email ---------- */
  Array.prototype.forEach.call(d.querySelectorAll('[data-copy]'), function (b) {
    b.addEventListener('click', function () { copy(b.getAttribute('data-copy'), 'Email copied'); });
  });

  /* ---------- card spotlight ---------- */
  Array.prototype.forEach.call(d.querySelectorAll('.cap'), function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- project filter ---------- */
  var pf = d.querySelector('.pf-filter'), pjs = d.querySelectorAll('.pj');
  if (pf && pjs.length) {
    var fbtns = pf.querySelectorAll('[data-f]');
    Array.prototype.forEach.call(fbtns, function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-f');
        Array.prototype.forEach.call(fbtns, function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
        Array.prototype.forEach.call(pjs, function (p) {
          var show = f === 'all' || (' ' + p.getAttribute('data-tags') + ' ').indexOf(' ' + f + ' ') > -1;
          p.hidden = !show;
          if (show) p.classList.add('in');
        });
      });
    });
  }

  /* ---------- Explore Mode slider (measured test-set values for each evaluated λ) ---------- */
  var xp = d.querySelector('[data-explore]');
  if (xp) {
    var XL = ['1.0', '0.9', '0.8', '0.7', '0.6', '0.5', '0'];
    var XD = {"dn":{"ndcg":[0.112,0.1032,0.0499,0.0176,0.0078,0.0041,0.0002],"coverage":[0.0995,0.1082,0.1932,0.2001,0.176,0.1633,0.1415],"tail":[0.0,0.0,0.0009,0.0078,0.0254,0.0474,0.189],"ser":[-0.02,0.006,0.019,0.048,0.066,0.077,0.083]},"dc":{"ndcg":[0.112,0.1083,0.0835,0.0226,0.0046,0.0014,0.0002],"coverage":[0.0994,0.1156,0.1938,0.2672,0.2071,0.1526,0.0387],"tail":[0.0,0.0001,0.0019,0.0323,0.1185,0.2575,0.9667],"ser":[-0.02,-0.004,0.021,0.034,0.039,0.008,0.036]},"u":{"ndcg":[0.112,0.0873,0.0257,0.0079,0.0037,0.0018,0.0],"coverage":[0.0995,0.1946,0.3724,0.3237,0.2399,0.1756,0.0151],"tail":[0.0,0.0001,0.0027,0.0239,0.0969,0.2575,1.0],"ser":[-0.02,-0.009,0.0,-0.011,-0.003,0.024,0.019]}};
    var xr = xp.querySelector('input[type=range]'), xv = xp.querySelector('.xp-lv'), term = 'dn';
    var xtb = xp.querySelectorAll('[data-term]');
    function q(sel) { return xp.querySelector(sel); }
    function sign(v, n) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(n); }
    function pct(v) { return (v * 100).toFixed(v > 0 && v < 0.01 ? 2 : 1) + '%'; }
    function draw() {
      var i = +xr.value, D = XD[term], base = D.ndcg[0];
      var nd = D.ndcg[i], cov = D.coverage[i], tl = D.tail[i], se = D.ser[i], r = nd / base;
      xv.textContent = XL[i];
      xr.setAttribute('aria-valuetext', 'λ = ' + XL[i]);
      q('[data-m="ndcg"]').textContent = nd.toFixed(nd < 0.01 ? 4 : 3);
      q('[data-m="ndcg-r"]').textContent = Math.round(r * 100) + '% of the conventional list';
      q('[data-m="cov"]').textContent = pct(cov);
      q('[data-m="cov-r"]').textContent = (cov / D.coverage[0]).toFixed(1) + '× the conventional list';
      q('[data-m="tail"]').textContent = pct(tl);
      q('[data-m="ser"]').textContent = sign(se, 3);
      q('[data-m="ser-r"]').textContent = 'conventional list: ' + sign(D.ser[0], 3) + ' (0 = chance)';
      q('[data-b="ndcg"]').style.width = (r * 100).toFixed(1) + '%';
      q('[data-b="cov"]').style.width = Math.min(100, cov / 0.4 * 100).toFixed(1) + '%';
      q('[data-b="tail"]').style.width = (tl * 100).toFixed(1) + '%';
      var sb = q('[data-b="ser"]'), w = Math.min(50, Math.abs(se) / 0.1 * 50);
      sb.style.width = w.toFixed(1) + '%'; sb.style.left = (se >= 0 ? 50 : 50 - w).toFixed(1) + '%';
      sb.classList.toggle('neg', se < 0);
      var note;
      if (i === 0) note = 'λ = 1 is the conventional NeuMF list. On its own it ranks the films users judged serendipitous slightly worse than chance.';
      else if (r >= 0.75) note = 'Mild exploration: relevance keeps ' + Math.round(r * 100) + '% of its value while the list starts to change. This is the setting validation picked at a 5% accuracy budget.';
      else if (r >= 0.3) note = 'The knee: relevance falls fast from here while coverage keeps rising.';
      else note = 'Deep exploration: relevance is mostly gone. The serendipity gain arrives where accuracy has already been spent, so at matched accuracy it is not significant.';
      if (term === 'dn' && i === 0) note += ' Switch the term or move the slider to compare.';
      if (cov < 0.05) note += ' Coverage collapses: every user now receives the same obscure titles.';
      else if (tl > 0.15) note += ' Popularity-aware terms reach the long tail; NeuMF distance mainly diversifies genres.';
      q('[data-m="note"]').textContent = note;
    }
    xr.addEventListener('input', draw);
    Array.prototype.forEach.call(xtb, function (b) {
      b.addEventListener('click', function () {
        term = b.getAttribute('data-term');
        Array.prototype.forEach.call(xtb, function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
        draw();
      });
    });
    draw();
  }

  /* ---------- Pareto explorer (exact medium front: profit, longest project, projects per person) ---------- */
  var pe = d.querySelector('[data-pareto]');
  if (pe) {
    var PF = [[413,10,5],[413,8,6],[411,7,6],[411,6,7],[410,8,5],[408,6,6],[406,5,7],[405,12,4],[404,9,4],[403,6,5],[403,5,6],[401,8,4],
      [389,5,5],[386,7,4],[385,6,4],[382,12,3],[380,4,7],[379,9,3],[374,4,6],[370,8,3],[365,5,4],[356,4,5],[346,7,3],[343,6,3],
      [331,4,4],[326,12,2],[325,9,2],[322,5,3],[305,8,2],[279,4,3],[265,3,6],[250,3,5],[245,6,2],[232,5,2],[225,3,4],[210,4,2],
      [195,3,3],[194,12,1],[180,8,1],[155,3,2],[130,6,1],[120,5,1],[90,4,1],[80,3,1],[30,2,1]];
    var NS = 'http://www.w3.org/2000/svg', svg = d.getElementById('pe-svg');
    var dr = d.getElementById('pe-d'), qr = d.getElementById('pe-q');
    var X0 = 48, X1 = 505, Y0 = 290, Y1 = 14;
    function sx(v) { return X0 + (v - 2) / 10 * (X1 - X0); }
    function sy(v) { return Y0 - v / 420 * (Y0 - Y1); }
    function el(n, a, txt) { var e = d.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; svg.appendChild(e); return e; }
    var peCap = el('rect', { 'class': 'pe-cap', x: X0, y: Y1, height: Y0 - Y1, width: 0 });
    [0, 100, 200, 300, 400].forEach(function (p) { el('line', { 'class': 'g-grid', x1: X0, x2: X1, y1: sy(p), y2: sy(p) }); el('text', { 'class': 'g-tick', x: X0 - 8, y: sy(p) + 4, 'text-anchor': 'end' }, p); });
    for (var dd = 2; dd <= 12; dd++) el('text', { 'class': 'g-tick', x: sx(dd), y: Y0 + 18, 'text-anchor': 'middle' }, dd);
    el('text', { 'class': 'g-tick', x: X1, y: Y0 + 36, 'text-anchor': 'end' }, 'longest project (days) →');
    el('text', { 'class': 'g-tick', x: X0 - 8, y: Y1 - 2, 'text-anchor': 'end' }, 'profit');
    var lim = el('line', { 'class': 'pe-lim', y1: Y1, y2: Y0 }), limT = el('text', { 'class': 'pe-lt', y: Y0 - 8 });
    var stair = el('path', { 'class': 'pe-st' });
    var dots = PF.map(function (p) {
      var c = el('circle', { 'class': 'pe-dot', cx: sx(p[1]).toFixed(1), cy: sy(p[0]).toFixed(1), r: (3 + p[2] * 0.95).toFixed(1) });
      var t = d.createElementNS(NS, 'title'); t.textContent = 'Profit ' + p[0] + ', longest project ' + p[1] + ' days, at most ' + p[2] + ' projects per person'; c.appendChild(t);
      return c;
    });
    var ring = el('circle', { 'class': 'pe-ring', r: 14, cx: 0, cy: 0 });
    var presets = pe.querySelectorAll('[data-d]');
    function upd() {
      var D = +dr.value, Q = +qr.value, best = null;
      PF.forEach(function (p, i) {
        var ok = p[1] <= D && p[2] <= Q;
        dots[i].setAttribute('class', 'pe-dot' + (ok ? ' on' : ''));
        if (ok && (!best || p[0] > best[0] || (p[0] === best[0] && p[1] + p[2] < best[1] + best[2]))) best = p.concat(i);
      });
      dots[best[3]].setAttribute('class', 'pe-dot best');
      ring.setAttribute('cx', sx(best[1]).toFixed(1)); ring.setAttribute('cy', sy(best[0]).toFixed(1));
      peCap.setAttribute('width', (sx(D) - X0 + 10).toFixed(1));
      lim.setAttribute('x1', sx(D) + 10); lim.setAttribute('x2', sx(D) + 10);
      limT.setAttribute('x', sx(D) + 4); limT.setAttribute('text-anchor', 'end'); limT.textContent = '≤ ' + D + ' days';
      var path = '';
      for (var k = 2; k <= 12; k++) {
        var b = 0; PF.forEach(function (p) { if (p[1] <= k && p[2] <= Q && p[0] > b) b = p[0]; });
        path += (k === 2 ? 'M' : ' H' + sx(k).toFixed(1) + ' V') + (k === 2 ? sx(k).toFixed(1) + ',' : '') + sy(b).toFixed(1);
      }
      stair.setAttribute('d', path);
      d.getElementById('pe-dv').textContent = D; d.getElementById('pe-qv').textContent = Q;
      d.getElementById('pe-p').textContent = best[0];
      d.getElementById('pe-s').textContent = Math.round(best[0] / 413 * 100) + '% of the maximum (413). Best schedule within these limits: longest project ' + best[1] + ' days, at most ' + best[2] + ' project' + (best[2] > 1 ? 's' : '') + ' per person.' + (best[0] === 413 ? ' Loosening further changes nothing.' : '');
      dr.setAttribute('aria-valuetext', D + ' days'); qr.setAttribute('aria-valuetext', Q + (Q > 1 ? ' projects' : ' project'));
      Array.prototype.forEach.call(presets, function (b) { b.classList.toggle('is-on', +b.getAttribute('data-d') === D && +b.getAttribute('data-q') === Q); });
    }
    dr.addEventListener('input', upd); qr.addEventListener('input', upd);
    Array.prototype.forEach.call(presets, function (b) {
      b.addEventListener('click', function () { dr.value = b.getAttribute('data-d'); qr.value = b.getAttribute('data-q'); upd(); });
    });
    upd();
  }

  // Robot swarm: measured mean steps to clean the reference world (10 worlds), by fleet size
  var sw = d.querySelector('[data-swarm]');
  if (sw) {
    var SW = {
      5: { v: { mem: 110.3, comm: 102.3, near: 110.7, mn: 115.1, plan: 99.7 }, note: 'With 5 robots, talking pays most: the message protocols are the best decentralised team, with a 3.6× smaller spread than memory alone. There are too few lone singles for pairing to help.' },
      25: { v: { mem: 426.5, comm: 96.0, near: 65.0, mn: 62.0, plan: 69.0 }, note: 'At 25 robots, robots that simply head for the nearest known waste overtake the talkers, without sending a message. Memory alone takes 426 steps: everyone chases the same wastes.' },
      60: { v: { mem: 764.1, comm: 123.0, near: 60.8, mn: 55.4, plan: 54.2 }, note: 'From 60 robots up, pairing robots that each hold a single waste wins: over 50 worlds of 60 to 300 robots, decentralised pairing is 14.2 ± 4.7% faster than the nearest-waste rule.' },
      125: { v: { mem: 781.3, comm: 125.7, near: 58.7, mn: 52.1, plan: 47.4 }, note: 'The central planner, working only from what robots report, is fastest here. Decentralised pairing gets more than half of its gain with short pairing messages alone.' },
      300: { v: { mem: 930.9, comm: 103.9, near: 62.3, mn: 48.5, plan: 50.8 }, note: 'Memory-only robots now fail 1 run in 10. Talking keeps every run finishing, but costs about 911,000 message deliveries per run. Decentralised pairing is the fastest of all.' }
    };
    var SWN = { mem: 'memory only', comm: 'talking robots', near: 'nearest waste', mn: 'pairing singles', plan: 'the central planner' };
    var rows = sw.querySelectorAll('[data-k]'), fb = sw.querySelectorAll('[data-n]');
    var setFleet = function (n) {
      var s = SW[n], best = null;
      Object.keys(s.v).forEach(function (k) { if (!best || s.v[k] < s.v[best]) best = k; });
      Array.prototype.forEach.call(rows, function (r) {
        var k = r.getAttribute('data-k'), v = s.v[k], bar = r.querySelector('.trk i'), over = v > 200;
        bar.style.width = (over ? 100 : v / 2).toFixed(1) + '%';
        bar.className = over ? 'over' : (k === best ? 'best' : '');
        r.classList.toggle('is-best', k === best); r.classList.toggle('is-over', over);
        r.querySelector('em').textContent = v.toFixed(1);
      });
      d.getElementById('sw-n').textContent = n;
      d.getElementById('sw-best').textContent = s.v[best].toFixed(1);
      d.getElementById('sw-bs').textContent = 'steps for the fastest team: ' + SWN[best];
      d.getElementById('sw-note').textContent = s.note;
      Array.prototype.forEach.call(fb, function (b) { var on = +b.getAttribute('data-n') === n; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    };
    Array.prototype.forEach.call(fb, function (b) { b.addEventListener('click', function () { setFleet(+b.getAttribute('data-n')); }); });
    setFleet(300);
  }

  var yr = d.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
})();
