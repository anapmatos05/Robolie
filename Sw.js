// =====================================================================
// sw.js – Service worker do RoboLine.
// Guarda os ficheiros do jogo em cache, para a app abrir mesmo sem
// internet. Estratégia "rede primeiro": tenta sempre ir buscar a versão
// mais recente e só usa a cache se não houver rede. Assim, quando
// fizeres git push, o jogo atualiza sozinho.
// =====================================================================

const CACHE = 'roboline-v1';

// Ficheiros a guardar logo na instalação
const FICHEIROS = [
  './',
  './index.html',
  './manifest.json',
  './phaser.min.js',
  './src/main.js',
  './src/niveis.js',
  './src/classes/Robot.js',
  './src/classes/Caixa.js',
  './src/classes/Garra.js',
  './src/classes/Oleo.js',
  './src/classes/Sensor.js',
  './src/classes/Sons.js',
  './src/classes/ControlosToque.js',
  './src/scenes/MenuScene.js',
  './src/scenes/InstructionsScene.js',
  './src/scenes/GameScene.js',
  './src/scenes/GameOverScene.js',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

// Instalação: guarda cada ficheiro (se algum faltar, os outros guardam-se na mesma)
self.addEventListener('install', evento => {
  evento.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.allSettled(FICHEIROS.map(f => cache.add(f))))
      .then(() => self.skipWaiting()) // ativa logo a nova versão
  );
});

// Ativação: apaga caches antigas e passa a controlar a página já
self.addEventListener('activate', evento => {
  evento.waitUntil(
    caches.keys()
      .then(nomes => Promise.all(nomes.filter(n => n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Pedidos: rede primeiro; se falhar (sem internet), usa a cache
self.addEventListener('fetch', evento => {
  if (evento.request.method !== 'GET') return;

  evento.respondWith(
    fetch(evento.request)
      .then(resposta => {
        const copia = resposta.clone(); // a resposta só se pode ler uma vez
        caches.open(CACHE).then(cache => cache.put(evento.request, copia));
        return resposta;
      })
      .catch(() => caches.match(evento.request))
  );
});