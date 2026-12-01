/* Service worker do MAREA.
 *
 * Três regras, nessa ordem de importância:
 *
 * 1. Dado de saúde nunca sai do cache. Toda chamada a /api/ vai à rede.
 *    Um registro de medicação velho servido do cache faria a pessoa
 *    achar que tomou o remédio quando não tomou.
 * 2. Nada que não seja GET passa por aqui. POST de registro vai direto
 *    à rede; o navegador não guarda e o app mostra o erro se falhar.
 * 3. O HTML vem da rede primeiro. O deploy é automático a cada push,
 *    então servir o index.html do cache deixaria a pessoa numa versão
 *    antiga sem jeito de perceber. O cache do HTML só entra quando a
 *    rede falha — aí é a casca offline.
 */

const VERSAO = 'marea-v1';

const CASCA = [
  '/',
  '/index.html',
  '/manifest.json',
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

  // regra 2: só GET
  if (pedido.method !== 'GET') return;

  const url = new URL(pedido.url);

  // fontes e qualquer outro domínio: deixa o navegador cuidar
  if (url.origin !== self.location.origin) return;

  // regra 1: dado sempre da rede
  if (url.pathname.startsWith('/api/')) return;

  // regra 3: HTML da rede, cache só como rede de segurança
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
