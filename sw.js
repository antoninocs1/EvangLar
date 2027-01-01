// Service worker do EvangLar: deixa o app disponível offline e permite instalar como app.
// Ao publicar uma nova versão, aumente CACHE_VERSION (e os ?v= do index.html).
const CACHE_VERSION = "evanglar-v1.051";

// Francês, inglês, italiano e espanhol (uns 800 KB cada) não são baixados na instalação: ficam guardados para o modo offline
// na primeira vez que a pessoa escolhe o idioma, num cache próprio que continua de uma versão para a outra.
const CACHE_IDIOMAS = "evanglar-idiomas";
const ehIdioma = (url) => /\/dados\/(evangile|gospel|vangelo|evangelio)\.js$/.test(new URL(url).pathname);
// Endereço sem ?v=..., para não guardar o mesmo arquivo duas vezes.
const semBusca = (url) => { const u = new URL(url); u.search = ""; return u.href; };

const APP_FILES = [
    "./",
    "index.html",
    "manifest.webmanifest",
    "hub/hub.css",
    "hub/icons.js",
    "hub/util.js",
    "hub/hub.js",
    "hub/config.js",
    "hub/leitura.js",
    "hub/mensagens.js",
    "hub/frases.js",
    "hub/busca.js",
    "hub/acoes.js",
    "hub/oracoes.js",
    "hub/roteiro.js",
    "hub/meu.js",
    "hub/progresso.js",
    "assets/combobox.js",
    "assets/combobox.css",
    "dados/evangelho.js",
    "dados/mensagens.js",
    "dados/frases.js",
    "dados/perguntas.js",
    "dados/roteiro.js",
    "dados/oracoes.js",
    "dados/apoio.js",
    "assets/evanglar.svg",
    "assets/mathacs.svg",
    "assets/ssena.svg",
    "assets/dino.svg",
    "assets/logo-pcf.png",
    "assets/kardec-fontes.webp",
    "assets/jesus-fontes.webp",
    "assets/icons/icon-192.png",
    "assets/icons/icon-512.png",
    "assets/icons/icon-maskable-512.png",
    "assets/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_VERSION)
            .then((cache) => cache.addAll(APP_FILES))
            .then(() => self.skipWaiting())
    );
});

// Apaga só as versões antigas do EvangLar: os outros apps do mesmo endereço dividem este armazenamento.
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k.startsWith("evanglar-") && k !== CACHE_VERSION && k !== CACHE_IDIOMAS).map(async (k) => {
                await guardaIdiomas(k);
                await caches.delete(k);
            })))
            .then(() => self.clients.claim())
    );
});

// Até a versão 1.039 os idiomas ficavam no cache da versão; os que a pessoa usou têm ?v= no endereço.
async function guardaIdiomas(nome) {
    const antigo = await caches.open(nome);
    const usados = (await antigo.keys()).filter((r) => ehIdioma(r.url) && new URL(r.url).search);
    if (!usados.length) return;
    const idiomas = await caches.open(CACHE_IDIOMAS);
    for (const r of usados) await idiomas.put(semBusca(r.url), await antigo.match(r));
}

// Rede primeiro (sempre a versão mais nova quando online); sem conexão, usa o cache.
self.addEventListener("fetch", (event) => {
    const { request } = event;
    if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
    event.respondWith(
        caches.open(ehIdioma(request.url) ? CACHE_IDIOMAS : CACHE_VERSION).then(async (cache) => {
            try {
                const response = await fetch(request);
                if (response.ok) cache.put(semBusca(request.url), response.clone());
                return response;
            } catch {
                const cached = await cache.match(request, { ignoreSearch: true });
                if (cached) return cached;
                if (request.mode === "navigate") return cache.match("index.html");
                throw new Error("offline");
            }
        })
    );
});
