// Guarda o app no celular para abrir mesmo sem internet.
// Sempre tenta a versão nova primeiro; sem internet, usa a cópia guardada.
const CACHE = 'meu-treino-v5';
const ARQUIVOS = ['./', 'index.html', 'styles.css', 'icones.js', 'treinos.js', 'app.js', 'manifest.json', 'icon-192.png', 'icon-512.png',
  ...['imagens/abdominal-tradicional.jpg', 'imagens/afundo.jpg', 'imagens/agachamento-no-smith.jpg', 'imagens/cadeira-abdutora-inclinada.jpg', 'imagens/cadeira-abdutora.jpg', 'imagens/cadeira-extensora.jpg', 'imagens/cadeira-flexora.jpg', 'imagens/crucifixo-invertido-maquina.jpg', 'imagens/desenvolvimento-halter.jpg', 'imagens/elevacao-frontal-neutra.jpg', 'imagens/elevacao-lateral-no-cabo.jpg', 'imagens/elevacao-lateral.jpg', 'imagens/elevacao-pelvica.jpg', 'imagens/flexao-de-quadril.jpg', 'imagens/leg-press-45.jpg', 'imagens/mesa-flexora.jpg', 'imagens/mobilidade-inferior-quadril-tornozelo.jpg', 'imagens/panturrilha-burrinho.jpg', 'imagens/prancha.jpg', 'imagens/puxada-pronada.jpg', 'imagens/puxada-supinada.jpg', 'imagens/remada-alta.jpg', 'imagens/remada-neutra-polia-baixa.jpg', 'imagens/remada-pronada-maquina.jpg', 'imagens/rosca-direta-halter.jpg', 'imagens/rosca-martelo.jpg', 'imagens/stiff.jpg', 'imagens/sumo-com-halter.jpg', 'imagens/triceps-frances.jpg', 'imagens/triceps-pulley-barra-w.jpg', 'imagens/triceps-testa-no-cabo.jpg']];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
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
