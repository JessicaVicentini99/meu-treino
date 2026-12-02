// Guarda o app no celular para abrir mesmo sem internet.
// Sempre tenta a versão nova primeiro; sem internet, usa a cópia guardada.
const CACHE = 'meu-treino-v6';
const ARQUIVOS = ['./', 'index.html', 'styles.css', 'icones.js', 'treinos.js', 'app.js', 'manifest.json', 'icon-192.png', 'icon-512.png',
  ...['imagens/panturrilha-burrinho.jpg', 'imagens/mobilidade-inferior-quadril-tornozelo.jpg']];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== CAPAS).map(k => caches.delete(k)))));
  self.clients.claim();
});

// capas dos vídeos (YouTube): guarda na primeira vez que aparecem, para funcionar sem internet
const CAPAS = 'capas-videos';

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.hostname === 'i.ytimg.com') {
    e.respondWith(caches.open(CAPAS).then(c => c.match(e.request).then(r => r || fetch(e.request).then(resp => {
      c.put(e.request, resp.clone());
      return resp;
    }))));
    return;
  }
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(r => {
        const copia = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, copia));
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
