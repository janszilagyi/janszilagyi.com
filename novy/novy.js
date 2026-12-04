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
    }).catch(function () {});
  }
})();
