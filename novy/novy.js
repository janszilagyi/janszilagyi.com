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
      s.style.transitionDelay = (0.75 + li * 0.24 + i * 0.025) + 's'; // 5. 12. (Ján): najprv fotka, potom sa za ňou poskladá meno
      el.appendChild(s);
    });
  });
  document.querySelectorAll('.hero-roles i').forEach(function (el, i) { el.style.transitionDelay = (0.85 + i * 0.06) + 's'; });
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

  function reveal() {
    body.classList.remove('loading'); body.classList.add('revealed');
    // 5. 12. 2026 (Ján): po úvodnej animácii zrušiť oneskorenia, aby efekt pri kurzore na tituloch bol plynulý ako v Results
    setTimeout(function () {
      document.querySelectorAll('.hero-roles i').forEach(function (el) { el.style.transitionDelay = '0s'; });
      document.querySelectorAll('.hero-roles').forEach(function (el) { el.classList.add('ready'); });
      document.body.classList.add('settled');
    }, 2600);
  }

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
      setTimeout(function () {
        // 5. 12. 2026 (Ján – plynulosť): fotku najprv dekódovať, preloader odstrániť až po skončení všetkých animácií
        var go = function () { pl.classList.add('done'); setTimeout(reveal, 250); setTimeout(function () { pl.remove(); }, 3600); };
        var im = document.getElementById('hero-img');
        if (im && im.decode) { im.decode().then(go, go); } else { go(); }
      }, 180);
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

  // Efekt fotky v úvode: bez náklonu (Ján, 5. 12. 2026) – pri kurzore jemné zväčšenie + silnejší lem (CSS)
  var ph = document.querySelector('.hero-portrait'), pimg0 = ph && ph.querySelector('img');
  if (pimg0 && !reduce && window.matchMedia('(hover: hover)').matches) {
    pimg0.classList.add('base'); body.classList.add('fx3');
    pimg0.addEventListener('mouseenter', function () { body.classList.add('hov'); });
    pimg0.addEventListener('mouseleave', function () { body.classList.remove('hov'); pimg0.style.transform = ''; });
  }

  // Kurzor: tyrkysová bodka, nad odkazom a fotkou sa zmení na monogram JS (ako vľavo hore)
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    document.documentElement.classList.add('cur-on');
    var cur = document.createElement('div'); cur.className = 'cur cur3'; cur.innerHTML = '<span>JS</span>'; document.body.appendChild(cur);
    var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest && e.target.closest('a, button, .hero-portrait img');
      cur.classList.toggle('big', !!t);
    });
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
