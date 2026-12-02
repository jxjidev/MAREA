const VERSAO = 'marea-v4';

const CASCA = [
  '/',
  '/index.html',
  '/manifest.json',
  '/fonts/inter.woff2',
  '/app/calculos.js',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(VERSAO)
      .then((cache) => cache.addAll(CASCA))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(
        nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;

  if (pedido.method !== 'GET') return;

  const url = new URL(pedido.url);

  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith('/api/')) return;

  if (pedido.mode === 'navigate') {
    evento.respondWith(redePrimeiro(pedido));
    return;
  }

  evento.respondWith(cachePrimeiro(pedido));
});

async function redePrimeiro(pedido) {
  try {
    const resposta = await fetch(pedido);
    if (resposta.ok) {
      const cache = await caches.open(VERSAO);
      cache.put(pedido, resposta.clone());
    }
    return resposta;
  } catch (erro) {
    const guardado = await caches.match(pedido);
    if (guardado) return guardado;

    const casca = await caches.match('/index.html');
    if (casca) return casca;

    throw erro;
  }
}

async function cachePrimeiro(pedido) {
  const guardado = await caches.match(pedido);
  if (guardado) return guardado;

  const resposta = await fetch(pedido);
  if (resposta.ok) {
    const cache = await caches.open(VERSAO);
    cache.put(pedido, resposta.clone());
  }
  return resposta;
}
