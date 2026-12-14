// TM – Terrenos Melnick: service worker. Rede primeiro (sempre a versão mais nova); cache só como reserva offline.
const V = 'tm-v164';
const SHELL = ['./', 'index.html', 'css/styles.css', 'css/leaflet.css', 'js/app.js', 'js/geo.js', 'js/polyclip.js', 'js/geoedit.js', 'js/urbano.js', 'js/itbi.js', 'js/itbi_build.js', 'js/itbi_up.js', 'js/itbi_store.js', 'js/erros.js', 'js/preco_up.js', 'js/mercado.js', 'js/poa_auto.js', 'js/clipper.js', 'js/vagas.js', 'js/loteamento.js', 'js/landbank.js', 'js/projeto.js', 'js/negocio_forms.js', 'js/negocio.js', 'img/logo-form.png', 'js/three.min.js', 'js/xlsx.js', 'js/wayback.js', 'js/config.js', 'js/pwa.js', 'icons/icon-192.png', 'assets/logo-branca.svg', 'assets/sol.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // Supabase, Google Maps, mapas: nunca passam pelo cache
  e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; })
    .catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
