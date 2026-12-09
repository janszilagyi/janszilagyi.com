// Cloudflare Worker „wa-consent“ – záznam súhlasu s prenosom cez WhatsApp pred presmerovaním (Ján 9. 12. 2026).
// Ukladá len: čas, identifikátor potvrdenia, verziu zobrazeného znenia, jazyk a stránku. Žiadna IP adresa ani text správy.
// Väzba: KV namespace WA_CONSENT. Záznamy sa mažú automaticky po 3 rokoch (expirationTtl).
const ORIGINS = ['https://janszilagyi.com', 'https://www.janszilagyi.com'];
const TTL = 60 * 60 * 24 * 365 * 3;

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'POST' || !ORIGINS.includes(origin)) return new Response('Forbidden', { status: 403, headers: cors });
    let b;
    try { b = await req.json(); } catch (e) { return new Response('Bad request', { status: 400, headers: cors }); }
    const id = String(b.id || '');
    const version = String(b.version || '');
    const lang = String(b.lang || '');
    const page = String(b.page || '');
    if (!/^[a-f0-9-]{36}$/.test(id) || !/^[a-z0-9.-]{1,20}$/.test(version) || !/^(sk|en)$/.test(lang) || page.length > 120 || !page.startsWith('/')) {
      return new Response('Bad request', { status: 400, headers: cors });
    }
    const ts = new Date().toISOString();
    await env.WA_CONSENT.put('c:' + ts + ':' + id, JSON.stringify({ ts, id, version, lang, page }), { expirationTtl: TTL });
    return new Response(JSON.stringify({ ok: true, ts }), { status: 200, headers: { ...cors, 'Content-Type': 'application/json' } });
  }
};
