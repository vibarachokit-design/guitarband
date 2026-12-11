// Digital Band · funciona sin conexión después de la primera visita
// Creado por Vibarachokit (Ibar Araya) · Estudio Creativo Vibarachokit
const CACHE = 'digital-band-v3';
const CORE = ['./', 'index.html', 'manifest.json', 'assets/logo.webp', 'assets/icon-192.png', 'assets/icon-512.png',
  'assets/vb-badge.webp', 'assets/favicon.png',
  ...['cargar','pista','tocar','pausa','inicio','loop','velocidad','seguir','diagonal','completa','distorsion','limpio','silencio','volumen','mp3','reel'].map(n => `assets/ic/${n}.webp`)];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Librerías con versión fija (three, alphaTab, fuentes): primero la caché
  if (url.origin !== location.origin){
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque'){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    })));
    return;
  }
  // Archivos propios: primero la red (para recibir siempre la última versión)
  e.respondWith(fetch(req).then(res => {
    if (res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
});
