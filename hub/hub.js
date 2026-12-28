// EvangLar — menu lateral, páginas, tema claro/escuro e PWA (modelo MathAcs).
(() => {
    const icons = window.EVLAR_ICONS || {};
    const $ = (id) => document.getElementById(id);
    const root = document.documentElement;
    const app = document.querySelector(".app");
    const backdrop = $("backdrop");
    const menuToggle = $("menu-toggle");
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const mobileQuery = window.matchMedia("(max-width: 860px)");

    const APP_VERSION = "1.045";
    $("app-version").textContent = `EvangLar · versão ${APP_VERSION}`;

    const storage = {
        get(k) { try { return localStorage.getItem(k); } catch { return null; } },
        set(k, v) { try { localStorage.setItem(k, v); } catch { /* indisponível */ } },
    };

    // ---------- ícones ----------
    document.querySelectorAll("[data-icon]").forEach((el) => { el.innerHTML = icons[el.dataset.icon] || ""; });
    document.querySelectorAll("[data-logo]").forEach((el) => { el.innerHTML = window.EVLAR_LOGO || ""; });

    // ---------- páginas ----------
    // Endereços #como-fazer, #apoio, #roteiro, #meu e #sobre abrem as páginas (#apoio-jesus-contigo abre a mensagem de apoio); qualquer outro fica na leitura
    // (inclusive #cap12-5.2, que abre uma leitura específica — tratado em leitura.js).
    const PAGES = {
        leitura: { el: $("page-leitura"), title: "Leitura do Evangelho" },
        "como-fazer": { el: $("page-como-fazer"), title: "Como fazer o Evangelho no Lar" },
        apoio: { el: $("page-apoio"), title: "Mensagens de Apoio" },
        roteiro: { el: $("page-roteiro"), title: "Roteiro do Evangelho no Lar" },
        meu: { el: $("page-meu"), title: "Meu Evangelho no Lar" },
        config: { el: $("page-config"), title: "Configurações" },
        sobre: { el: $("page-sobre"), title: "Sobre" },
    };

    const marcaMenu = (key) => {
        document.querySelectorAll(".menu-link, .barra-link").forEach((a) => {
            const on = a.dataset.page === key;
            a.classList.toggle("active", on);
            if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
        });
    };

    const abrePagina = (name) => {
        Object.entries(PAGES).forEach(([k, p]) => (p.el.hidden = k !== name));
        $("topbar-title").textContent = PAGES[name].title;
        document.title = name === "leitura" ? "Evangelho no Lar" : `${PAGES[name].title} · EvangLar`;
        marcaMenu(name);
        // botão da casinha no topo: só fora da tela principal
        $("btn-inicio").hidden = name === "leitura";
    };

    const route = () => {
        const id = decodeURIComponent(location.hash.slice(1));
        const apoio = id.startsWith("apoio-") ? $(id) : null;
        const name = apoio ? apoio.closest(".page").id.replace("page-", "") : PAGES[id] && id !== "leitura" ? id : "leitura";
        const mudou = PAGES[name].el.hidden;
        abrePagina(name);
        if (mudou) window.scrollTo(0, 0);
        if (apoio) { apoio.open = true; setTimeout(() => apoio.scrollIntoView({ block: "start" }), 80); }
        closeMobileMenu();
    };

    document.querySelectorAll("[data-home]").forEach((a) => a.addEventListener("click", (e) => {
        e.preventDefault();
        history.pushState(null, "", location.pathname + location.search);
        route();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }));

    // "Mensagens": vai para a leitura e rola até os quadros de mensagens.
    document.querySelectorAll("[data-ir]").forEach((a) => a.addEventListener("click", (e) => {
        e.preventDefault();
        if (PAGES.leitura.el.hidden) {
            history.pushState(null, "", location.pathname + location.search);
            abrePagina("leitura");
        }
        closeMobileMenu();
        $(a.dataset.ir)?.scrollIntoView({ behavior: "smooth", block: "start" });
        marcaMenu(a.dataset.page);
    }));

    // ---------- menu lateral ----------
    const setCollapsed = (c) => { app.classList.toggle("collapsed", c); storage.set("evlar.menu", c ? "1" : "0"); };
    function openMobileMenu() { app.classList.add("menu-open"); backdrop.hidden = false; menuToggle.setAttribute("aria-expanded", "true"); }
    function closeMobileMenu() { app.classList.remove("menu-open"); backdrop.hidden = true; menuToggle.setAttribute("aria-expanded", "false"); }

    $("sidebar-collapse").addEventListener("click", () => setCollapsed(true));
    menuToggle.addEventListener("click", () => {
        if (mobileQuery.matches) app.classList.contains("menu-open") ? closeMobileMenu() : openMobileMenu();
        else setCollapsed(!app.classList.contains("collapsed"));
    });
    backdrop.addEventListener("click", closeMobileMenu);
    mobileQuery.addEventListener?.("change", closeMobileMenu);

    // ---------- tema claro/escuro ----------
    const applyTheme = (t) => {
        root.setAttribute("data-theme", t);
        themeMeta?.setAttribute("content", t === "dark" ? "#1d1b18" : "#f6f1e7");
        const label = t === "dark" ? "Mudar para tema claro" : "Mudar para tema escuro";
        $("btn-theme").title = label;
        $("btn-theme").setAttribute("aria-label", label);
        document.dispatchEvent(new CustomEvent("evlar:tema"));
    };
    $("btn-theme").addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        storage.set("evlar.tema", next);
        applyTheme(next);
    });
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", (e) => {
        if (!storage.get("evlar.tema")) applyTheme(e.matches ? "dark" : "light");
    });

    // Configurações (hub/config.js): "auto" segue o tema do aparelho.
    window.EVLAR_TEMA = {
        atual: () => storage.get("evlar.tema") || "auto",
        escolhe(t) {
            if (t === "auto") {
                try { localStorage.removeItem("evlar.tema"); } catch { /* indisponível */ }
                applyTheme(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
            } else { storage.set("evlar.tema", t); applyTheme(t); }
        },
    };

    // ---------- efeito lanterna ----------
    const glowBtn = $("btn-glow");
    const getLight = () => {
        let light = $("evlar-luz");
        if (!light) {
            light = document.createElement("div");
            light.id = "evlar-luz";
            light.className = "evlar-luz";
            light.setAttribute("aria-hidden", "true");
            document.body.appendChild(light);
        }
        return light;
    };
    const onGlowMove = (e) => {
        const light = getLight();
        light.style.setProperty("--glow-x", `${e.clientX}px`);
        light.style.setProperty("--glow-y", `${e.clientY}px`);
        light.style.opacity = "1";
    };
    const hideGlow = () => { const l = $("evlar-luz"); if (l) l.style.opacity = "0"; };
    const setGlow = (on) => {
        glowBtn.setAttribute("aria-pressed", String(on));
        glowBtn.title = on ? "Desativar efeito lanterna" : "Ativar efeito lanterna";
        storage.set("evlar.lanterna", on ? "1" : "0");
        if (on) {
            document.addEventListener("mousemove", onGlowMove, { passive: true });
            root.addEventListener("mouseleave", hideGlow);
        } else {
            document.removeEventListener("mousemove", onGlowMove);
            root.removeEventListener("mouseleave", hideGlow);
            $("evlar-luz")?.remove();
        }
    };
    glowBtn.addEventListener("click", () => setGlow(glowBtn.getAttribute("aria-pressed") !== "true"));

    // ---------- limpar o cache e carregar a versão atual ----------
    // Só o que é do EvangLar: PCF, DinoGames, MathAcs, SSena e EvangLar ficam no mesmo endereço e dividem caches e cookies.
    $("btn-refresh-cache").addEventListener("click", async () => {
        if (!confirm("Limpar o cache do EvangLar e recarregar a versão atual?\n(As opções e o ciclo de leituras continuam salvos.)")) return;
        try {
            if (window.caches) await Promise.all((await caches.keys()).filter((k) => k.startsWith("evanglar-")).map((k) => caches.delete(k)));
            if ("serviceWorker" in navigator) {
                const escopo = new URL("./", location.href).href;
                await Promise.all((await navigator.serviceWorker.getRegistrations()).filter((r) => r.scope === escopo).map((r) => r.unregister()));
            }
        } catch (err) {
            console.warn("[EvangLar] Falha ao limpar o cache:", err);
        } finally {
            const url = new URL(location.href);
            url.searchParams.set("refresh", Date.now().toString());
            location.replace(url.toString());
        }
    });
    if (new URLSearchParams(location.search).has("refresh")) {
        const url = new URL(location.href);
        url.searchParams.delete("refresh");
        history.replaceState(history.state, "", url.pathname + url.search + url.hash);
    }

    // ---------- PWA: modo offline e aviso de nova versão ----------
    $("btn-update").addEventListener("click", () => location.reload());
    if ("serviceWorker" in navigator && location.protocol !== "file:") {
        const hadController = !!navigator.serviceWorker.controller;
        navigator.serviceWorker.addEventListener("controllerchange", () => {
            if (hadController) $("update-toast").hidden = false;
        });
        window.addEventListener("load", () => {
            navigator.serviceWorker.register("sw.js").then((reg) => {
                document.addEventListener("visibilitychange", () => {
                    if (!document.hidden) reg.update().catch(() => {});
                });
            }).catch(() => { /* sem modo offline */ });
        });
    }

    // ---------- instalar como app ----------
    const installBtn = $("btn-install");
    const modal = $("install-modal");
    let installPrompt = null;
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isAndroid = /android/i.test(navigator.userAgent);
    const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
    const syncInstall = () => { installBtn.hidden = isStandalone() || location.protocol === "file:"; };

    const showSteps = () => {
        $("install-steps").innerHTML = isIos
            ? "<li>Toque no botão <strong>Compartilhar</strong> do Safari.</li><li>Escolha <strong>Adicionar à Tela de Início</strong>.</li><li>Confirme em <strong>Adicionar</strong>.</li>"
            : isAndroid
            ? "<li>Toque em <strong>Abrir no Chrome</strong>, aqui embaixo.</li><li>No Chrome, toque de novo em <strong>Instalar</strong> (a setinha no topo) ou no menu <strong>⋮</strong> → <strong>Adicionar à tela inicial</strong>.</li><li>Confirme em <strong>Instalar</strong>.</li>"
            : "<li>Abra o menu do navegador (<strong>⋮</strong> ou <strong>…</strong>).</li><li>Escolha <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>.</li><li>Confirme a instalação.</li>";
        $("install-note").textContent = isIos ? "" : isAndroid
            ? "Se há um ✕ no canto de cima, o EvangLar está aberto dentro de outro app (WhatsApp, por exemplo), e ali o Android não deixa instalar. Se o botão não funcionar, copie o link e cole no Chrome."
            : "Se a opção não aparecer, use o Chrome, Edge ou Samsung Internet com o site aberto em HTTPS.";
        // Android: abre este mesmo endereço no Chrome, saindo da janela de dentro de outro app.
        const endereco = location.origin + location.pathname;
        const chrome = $("install-chrome");
        chrome.hidden = $("install-copiar").hidden = !isAndroid;
        $("install-ok").classList.toggle("principal", !isAndroid);
        if (isAndroid) chrome.href = `intent://${endereco.replace(/^https?:\/\//, "")}#Intent;scheme=${location.protocol.slice(0, -1)};package=com.android.chrome;end`;
        modal.hidden = false;
        $("install-ok").focus();
    };
    $("install-copiar").addEventListener("click", async () => {
        const ok = await window.EVLAR_ACOES?.copiaTexto(location.origin + location.pathname);
        $("install-copiar").textContent = ok === false ? "Não foi possível copiar" : "Link copiado";
    });
    $("install-ok").addEventListener("click", () => (modal.hidden = true));
    modal.addEventListener("click", (e) => e.target === modal && (modal.hidden = true));
    installBtn.addEventListener("click", async () => {
        if (!installPrompt) return showSteps();
        const p = installPrompt; installPrompt = null;
        p.prompt();
        await p.userChoice.catch(() => null);
        syncInstall();
    });
    window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installPrompt = e; syncInstall(); });
    window.addEventListener("appinstalled", () => { installPrompt = null; syncInstall(); });

    // ---------- contador de acessos (Abacus, sem cadastro) e Flag Counter ----------
    // Só no site publicado: abrir o arquivo no computador não conta visita.
    const publicado = !(location.protocol === "file:" || location.hostname === "localhost" || location.hostname === "127.0.0.1");
    const mostraVisitas = () => { const v = $("visitas"); if (v) v.hidden = false; };
    const flagCounter = () => {
        const bloco = document.querySelector(".flag-counter");
        const img = bloco?.querySelector("img[data-src]");
        if (!publicado || !img) return;
        img.addEventListener("load", () => { bloco.hidden = false; mostraVisitas(); }, { once: true });
        img.addEventListener("error", () => { bloco.hidden = true; }, { once: true });   // sem internet
        img.src = img.dataset.src;
    };
    const countVisit = async () => {
        if (!publicado) return;
        try {
            const res = await fetch("https://abacus.jasoncameron.dev/hit/evanglar-app/acessos", { cache: "no-store" });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const count = Number((await res.json()).value) || 1;
            const texto = count === 1 ? "1 acesso registrado" : `${count.toLocaleString("pt-BR")} acessos registrados`;
            document.querySelectorAll("[data-visitas]").forEach((el) => {
                el.querySelector(".visit-count-label").textContent = texto;
                el.hidden = false;
            });
            mostraVisitas();
        } catch (err) {
            console.warn("[EvangLar] Contador de acessos indisponível:", err.message);
        }
    };

    // ---------- letreiro e números do Sobre ----------
    $("ticker-text").textContent = `EvangLar · Versão ${APP_VERSION} · Salvador-BA · “Onde estiverem dois ou três reunidos em meu nome, ali estarei no meio deles” · Paz no lar! ·`;
    try {
        const ev = window.EVANGELHO || (typeof EVANGELHO !== "undefined" ? EVANGELHO : null);
        if (ev) $("stat-temas").textContent = String(ev.capitulos.reduce((n, c) => n + c.secoes.length, 0));
        const ms = window.MENSAGENS;
        if (ms) $("stat-msgs").textContent = String(Object.values(ms).reduce((n, l) => n + l.mensagens.length, 0));
    } catch { /* dados ausentes */ }

    // ---------- início ----------
    applyTheme(root.getAttribute("data-theme") || "light");
    setCollapsed(storage.get("evlar.menu") === "1");
    setGlow(storage.get("evlar.lanterna") === "1");
    syncInstall();
    window.addEventListener("hashchange", route);
    window.addEventListener("popstate", route);
    route();
    countVisit();
    flagCounter();

    // Data e hora no topo (e no canto, no modo TV), atualizando a cada segundo.
    // Partes separadas para o CSS esconder dia da semana, ano e segundos no celular.
    (function relogio() {
        const relogios = [...document.querySelectorAll(".relogio")];
        if (!relogios.length) return;
        const SEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
        const dd = (n) => String(n).padStart(2, "0");
        const tique = () => {
            const d = new Date();
            const partes = {
                "rel-sem": SEM[d.getDay()] + ", ", "rel-data": `${dd(d.getDate())}/${dd(d.getMonth() + 1)}`, "rel-ano": "/" + d.getFullYear(),
                "rel-hora": `${dd(d.getHours())}:${dd(d.getMinutes())}`, "rel-seg": ":" + dd(d.getSeconds()),
            };
            relogios.forEach((el) => {
                for (const [c, t] of Object.entries(partes)) { const p = el.querySelector("." + c); if (p) p.textContent = t; }
                el.dateTime = d.toISOString();
            });
            setTimeout(tique, 1000 - d.getMilliseconds());
        };
        tique();
    })();
})();
