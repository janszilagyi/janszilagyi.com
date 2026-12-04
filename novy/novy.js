/* NOVÝ WEB – pohyb: preloader 0→100 %, rozloženie mena na písmená, odhalenie pri scrolle, menu, Instagram cez Behold */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body;

  // Meno v úvode: každé písmeno zvlášť (nastupujú postupne)
  document.querySelectorAll('[data-split]').forEach(function (el, li) {
    var t = el.textContent; el.textContent = '';
    Array.prototype.forEach.call(t, function (c, i) {
      var s = document.createElement('span');
      s.className = 'ch'; s.textContent = c;
      s.style.transitionDelay = (li * 0.24 + i * 0.052) + 's';
      el.appendChild(s);
    });
  });
  document.querySelectorAll('.hero-roles i').forEach(function (el, i) { el.style.transitionDelay = (0.2 + i * 0.08) + 's'; });
  var desc = document.querySelector('.hero-desc'); if (desc) desc.style.transitionDelay = '.4s';
  var cue = document.querySelector('.hero-cue'); if (cue) cue.style.transitionDelay = '.9s';

  // Bodka na konci vety v nadpisoch vždy tyrkysová (aj pri nových článkoch)
  document.querySelectorAll('.display, .card h3').forEach(function (el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, nodes = [];
    while ((n = w.nextNode())) if (n.nodeValue.indexOf('.') > -1 && !n.parentElement.closest('.accent')) nodes.push(n);
    nodes.forEach(function (t) {
      var parts = t.nodeValue.split(/(\.)(?=\s|$)/);
      if (parts.length < 2) return;
      var f = document.createDocumentFragment();
      parts.forEach(function (p) {
        if (p === '.') { var d = document.createElement('span'); d.className = 'accent'; d.textContent = '.'; f.appendChild(d); }
        else if (p) f.appendChild(document.createTextNode(p));
      });
      t.parentNode.replaceChild(f, t);
    });
  });

  function reveal() { body.classList.remove('loading'); body.classList.add('revealed'); }

  // Preloader: počítadlo 0 → 100 %, potom sa stiahne hore
  var pl = document.querySelector('.preloader'), n = document.getElementById('pl-n');
  if (reduce || !pl) { if (pl) pl.remove(); reveal(); }
  else {
    var t0 = null, dur = 1800;
    var tick = function (t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      n.textContent = Math.round(e * 100);
      if (p < 1) return requestAnimationFrame(tick);
      setTimeout(function () { pl.classList.add('done'); setTimeout(reveal, 250); setTimeout(function () { pl.remove(); }, 1100); }, 180);
    };
    requestAnimationFrame(tick);
  }

  // Odhalenie sekcií pri scrolle
  var items = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el, i) {
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sib, 4) * 0.08 + 's';
      io.observe(el);
    });
  } else items.forEach(function (el) { el.classList.add('in'); });

  // Lišta: pozadie po odscrollovaní, mobilné menu
  var nav = document.querySelector('.nav'), btn = document.querySelector('.menu-btn');
  addEventListener('scroll', function () { nav.classList.toggle('scrolled', scrollY > 40); }, { passive: true });
  if (btn) btn.addEventListener('click', function () { var o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
  nav.querySelectorAll('ul a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); }); });

  // Efekty fotky na skúšku: ?efekt=0 (tekutý) | 1 reflektor | 2 rozdvojenie | 3 3D náklon
  var fxv = (location.search.match(/efekt=(\d)/) || [])[1] || '0';
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var fp = document.createElement('div'); fp.className = 'fx-pick';
    [['0', 'Tekutý'], ['1', 'Efekt 1'], ['2', 'Efekt 2'], ['3', 'Efekt 3']].forEach(function (o) {
      var a = document.createElement('a'); a.href = '?efekt=' + o[0]; a.textContent = o[1]; if (fxv === o[0]) a.className = 'on'; fp.appendChild(a);
    });
    document.body.appendChild(fp);
  }
  var ph = document.querySelector('.hero-portrait'), pimg0 = ph && ph.querySelector('img');
  if (pimg0 && fxv !== '0' && !reduce && window.matchMedia('(hover: hover)').matches) {
    pimg0.classList.add('base');
    body.classList.add('fx' + fxv);
    var addCopy = function (c) { var i = document.createElement('img'); i.className = 'fx ' + c; i.src = pimg0.src; i.alt = ''; ph.appendChild(i); return i; };
    var copies = fxv === '1' ? [addCopy('spot')] : fxv === '2' ? [addCopy('c1'), addCopy('c2')] : [];
    var lastX = null, lastY = null;
    pimg0.addEventListener('mouseenter', function () { body.classList.add('hov'); });
    pimg0.addEventListener('mouseleave', function () {
      body.classList.remove('hov'); lastX = lastY = null;
      if (fxv === '3') pimg0.style.transform = '';
      copies.forEach(function (c) { c.style.transform = ''; });
    });
    pimg0.addEventListener('mousemove', function (e) {
      var r = pimg0.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (fxv === '1') { ph.style.setProperty('--mx', (x * 100) + '%'); ph.style.setProperty('--my', (y * 100) + '%'); }
      if (fxv === '2') {
        var dx = lastX === null ? 0 : e.clientX - lastX, dy = lastY === null ? 0 : e.clientY - lastY;
        lastX = e.clientX; lastY = e.clientY;
        var ox = Math.max(-18, Math.min(18, dx * 1.6)) + (x - .5) * 14, oy = Math.max(-10, Math.min(10, dy * 1.2));
        copies[0].style.transform = 'translate(' + ox + 'px,' + oy + 'px)';
        copies[1].style.transform = 'translate(' + (-ox) + 'px,' + (-oy) + 'px)';
      }
      if (fxv === '3') pimg0.style.transform = 'rotateY(' + ((x - .5) * 16) + 'deg) rotateX(' + ((.5 - y) * 10) + 'deg) scale(1.03)';
    });
  }

  // Tekutý efekt na fotke v úvode (ako Marcus Vane): pri prejdení kurzorom sa fotka „zavlní“
  var disp = document.getElementById('liquid-disp'), turb = document.getElementById('liquid-turb');
  var pimg = document.querySelector('.hero-portrait img');
  if (disp && turb && pimg && fxv === '0' && !reduce && window.matchMedia('(hover: hover)').matches) {
    var on = false, sc = 1, vs = 0, fq = 0.009, vf = 0, run = false;
    var step = function () {
      var ts = on ? 30 : 1, tf = on ? 0.022 : 0.009;
      vs += (ts - sc) * 0.035; vs *= 0.8; sc += vs;      // pružina (tension ~140, friction ~13)
      vf += (tf - fq) * 0.035; vf *= 0.8; fq += vf;
      disp.setAttribute('scale', Math.max(1, sc).toFixed(2));
      turb.setAttribute('baseFrequency', Math.max(0.001, fq).toFixed(4));
      if (on || Math.abs(sc - 1) > 0.05 || Math.abs(vs) > 0.01) requestAnimationFrame(step); else run = false;
    };
    var kick = function () { if (!run) { run = true; requestAnimationFrame(step); } };
    pimg.addEventListener('mouseenter', function () { on = true; kick(); });
    pimg.addEventListener('mouseleave', function () { on = false; kick(); });
  }

  // Kurzor (variant 3): tyrkysová bodka, nad odkazom sa zväčší na veľkosť monogramu JS a ukáže krátky nápis
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    document.documentElement.classList.add('cur-on');
    var cur = document.createElement('div'); cur.className = 'cur cur3'; cur.innerHTML = '<span></span>'; document.body.appendChild(cur);
    var lbl = cur.querySelector('span'), mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    var label = function (t) {
      if (t.closest('.hero-portrait img')) return 'Hi';
      var a = t.closest('a, button'); if (!a) return '';
      var h = a.getAttribute('href') || '';
      if (h.indexOf('wa.me') > -1) return 'Chat';
      if (h.indexOf('instagram') > -1) return 'IG';
      if (h.indexOf('mailto:') === 0) return 'Mail';
      if (a.classList.contains('card')) return 'Open';
      return 'Go';
    };
    document.addEventListener('mouseover', function (e) { var t = label(e.target); cur.classList.toggle('big', !!t); if (t) lbl.textContent = t; });
    document.addEventListener('mouseleave', function () { cur.style.opacity = 0; });
    document.addEventListener('mouseenter', function () { cur.style.opacity = 1; });
    var loop = function () {
      rx += (mx - rx) * 0.24; ry += (my - ry) * 0.24;
      cur.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // Časová os (Kimi): čiara sa plní podľa scrollu, rok v strede obrazovky sa rozsvieti
  var tl = document.getElementById('timeline');
  if (tl) {
    var fill = tl.querySelector('.tl-fill'), lis = tl.querySelectorAll('.timeline li');
    var upd = function () {
      var r = tl.getBoundingClientRect(), mid = innerHeight * 0.55;
      var p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
      fill.style.height = (p * 100) + '%';
      var act = -1;
      lis.forEach(function (li, i) { var lr = li.getBoundingClientRect(); if (lr.top + 40 < mid) act = i; });
      lis.forEach(function (li, i) { li.classList.toggle('on', i === act); li.classList.toggle('past', i < act); });
    };
    if (reduce) lis.forEach(function (li) { li.classList.add('on'); });
    else { addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd(); }
  }

  // Instagram: čiernobiele, pri prejdení kurzorom farebné; na mobile farba keď je fotka v strede obrazovky
  var touch = !window.matchMedia('(hover: hover)').matches;
  var colorize = function () {
    if (!touch || !('IntersectionObserver' in window)) return;
    var cio = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('color', e.isIntersecting); }); }, { rootMargin: '-35% 0px -35% 0px' });
    document.querySelectorAll('.ig-grid a').forEach(function (a) { cio.observe(a); });
  };
  colorize();

  // Instagram: živý feed z Behold (ak zlyhá, ostanú statické obrázky)
  var grid = document.querySelector('.ig-grid');
  if (grid && window.fetch) {
    fetch('https://feeds.behold.so/uoag7CROTXPtqR7PiiMf').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      var posts = (d.posts || []).slice(0, 6); if (posts.length < 3) return;
      grid.innerHTML = '';
      posts.forEach(function (p) {
        var s = p.sizes || {}, src = (s.medium && s.medium.mediaUrl) || (s.small && s.small.mediaUrl) || p.thumbnailUrl || p.mediaUrl;
        if (!src) return;
        var a = document.createElement('a'); a.href = p.permalink; a.target = '_blank'; a.rel = 'noopener';
        var img = document.createElement('img'); img.loading = 'lazy'; img.src = src;
        img.alt = (p.prunedCaption || 'Instagram post by @jan_szilagyi').split('\n')[0].slice(0, 120);
        a.appendChild(img); grid.appendChild(a);
      });
      colorize();
    }).catch(function () {});
  }
})();
