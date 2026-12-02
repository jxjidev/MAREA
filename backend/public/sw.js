const VERSAO = 'marea-v5';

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

self.addEventListener('push', (evento) => {
  let dados = {};

  try {
    dados = evento.data ? evento.data.json() : {};
  } catch (erro) {
    dados = {};
  }

  evento.waitUntil(
    self.registration.showNotification(dados.titulo || 'MAREA', {
      body: dados.corpo || '',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: dados.medicamentoId || 'marea',
      renotify: false,
    })
  );
});

self.addEventListener('notificationclick', (evento) => {
  evento.notification.close();

  evento.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((janelas) => {
        for (const janela of janelas) {
          if (janela.url.startsWith(self.location.origin)) {
            return janela.focus();
          }
        }

        return self.clients.openWindow('/');
      })
  );
});
