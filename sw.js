// Guarda o jogo no aparelho: abre rápido, gasta menos internet e funciona sem rede contra os bots
const NOME = 'masmorrada-1', BASE = new URL('./', self.location).href;
const FORA = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com', 'https://www.gstatic.com'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NOME).then(async c => {
  await c.add(new Request('./', { cache: 'reload' }));
  // já guarda também o código da página, para abrir sem rede logo depois da primeira visita
  const pag = await (await c.match('./')).text(), L = [...pag.matchAll(/(?:src|href)="([^":]+\.(?:js|css)\?v=\d+)"/g)].map(x => x[1]);
  await Promise.all(L.map(u => c.add(u).catch(() => {})));
})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(n => n.startsWith('masmorrada-') && n !== NOME).map(n => caches.delete(n)))).then(() => self.clients.claim())));

// guarda e apaga a versão antiga do mesmo arquivo (?v=)
async function guardar(q, r) {
  if (r.status !== 200 && r.type !== 'opaque') return;
  const c = await caches.open(NOME), copia = r.clone(), u = new URL(q.url);
  if (u.searchParams.has('v')) for (const k of await c.keys(q, { ignoreSearch: true })) if (k.url !== q.url) await c.delete(k);
  await c.put(q, copia);
}
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || q.headers.has('range')) return;
  const meu = q.url.startsWith(BASE); if (!meu && !FORA.includes(u.origin)) return;
  const rede = () => fetch(q).then(r => { const g = r.clone(); e.waitUntil(guardar(q, g).catch(() => {})); return r; });
  // página: sempre a mais nova; sem rede, a guardada
  if (q.mode === 'navigate') {
    const limpa = new Request(u.origin + u.pathname);
    e.respondWith(fetch(q).then(r => { const g = r.clone(); e.waitUntil(guardar(limpa, g).catch(() => {})); return r; }).catch(async () => (await caches.match(limpa)) || (await caches.match(BASE)) || Response.error()));
    return;
  }
  const codigo = meu && /\.(js|css|webmanifest)$/.test(u.pathname);
  e.respondWith(caches.open(NOME).then(c => c.match(q)).then(g => {
    if (!g) return rede();
    if (codigo) e.waitUntil(rede().catch(() => {})); // confere em segundo plano
    return g;
  }));
});
