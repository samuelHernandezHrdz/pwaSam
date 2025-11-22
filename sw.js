//asignar un nombre y versión al cache
const CACHE_NAME = 'v1_pwa_app_cache',
  urlsToCache = [
    './',
    'index.html',
    'css/style.css',
    'js/script.js',
    'img/mainlogo.png',
    'img/favicon.png',
    'css/tictactoe.css',
    'js/tictactoe.js'
  ]

//durante la fase de instalación, generalmente se almacena en caché los activos estáticos
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(urlsToCache)
          .then(() => self.skipWaiting())
      })
      .catch(err => console.log('Falló registro de cache', err))
  )
})

//una vez que se instala el SW, se activa y busca los recursos para hacer que funcione sin conexión
self.addEventListener('activate', e => {
  const cacheWhitelist = [CACHE_NAME]

  e.waitUntil(
    caches.keys()
      .then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            //Eliminamos lo que ya no se necesita en cache
            if (cacheWhitelist.indexOf(cacheName) === -1) {
              return caches.delete(cacheName)
            }
          })
        )
      })
      // Le indica al SW activar el cache actual
      .then(() => self.clients.claim())
  )
})

  self.addEventListener('fetch', event => {

    const offLineResp = new Response(` 
  <!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Modo sin conexión — Tic Tac Toe</title>
  <link rel="stylesheet" href="css/tictactoe.css">
</head>
<body>
  <div class="container">
    <header>
      <h1>Sin Conexión</h1>
      <h2>Juega mientras la conexión vuelve</h2>
      <div class="controls">
        <label>
          <input type="radio" name="mode" value="pvc" checked> vs CPU
        </label>
        <label>
          <input type="radio" name="mode" value="pvp"> 2 jugadores
        </label>
        <button id="btnRestart">Reiniciar</button>
      </div>
      <div id="status" class="status">Turno: X</div>
    </header>

    <main>
      <div id="board" class="board" role="grid" aria-label="Tablero Tic Tac Toe">
        <!-- casillas creadas por JS -->
      </div>

      <div class="bottom">
        <div id="score" class="score">X: 0 — O: 0</div>
        <button id="btnBackOnline" class="hidden">Volver al sitio</button>
      </div>
    </main>
  </div>

  <script src="js/tictactoe.js"></script>
  </body>
  </html>  
    `, {
    headers: {
        'Content-Type': 'text/html'
    }
});

    const resp = fetch(event.request)
                 .catch(() => offLineResp);

    event.respondWith(resp);
});