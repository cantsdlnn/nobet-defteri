// Uygulama kabuğu: önce ağ (2,5 sn), olmazsa cihazdaki kopya. İçerik ve medyayı uygulama kendisi saklar.
const AD = 'nobet-kabuk-9064c1d4b2', KABUK = ["./", "app.js", "app.css", "manifest.webmanifest", "simge-180.png", "simge-192.png", "simge-512.png", "atkinson-hyperlegible-next-latin-ext-wght-normal-2N3YVG5Z.woff2", "atkinson-hyperlegible-next-latin-wght-normal-VX3WN42K.woff2", "besley-latin-ext-wght-normal-CIONYHKS.woff2", "besley-latin-wght-normal-T343TF4O.woff2", "caveat-latin-ext-wght-normal-5S7R5SZN.woff2", "caveat-latin-wght-normal-IUBKKMHQ.woff2"];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(AD).then(c => c.addAll(KABUK.map(u => new Request(u, { cache: 'no-cache' }))))); });
addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('nobet-kabuk-') && k !== AD) await caches.delete(k); await clients.claim(); })()));
async function acik(q) { // yedek medya yolu: istenen bayt aralığını verir
  const r = await (await caches.open('nobet-acik')).match(q.url); if (!r) return new Response(null, { status: 404 }); const b = await r.blob(), tur = r.headers.get('content-type'), m = /bytes=(\d*)-(\d*)/.exec(q.headers.get('range') || '');
  if (!m) return new Response(b, { headers: { 'content-type': tur, 'accept-ranges': 'bytes', 'content-length': b.size } }); const a = m[1] ? +m[1] : Math.max(0, b.size - m[2]), s = m[1] && m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1;
  return new Response(b.slice(a, s + 1, tur), { status: 206, headers: { 'content-type': tur, 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${s}/${b.size}`, 'content-length': s - a + 1 } });
}
addEventListener('fetch', e => {
  const u = new URL(e.request.url), kok = new URL('./', location).pathname; if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(kok)) return;
  const ad = u.pathname.slice(kok.length); if (ad.startsWith('acik/')) return e.respondWith(acik(e.request)); if (['icerik.bin', 'surum.json', 'kilit.json'].includes(ad)) return;
  e.respondWith((async () => { const c = await caches.open(AD), y = await c.match(ad === '' || e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    const ag = fetch(e.request).then(r => { if (r.ok) c.put(ad === '' ? './' : e.request, r.clone()); return r; }); if (!y) return ag; return Promise.race([ag.catch(() => y), new Promise(r => setTimeout(() => r(y), 2500))]); })());
});
