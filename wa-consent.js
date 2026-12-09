/* WhatsApp – výslovný súhlas pred prenosom (čl. 49 ods. 1 písm. a) GDPR). Ján 9. 12. 2026.
   Odkazy v HTML vedú na e-mail (data-wa = predvyplnený text); WhatsApp sa otvorí až po zaznamenanom súhlase. */
(function () {
  var NUM = '971586023655', VERSION = 'wa-2026-12-09', LOG = 'https://wa-consent.studio-7a9.workers.dev/';
  var sk = (document.documentElement.lang || '').toLowerCase().indexOf('sk') === 0;
  var T = sk ? {
    h: 'Skôr než otvoríš WhatsApp',
    p: 'Náš účet WhatsApp Business je spravovaný zo SAE, preto sa tvoje správy prenášajú spoločnosti WhatsApp LLC v USA. Pre tento prenos neexistuje rozhodnutie o primeranosti ani iné primerané záruky. Riziká: prístup amerických úradov a obmedzenejšie vymáhanie tvojich práv. Súhlas môžeš kedykoľvek odvolať a písať nám e-mailom.',
    c: 'Súhlasím s prenosom mojich údajov cez WhatsApp do USA a poznám riziká.',
    more: 'Zásady ochrany osobných údajov',
    wa: 'Pokračovať na WhatsApp',
    mail: 'Napísať e-mailom',
    x: 'Zavrieť',
    line: '(Súhlasím s prenosom cez WhatsApp do USA podľa Zásad ochrany osobných údajov. ID súhlasu: ',
    err: 'Súhlas sa nepodarilo zaznamenať, preto WhatsApp neotvárame. Skús to znova alebo nám napíš e-mailom.',
    subj: 'Správa z webu',
    priv: '/privacy/#sk'
  } : {
    h: 'Before you open WhatsApp',
    p: 'Our WhatsApp Business account is operated from the UAE, so your messages are transferred to WhatsApp LLC in the USA. This transfer is not covered by an adequacy decision or other appropriate safeguards. Risks: access by US authorities and more limited enforcement of your rights. You can withdraw your consent at any time and e-mail us instead.',
    c: 'I consent to my data being transferred to the USA via WhatsApp and I understand the risks.',
    more: 'Privacy policy',
    wa: 'Continue to WhatsApp',
    mail: 'Send an e-mail',
    x: 'Close',
    line: '(I consent to the transfer via WhatsApp to the USA under the Privacy policy. Consent ID: ',
    err: 'We could not record your consent, so WhatsApp was not opened. Please try again or e-mail us.',
    subj: 'Message from the website',
    priv: '/privacy/'
  };

  var css = '#wac{position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.72);padding:20px;font-family:Inter,system-ui,sans-serif}' +
    '#wac.on{display:flex}#wac .bx{background:#0B0B0C;color:#fff;border:1px solid #2a2a2e;border-radius:14px;max-width:460px;width:100%;padding:24px;max-height:90vh;overflow:auto}' +
    '#wac h3{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:24px;letter-spacing:.02em;text-transform:uppercase;margin:0 0 12px}' +
    '#wac p{font-size:14px;line-height:1.55;color:#c9cdd1;margin:0 0 14px}#wac a.pv{color:#00E5CC}' +
    '#wac label{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.45;margin:0 0 18px;cursor:pointer}' +
    '#wac input{width:20px;height:20px;flex:0 0 20px;margin:1px 0 0;accent-color:#00E5CC}' +
    '#wac .bt{display:grid;gap:10px}#wac .bt a,#wac .bt button{display:block;text-align:center;border-radius:10px;padding:13px 14px;font:600 15px Inter,system-ui,sans-serif;text-decoration:none;cursor:pointer;border:0}' +
    '#wac .go{background:#00E5CC;color:#04201D}#wac .go[aria-disabled=true]{opacity:.35;pointer-events:none}' +
    '#wac .er{color:#ff8a80;font-size:13px;margin:0 0 12px;display:none}#wac .er.on{display:block}' +
    '#wac .ml{background:transparent;color:#fff;border:1px solid #3a3a40!important}#wac .cl{background:transparent;color:#8A8F94;font-weight:500}';

  var box, chk, go, ml, er, waText = '', busy = false, attempt = 0;
  function build() {
    var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    box = document.createElement('div'); box.id = 'wac';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'wac-h');
    box.innerHTML = '<div class="bx"><h3 id="wac-h"></h3><p class="tx"></p><p><a class="pv" target="_blank" rel="noopener"></a></p>' +
      '<label><input type="checkbox" id="wac-c"><span class="cx"></span></label><p class="er" role="alert"></p>' +
      '<div class="bt"><button type="button" class="go" aria-disabled="true"></button><a class="ml ml2"></a><button type="button" class="cl"></button></div></div>';
    document.body.appendChild(box);
    box.querySelector('h3').textContent = T.h;
    box.querySelector('.tx').textContent = T.p;
    var pv = box.querySelector('.pv'); pv.textContent = T.more; pv.href = T.priv;
    box.querySelector('.cx').textContent = T.c;
    chk = box.querySelector('#wac-c'); go = box.querySelector('.go'); ml = box.querySelector('.ml2'); er = box.querySelector('.er'); er.textContent = T.err;
    go.textContent = T.wa; ml.textContent = T.mail; box.querySelector('.cl').textContent = T.x;
    chk.addEventListener('change', function () { if (busy) { attempt++; busy = false; } go.setAttribute('aria-disabled', chk.checked ? 'false' : 'true'); });
    ml.addEventListener('click', function () { close(); });
    go.addEventListener('click', function () {
      if (!chk.checked || busy) return;
      busy = true; er.classList.remove('on'); var my = ++attempt;
      var id = (self.crypto && crypto.randomUUID) ? crypto.randomUUID() : '';
      fetch(LOG, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: id, version: VERSION, lang: sk ? 'sk' : 'en', page: location.pathname.slice(0, 120) }) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function () {
          if (my !== attempt || !chk.checked || !box.classList.contains('on')) return;
          var t = (waText ? waText + ' ' : '') + T.line + id + ')';
          close();
          location.href = 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(t);
        })
        .catch(function () { if (my !== attempt) return; busy = false; er.classList.add('on'); });
    });
    box.querySelector('.cl').addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
  function close() { attempt++; busy = false; box.classList.remove('on'); }
  function open(a) {
    if (!box) build();
    waText = decodeURIComponent(a.getAttribute('data-wa') || '');
    ml.href = a.getAttribute('href');
    chk.checked = false; go.setAttribute('aria-disabled', 'true'); er.classList.remove('on');
    box.classList.add('on'); chk.focus();
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-wa]');
    if (!a || (box && box.contains(a))) return;
    e.preventDefault(); open(a);
  }, true);
})();
