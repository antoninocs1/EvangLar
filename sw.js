// Service worker do EvangLar: deixa o app disponível offline e permite instalar como app.
// Ao publicar uma nova versão, aumente CACHE_VERSION (e os ?v= do index.html).
const CACHE_VERSION = "evanglar-v1.033";

const APP_FILES = [
    "./",
    "index.html",
    "manifest.webmanifest",
    "hub/hub.css",
    "hub/icons.js",
    "hub/hub.js",
    "hub/config.js",
    "hub/leitura.js",
    "hub/mensagens.js",
    "hub/busca.js",
    "hub/acoes.js",
    "hub/meu.js",
    "hub/progresso.js",
    "assets/combobox.js",
    "assets/combobox.css",
    "dados/evangelho.js",
    "dados/evangile.js",          // o original em francês: a página só o pede ao escolher FR · Original; aqui fica guardado para o modo offline
    "dados/gospel.js",            // a tradução inglesa (EN · English), também guardada para o modo offline
    "dados/vangelo.js",           // a tradução italiana (IT · Italiano), também guardada para o modo offline
    "dados/mensagens.js",
    "assets/evanglar.svg",
    "assets/mathacs.svg",
    "assets/ssena.svg",
    "assets/dino.svg",
    "assets/logo-pcf.png",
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

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

// Rede primeiro (sempre a versão mais nova quando online); sem conexão, usa o cache.
self.addEventListener("fetch", (event) => {
    const { request } = event;
    if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
    event.respondWith(
        caches.open(CACHE_VERSION).then(async (cache) => {
            try {
                const response = await fetch(request);
                if (response.ok) cache.put(request, response.clone());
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
