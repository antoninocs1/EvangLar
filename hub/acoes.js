// EvangLar — botões no canto da leitura, das mensagens e dos passos do roteiro
// (ouvir, favoritar, compartilhar, copiar), velocidade da voz, tela sempre acesa,
// modo TV e registro no histórico. Os dados ficam só neste aparelho (localStorage).
(() => {
    const icons = window.EVLAR_ICONS || {};
    const $ = (id) => document.getElementById(id);
    const store = {
        get(k, def) { try { const v = localStorage.getItem("evlar." + k); return v === null ? def : JSON.parse(v); } catch { return def; } },
        set(k, v) { try { localStorage.setItem("evlar." + k, JSON.stringify(v)); } catch { /* sem armazenamento */ } },
    };
    const avisa = (nome) => document.dispatchEvent(new CustomEvent(nome));
    const limpa = (t) => (t || "").replace(/\s+/g, " ").trim();
    const corta = (t, n = 160) => { t = limpa(t); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t; };
    const diaLocal = (d = new Date()) =>
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const enderecoApp = () => location.href.split("#")[0].split("?")[0];

    // ---------- aviso rápido (rodapé) ----------
    let tAviso = 0;
    function aviso(msg) {
        let t = $("aviso-rapido");
        if (!t) {
            t = document.createElement("div");
            t.id = "aviso-rapido"; t.className = "aviso-rapido"; t.setAttribute("role", "status");
            document.body.appendChild(t);
        }
        t.textContent = msg;
        t.classList.add("visivel");
        clearTimeout(tAviso);
        tAviso = setTimeout(() => t.classList.remove("visivel"), 3200);
    }

    // ---------- textos da leitura e das mensagens ----------
    const elementosLeitura = () => [...$("leitura").querySelectorAll("h2, h3, p")].filter((el) => !el.closest(".autores, .notas"));
    function textoDe(el) {
        const c = el.cloneNode(true);
        c.querySelectorAll("sup.chamada").forEach((s) => s.remove());
        c.querySelectorAll(".selo").forEach((s) => { if (s.nextSibling) s.after(" · "); });   // "… Allan Kardec · item 6"
        return limpa(c.textContent);
    }
    // Título e autor no início (em francês, inglês ou italiano quando esse texto está na tela); a referência completa vem no fim.
    const obraLeitura = () => ($("leitura").querySelector('.texto-fr[lang="fr"]') ? "L’Évangile selon le Spiritisme (Allan Kardec)"
        : $("leitura").querySelector('.texto-fr[lang="en"]') ? "The Gospel According to Spiritism (Allan Kardec)"
        : $("leitura").querySelector('.texto-fr[lang="it"]') ? "Il Vangelo secondo lo Spiritismo (Allan Kardec)"
        : "O Evangelho Segundo o Espiritismo (Allan Kardec)");
    const textoLeitura = () => [obraLeitura(), ...elementosLeitura().map(textoDe)].filter(Boolean).join("\n\n");
    const q = (box, sel) => limpa(box.querySelector(sel)?.textContent);
    function textoMensagem(box) {
        const num = q(box, ".msg-num");
        // Novo testamento e frases: a referência (ou o autor) no lugar do número
        const ref = box.querySelector(".msg-ref");
        if (ref) return `${q(box, ".msg-texto")}\n\n— ${ref.hidden ? q(box, ".msg-livro") : `${limpa(ref.textContent)} · ${q(box, ".msg-livro")}`}`;
        return `${q(box, ".msg-texto")}\n\n— ${q(box, ".msg-livro")}${num ? `, ${num}` : ""} · ${q(box, ".msg-autor")}`;
    }
    const linkMensagem = (livro) => {
        const a = window.EVLAR_MSG?.ancora?.(livro);
        return a ? `${enderecoApp()}#${a}` : enderecoApp();
    };
    // Um só link com a leitura e as duas mensagens (Evangelho em grupo pela internet).
    function linkGrupo() {
        const a = window.EVLAR_LEITURA?.atual?.();
        const partes = [a ? `${a.id}${a.bloco ? "." + a.bloco : ""}` : "",
            window.EVLAR_MSG?.ancora?.("minutos"), window.EVLAR_MSG?.ancora?.("vidafeliz")].filter(Boolean);
        return partes.length ? `${enderecoApp()}#${partes.join("&")}` : enderecoApp();
    }
    function textoGrupo() {
        const a = window.EVLAR_LEITURA?.atual?.();
        const linhas = ["Evangelho no Lar de hoje"];
        if (a) linhas.push(`• Leitura: ${obraLeitura()} — ${a.capitulo} — ${a.titulo}${a.autor ? ` (${a.autor})` : ""}`);
        ["minutos", "vidafeliz"].forEach((id) => {
            const m = window.EVLAR_MSG?.atual?.(id);
            if (m) linhas.push(`• ${m.livro}, ${m.rotulo} · ${m.autor}`);
        });
        return linhas.join("\n");
    }
    function linkLeitura() {
        const a = window.EVLAR_LEITURA?.atual?.();
        return a ? `${enderecoApp()}#${a.id}${a.bloco ? "." + a.bloco : ""}` : enderecoApp();
    }

    // ---------- favoritos ----------
    const favoritos = () => store.get("favoritos", []);
    function favLeitura() {
        const a = window.EVLAR_LEITURA?.atual?.();
        if (!a) return null;
        const p = elementosLeitura().find((el) => el.tagName === "P" && !el.matches(".capitulo, .titulo-cap, .meta, .assinatura"));
        return {
            k: `L:${a.id}.${a.bloco}`, tipo: "leitura", id: a.id, bloco: a.bloco,
            titulo: a.titulo, sub: a.capitulo + (a.autor ? ` · ${a.autor}` : ""), trecho: p ? corta(textoDe(p)) : "",
        };
    }
    function favMensagem(livro) {
        const m = window.EVLAR_MSG?.atual?.(livro);
        if (!m) return null;
        return { k: `M:${livro}:${m.i}`, tipo: "msg", livro, i: m.i, titulo: `${m.livro} — ${m.rotulo}`, sub: m.r || m.autor, trecho: corta(m.t) };
    }
    function alternaFav(item) {
        if (!item) return;
        const lista = favoritos();
        const j = lista.findIndex((f) => f.k === item.k);
        if (j >= 0) { lista.splice(j, 1); aviso("Retirado dos favoritos."); }
        else { lista.unshift({ ...item, quando: new Date().toISOString() }); aviso("Guardado nos favoritos (veja em Meu Evangelho)."); }
        store.set("favoritos", lista);
        avisa("evlar:favoritos");
    }
    function removeFav(k) { store.set("favoritos", favoritos().filter((f) => f.k !== k)); avisa("evlar:favoritos"); }

    // ---------- histórico ----------
    const historico = () => store.get("historico", []);
    // notas (opcional): { participantes, reflexao, oramos }, anotadas no roteiro ou no histórico.
    const NOTAS = ["participantes", "reflexao", "oramos"];
    function registrar(duracao, notas = {}) {
        const a = window.EVLAR_LEITURA?.atual?.();
        const mensagens = ["minutos", "vidafeliz"].map((id) => window.EVLAR_MSG?.atual?.(id)).filter(Boolean)
            .map((m) => ({ livro: m.id, i: m.i, titulo: `${m.livro} — ${m.rotulo}` }));
        const agora = new Date();
        const entrada = {
            quando: agora.toISOString(), dia: diaLocal(agora),
            leitura: a ? { id: a.id, bloco: a.bloco, titulo: a.titulo, capitulo: a.capitulo, autor: a.autor } : null,
            mensagens, duracao: duracao || null,
        };
        const hist = historico();
        const j = hist.findIndex((h) => h.dia === entrada.dia);     // um registro por dia
        NOTAS.forEach((k) => { const v = (notas[k] || "").trim() || hist[j]?.[k]; if (v) entrada[k] = v; });
        if (j >= 0) { if (!entrada.duracao) entrada.duracao = hist[j].duracao; hist[j] = entrada; }
        else hist.unshift(entrada);
        hist.sort((x, y) => y.quando.localeCompare(x.quando));
        store.set("historico", hist);
        avisa("evlar:historico");
        aviso(j >= 0 ? "Registro de hoje atualizado no histórico." : "Registrado no histórico. Que a paz permaneça neste lar!");
    }
    function anotaHist(quando, notas) {
        const hist = historico();
        const h = hist.find((x) => x.quando === quando);
        if (!h) return;
        NOTAS.forEach((k) => { const v = (notas[k] || "").trim(); if (v) h[k] = v; else delete h[k]; });
        store.set("historico", hist);
        avisa("evlar:historico");
    }
    function removeHist(quando) { store.set("historico", historico().filter((h) => h.quando !== quando)); avisa("evlar:historico"); }
    function limpaHist() { store.set("historico", []); avisa("evlar:historico"); }

    // ---------- copiar e compartilhar ----------
    async function copiaTexto(texto) {
        try { await navigator.clipboard.writeText(texto); return true; } catch { /* tenta o modo antigo */ }
        const ta = document.createElement("textarea");
        ta.value = texto; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        let ok = false;
        try { ok = document.execCommand("copy"); } catch { ok = false; }
        ta.remove();
        return ok;
    }
    async function compartilhar(alvo, chamada = "Leia no EvangLar") {
        const texto = `${alvo.texto()}\n\n${chamada}: ${alvo.link()}`;
        if (navigator.share) {
            const dados = { title: alvo.titulo(), text: texto };
            try { await navigator.share(dados); return; }
            catch (e) { if (e && e.name === "AbortError") return; }
        }
        aviso(await copiaTexto(texto) ? "Texto e link copiados: é só colar no WhatsApp ou onde quiser." : "Não foi possível compartilhar neste navegador.");
    }

    // ---------- ouvir (leitura em voz alta, com a voz do aparelho) ----------
    const temVoz = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
    const VELOC = [0.8, 1, 1.2, 1.5];
    let veloc = store.get("voz", 1);
    if (!VELOC.includes(veloc)) veloc = 1;
    let sessao = null;   // { bt, caixa, itens: [{ el, texto }], idx, u }

    const cfg = (k) => window.EVLAR_CONFIG?.get(k);
    // Voz do idioma do trecho (português; francês no original; inglês ou italiano nas traduções): a escolhida em Configurações ou a automática.
    const vozPara = (lang) => {
        const vs = speechSynthesis.getVoices();
        const l = lang.slice(0, 2);
        const escolhida = cfg(l === "fr" ? "vozFr" : l === "en" ? "vozEn" : l === "it" ? "vozIt" : "vozPt");
        const v = escolhida && vs.find((x) => x.name === escolhida);
        if (v) return v;
        if (l === "fr") return vs.find((x) => /^fr[-_]FR$/i.test(x.lang)) || vs.find((x) => /^fr/i.test(x.lang)) || null;
        if (l === "en") return vs.find((x) => /^en[-_]US$/i.test(x.lang)) || vs.find((x) => /^en/i.test(x.lang)) || null;
        if (l === "it") return vs.find((x) => /^it[-_]IT$/i.test(x.lang)) || vs.find((x) => /^it/i.test(x.lang)) || null;
        return vs.find((x) => /^pt[-_]BR$/i.test(x.lang)) || vs.find((x) => /^pt/i.test(x.lang)) || null;
    };
    if (temVoz) speechSynthesis.getVoices();   // começa a carregar as vozes

    // ---------- destaque da frase e da palavra lidas (CSS Custom Highlight API; sem ela, só o parágrafo) ----------
    const temMarcaTexto = typeof CSS !== "undefined" && !!CSS.highlights && typeof Highlight === "function";
    const LETRA = /[\p{L}\p{N}]/u;
    const soLetras = (t) => [...t].filter((c) => LETRA.test(c)).join("").toLowerCase();
    // Só as letras e números do parágrafo, com a posição de cada um no texto da página
    // (assim a frase falada é achada mesmo com pontuação, espaços ou números de nota diferentes).
    function mapaLetras(el) {
        const pos = [];
        let txt = "";
        const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) {
            if (n.parentElement?.closest("sup")) continue;
            const t = n.data;
            for (let i = 0; i < t.length; i++) if (LETRA.test(t[i])) { txt += t[i].toLowerCase(); pos.push([n, i]); }
        }
        return { txt, pos, cursor: 0 };
    }
    function faixa(m, de, ate) {   // letras [de, ate) → Range
        if (de < 0 || ate > m.pos.length || de >= ate) return null;
        const r = document.createRange();
        r.setStart(m.pos[de][0], m.pos[de][1]);
        r.setEnd(m.pos[ate - 1][0], m.pos[ate - 1][1] + 1);
        return r;
    }
    function limpaMarcas() {
        if (!temMarcaTexto) return;
        CSS.highlights.delete("evlar-frase");
        CSS.highlights.delete("evlar-palavra");
    }
    // Acha a frase do pedaço que vai ser falado dentro do parágrafo.
    function localiza(s, it) {
        if (!temMarcaTexto || !it.el) return;
        if (it.k === undefined) {
            let m = s.mapas.get(it.el);
            if (!m) { m = mapaLetras(it.el); s.mapas.set(it.el, m); }
            const alvo = soLetras(it.texto);
            let k = alvo ? m.txt.indexOf(alvo, m.cursor) : -1;
            if (k < 0 && alvo) k = m.txt.indexOf(alvo);
            it.k = k; it.n = alvo.length; it.m = m;
            if (k >= 0) m.cursor = k + alvo.length;
        }
    }
    function marcaFrase(it) {
        limpaMarcas();
        if (!temMarcaTexto || !it.m || it.k < 0) return;
        const r = faixa(it.m, it.k, it.k + it.n);
        if (!r) return;
        if (cfg("destacarFrase") !== false) CSS.highlights.set("evlar-frase", new Highlight(r));
        // parágrafos longos (celular): rola para a frase ficar à vista
        const ret = r.getBoundingClientRect();
        if (ret.height && (ret.top < 80 || ret.bottom > innerHeight - 30)) {
            scrollBy({ top: ret.top - innerHeight / 3, behavior: document.documentElement.classList.contains("sem-anim") ? "auto" : "smooth" });
        }
    }
    function marcaPalavra(it, charIndex) {
        if (!temMarcaTexto || !it.m || it.k < 0 || cfg("destacarPalavra") === false) return;
        while (charIndex > 0 && LETRA.test(it.texto[charIndex - 1])) charIndex--;   // começo da palavra
        const resto = it.texto.slice(charIndex);
        const w = resto.match(/[\p{L}\p{N}]+/u);
        if (!w) return;
        const antes = soLetras(it.texto.slice(0, charIndex + w.index)).length;
        const r = faixa(it.m, it.k + antes, it.k + antes + soLetras(w[0]).length);
        if (r) CSS.highlights.set("evlar-palavra", new Highlight(r));
    }

    // Para estimar a palavra falada quando a voz não informa: cada letra pesa 1 e as pausas
    // da pontuação pesam mais; o ritmo (peso por segundo, na velocidade 1×) vai sendo medido.
    let ritmoAtual = Number(store.get("vozRitmo", 15)) || 15;
    const ritmoVoz = () => ritmoAtual;
    function pesos(t) {
        const palavras = [];
        let p = 0, dentro = false;
        for (let c = 0; c < t.length; c++) {
            const ch = t[c];
            if (LETRA.test(ch)) { if (!dentro) palavras.push({ c, p }); dentro = true; p += 1; continue; }
            dentro = false;
            p += /[.!?…]/.test(ch) ? 7 : /[,;:—–]/.test(ch) ? 4 : /\s/.test(ch) ? 1 : 0.5;
        }
        return { palavras, total: p };
    }

    // Frases curtas: alguns navegadores param de falar no meio de textos longos.
    function junta(partes, max) {
        const out = []; let cur = "";
        partes.forEach((p) => { if (cur && (cur + p).length > max) { out.push(cur.trim()); cur = ""; } cur += p; });
        if (cur.trim()) out.push(cur.trim());
        return out;
    }
    const pedacos = (t) => junta(t.match(/[^.!?;:…]+[.!?;:…]*["”»)]*\s*/g) || [t], 220)
        .flatMap((p) => (p.length > 300 ? junta(p.match(/[^,]+,?\s*/g) || [p], 220) : [p]))
        // versos sem pontuação: divide no começo dos versos (letra maiúscula)
        .flatMap((p) => (p.length > 300 ? junta(p.split(/\s(?=\p{Lu})/u).map((v) => `${v} `), 220) : [p]));

    function marca(el) {
        document.querySelectorAll(".lendo").forEach((e) => e.classList.remove("lendo"));
        if (!el) { limpaMarcas(); return; }
        el.classList.add("lendo");
        const r = el.getBoundingClientRect();
        if (r.top < 70 || r.bottom > innerHeight - 20) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    function estadoOuvir(bt, st) {
        bt.dataset.estado = st;
        bt.innerHTML = icons[st === "falando" ? "pause" : "play"] || "";
        const t = st === "falando" ? "Pausar a leitura em voz alta" : st === "pausado" ? "Continuar a leitura em voz alta" : "Ouvir (ler em voz alta)";
        bt.title = t; bt.setAttribute("aria-label", t);
        bt.classList.toggle("on", st !== "parado");
    }
    function parar() {
        if (!sessao) return;
        const s = sessao; sessao = null; s.u = null;
        speechSynthesis.cancel();
        marca(null);
        estadoOuvir(s.bt, "parado");
    }
    function fala() {
        const s = sessao;
        if (!s) return;
        if (s.idx >= s.itens.length) { parar(); return; }
        const it = s.itens[s.idx];
        marca(it.el);
        localiza(s, it);
        marcaFrase(it);
        const u = new SpeechSynthesisUtterance(it.texto);
        const lg = it.el?.closest("[lang]:not(html)")?.lang;
        u.lang = lg === "fr" ? "fr-FR" : lg === "en" ? "en-US" : lg === "it" ? "it-IT" : "pt-BR";
        u.rate = veloc;
        const v = vozPara(u.lang); if (v) u.voice = v;
        // palavra por palavra: a voz informa cada palavra (onboundary); quando não informa
        // (vozes do Android, por exemplo), a palavra é estimada pelo tempo, no ritmo medido da voz.
        const vale = () => sessao === s && s.u === u;
        let real = false, relogio = 0, t0 = 0;
        const ritmo = pesos(it.texto);
        const estima = () => {
            if (real || !vale()) return;
            const pos = ((performance.now() - t0) / 1000) * ritmoVoz() * veloc;
            let i = 0;
            while (i + 1 < ritmo.palavras.length && ritmo.palavras[i + 1].p <= pos) i++;
            marcaPalavra(it, ritmo.palavras[i].c);
            const prox = ritmo.palavras[i + 1];
            if (prox) relogio = setTimeout(estima, Math.max(30, ((prox.p - pos) / (ritmoVoz() * veloc)) * 1000));
        };
        u.onstart = () => {
            t0 = performance.now();
            if (temMarcaTexto && ritmo.palavras.length && cfg("destacarPalavra") !== false) relogio = setTimeout(estima, 120);
        };
        u.onboundary = (e) => {
            if (!vale() || (e.name && e.name !== "word")) return;
            if (!real) { real = true; clearTimeout(relogio); }
            marcaPalavra(it, e.charIndex);
        };
        const segue = (e) => {
            clearTimeout(relogio);
            if (!vale()) return;
            // aprende o ritmo desta voz (só quando a frase foi falada inteira)
            const dur = (performance.now() - t0) / 1000;
            if (e?.type === "end" && t0 && dur > 1 && ritmo.total > 20) {
                const medido = ritmo.total / dur / veloc;
                if (medido > 4 && medido < 40) { ritmoAtual = ritmoAtual * 0.6 + medido * 0.4; store.set("vozRitmo", ritmoAtual); }
            }
            s.idx++; fala();
        };
        u.onend = segue; u.onerror = segue;
        s.u = u;
        speechSynthesis.speak(u);
    }
    function ouvir(bt, alvo) {
        if (sessao && sessao.bt === bt) {
            if (bt.dataset.estado === "falando") { sessao.u = null; speechSynthesis.cancel(); estadoOuvir(bt, "pausado"); }
            else { estadoOuvir(bt, "falando"); fala(); }
            return;
        }
        parar();
        const itens = alvo.falas().flatMap((f) => (f.texto ? pedacos(f.texto).map((texto) => ({ el: f.el, texto })) : []));
        if (!itens.length) return;
        speechSynthesis.cancel();
        sessao = { bt, caixa: alvo.caixa, itens, idx: 0, u: null, mapas: new Map() };
        estadoOuvir(bt, "falando");
        fala();
    }
    const paraSeFor = (caixa) => { if (sessao && sessao.caixa === caixa) parar(); };

    const btnVoz = $("btnVoz");
    const cfgVoz = $("cfgVoz");
    const mostraVeloc = () => {
        if (btnVoz) btnVoz.textContent = `Voz ${String(veloc).replace(".", ",")}×`;
        if (cfgVoz) cfgVoz.value = String(veloc);
    };
    mostraVeloc();
    if (btnVoz) {
        if (!temVoz) btnVoz.hidden = true;
        btnVoz.addEventListener("click", () => {
            veloc = VELOC[(VELOC.indexOf(veloc) + 1) % VELOC.length];
            store.set("voz", veloc); mostraVeloc();
            aviso(`Velocidade da voz: ${String(veloc).replace(".", ",")}×`);
        });
    }
    cfgVoz?.addEventListener("change", () => { veloc = Number(cfgVoz.value) || 1; store.set("voz", veloc); mostraVeloc(); });

    // ---------- Configurações: escolher a voz (as instaladas no aparelho) e experimentar ----------
    function listaVozes() {
        if (!temVoz) {
            document.querySelectorAll("#cfgVozPt, #cfgVozFr, #cfgVozEn, #cfgVozIt, #cfgVozTeste, #cfgVoz").forEach((el) => { const item = el.closest(".cfg-item"); if (item) item.hidden = true; });
            return;
        }
        const vs = speechSynthesis.getVoices();
        [["cfgVozPt", /^pt/i, "vozPt"], ["cfgVozFr", /^fr/i, "vozFr"], ["cfgVozEn", /^en/i, "vozEn"], ["cfgVozIt", /^it/i, "vozIt"]].forEach(([id, re, k]) => {
            const sel = $(id);
            if (!sel) return;
            const daLingua = vs.filter((v) => re.test(v.lang)).sort((a, b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));
            const escolhida = cfg(k) || "";
            sel.replaceChildren(new Option("Automática", ""), ...daLingua.map((v) =>
                new Option(`${v.name.replace(/^(Microsoft|Google)\s+/, "")} (${v.lang}${v.localService === false ? ", online" : ""})`, v.name)));
            if (escolhida && !daLingua.some((v) => v.name === escolhida)) sel.append(new Option(`${escolhida} (não está neste aparelho)`, escolhida));
            sel.value = escolhida;
        });
        const info = $("cfgVozPtInfo");
        if (info) {
            const n = vs.filter((v) => /^pt/i.test(v.lang)).length;
            info.textContent = n ? `${n} ${n === 1 ? "voz instalada" : "vozes instaladas"} neste aparelho.` : "Nenhuma voz em português encontrada neste aparelho (a automática usa a padrão).";
        }
    }
    if (temVoz) speechSynthesis.addEventListener?.("voiceschanged", listaVozes);
    listaVozes();
    [["cfgVozPt", "vozPt"], ["cfgVozFr", "vozFr"], ["cfgVozEn", "vozEn"], ["cfgVozIt", "vozIt"]].forEach(([id, k]) => $(id)?.addEventListener("change", (e) => window.EVLAR_CONFIG?.set(k, e.target.value)));
    $("cfgVozTeste")?.addEventListener("click", () => {
        if (!temVoz) return;
        parar();
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance("Paz no lar! Onde estiverem dois ou três reunidos em meu nome, ali estarei no meio deles.");
        u.lang = "pt-BR"; u.rate = veloc;
        const v = vozPara("pt-BR"); if (v) u.voice = v;
        speechSynthesis.speak(u);
    });
    window.addEventListener("hashchange", () => { if (location.hash === "#config") listaVozes(); });

    // ---------- alvos dos botões ----------
    const ALVOS = {
        leitura: () => ({
            caixa: $("leitura"),
            falas: () => elementosLeitura().map((el) => ({ el, texto: textoDe(el) })),
            texto: textoLeitura, link: linkLeitura, fav: favLeitura, titulo: () => "Leitura do Evangelho",
        }),
        mensagem: (bt) => {
            const box = bt.closest(".mensagem");
            return {
                caixa: box,
                falas: () => [{ el: null, texto: `${q(box, ".msg-livro")}. ${q(box, ".msg-num")}.` }, { el: box.querySelector(".msg-texto"), texto: q(box, ".msg-texto") },
                    ...[...box.querySelectorAll(".msg-ref:not([hidden]), .msg-nota:not([hidden])")].map((el) => ({ el, texto: limpa(el.textContent) }))],
                texto: () => textoMensagem(box), link: () => linkMensagem(box.dataset.livro), fav: () => favMensagem(box.dataset.livro), titulo: () => q(box, ".msg-livro"),
            };
        },
        passo: (bt) => {
            const p = bt.closest(".passo");
            return {
                caixa: p,
                falas: () => [...p.querySelectorAll("h2, p, li")].filter((el) => !el.closest(".nao-ler, details:not([open]), [hidden]")).map((el) => ({ el, texto: limpa(el.textContent) })),
            };
        },
        // Cada oração do roteiro (Pai Nosso, Ave Maria, Cáritas, São Francisco, sugestões de prece).
        oracao: (bt) => {
            const o = bt.closest(".oracao");
            const corpo = () => [...o.querySelectorAll("p:not(.ref), li, h4")];
            const titulo = () => tituloOracao(o);
            const ref = () => limpa(o.querySelector(".ref")?.textContent) || o.dataset.ref || "";
            return {
                caixa: o,
                falas: () => [{ el: null, texto: titulo() + "." }, ...corpo().map((el) => ({ el, texto: limpa(textoComQuebras(semNumeros(el))) }))],
                // com várias citações (mensagens de apoio), cada referência vai logo depois do seu trecho
                texto: () => (o.querySelectorAll(".ref").length > 1
                    ? [titulo(), ...[...o.querySelectorAll("p, li, h4")].map((el) => (el.matches(".ref") ? "— " : "") + textoComQuebras(el))]
                    : [titulo(), ...corpo().map((el) => (el.tagName === "LI" ? "• " : "") + textoComQuebras(el)), ref() ? `— ${ref()}` : ""]).filter(Boolean).join("\n\n"),
                link: () => `${enderecoApp()}#${o.dataset.slug || "roteiro"}`,
                fav: () => (o.dataset.slug ? {
                    k: `O:${o.dataset.slug}`, tipo: "oracao", slug: o.dataset.slug, titulo: titulo(), sub: o.dataset.sub || ref() || "Oração",
                    trecho: corta(corpo().slice(0, 2).map((el) => textoComQuebras(semNumeros(el))).join(" ")),
                } : null),
                titulo,
            };
        },
    };

    // Sem os números dos versículos (<sup>), para a voz não lê-los.
    function semNumeros(el) {
        const c = el.cloneNode(true);
        c.querySelectorAll("sup").forEach((s) => s.remove());
        return c;
    }
    // Texto de um parágrafo mantendo as quebras de linha dos versos (<br>).
    function textoComQuebras(el) {
        const c = el.cloneNode(true);
        c.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
        return c.textContent.split("\n").map(limpa).filter(Boolean).join("\n");
    }
    function tituloOracao(o) {
        if (o.dataset.titulo) return o.dataset.titulo;
        const s = o.querySelector("summary")?.cloneNode(true);
        if (!s) return "Prece";
        s.querySelector("small")?.remove();
        const t = limpa(s.textContent).replace(/^Encerrar com (o |a (prece )?)?/i, "");
        return t.charAt(0).toUpperCase() + t.slice(1);
    }

    // "Pai Nosso..." no fim de algumas preces: escolhe o Pai Nosso na lista de orações do mesmo passo e rola até ele.
    document.addEventListener("click", (e) => {
        const a = e.target.closest(".ir-oracao");
        if (!a) return;
        e.preventDefault();
        const sel = a.closest(".passo")?.querySelector(".sel-oracao") || $("selOracao");
        escolheOracao(sel, a.dataset.oracao);
    });

    // Sugestões de prece em sub-abas (1, 2, 3...): só uma caixa aparece de cada vez.
    document.querySelectorAll("[data-abas]").forEach((grupo, gi) => {
        const paineis = [...grupo.querySelectorAll(":scope > [data-aba]")];
        const lista = document.createElement("div");
        lista.className = "abas-lista";
        lista.setAttribute("role", "tablist");
        lista.setAttribute("aria-label", grupo.dataset.abas);
        const rot = document.createElement("span");
        rot.className = "abas-rotulo";
        rot.textContent = "Sugestão";
        rot.setAttribute("aria-hidden", "true");
        lista.append(rot);
        const botoes = paineis.map((p, i) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = p.dataset.aba;
            b.id = `aba-${gi}-${i}`;
            b.setAttribute("role", "tab");
            b.setAttribute("aria-label", `Sugestão ${p.dataset.aba}`);
            p.id = `aba-${gi}-${i}-painel`;
            p.setAttribute("role", "tabpanel");
            p.setAttribute("aria-labelledby", b.id);
            b.setAttribute("aria-controls", p.id);
            b.addEventListener("click", () => mostra(i));
            lista.append(b);
            return b;
        });
        function mostra(n) {
            paineis.forEach((p, i) => {
                const on = i === n;
                if (!on && !p.hidden) paraSeFor(p);
                p.hidden = !on;
                botoes[i].setAttribute("aria-selected", String(on));
                botoes[i].tabIndex = on ? 0 : -1;
            });
        }
        grupo.prepend(lista);
        mostra(0);
    });

    // Nome de cada oração no endereço (#salmo-91, #oracao-da-noite, #prece-inicial-sugestao-1), usado no link e nos favoritos.
    // Títulos repetidos (Pai Nosso, Ave Maria) levam também o autor: #pai-nosso-jose-silverio-horta.
    const autorDe = (el) => limpa(el.querySelector(":scope > summary small")?.textContent).replace(/^\(|\)$/g, "");
    const paraSlug = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const fontesOracoes = [...document.querySelectorAll("#oracoes > details, #oracoesExtras > details, .passo [data-abas] > blockquote[data-titulo]")];
    const slugs = new Set();
    // as orações sem autor primeiro, para ficarem com o nome simples
    [...fontesOracoes].sort((a, b) => !!autorDe(a) - !!autorDe(b)).forEach((el) => {
        let s = paraSlug(tituloOracao(el));
        if (slugs.has(s)) s = paraSlug(`${tituloOracao(el)} ${autorDe(el).split(" - ")[0]}`);
        slugs.add(s);
        el.dataset.slug = s;
    });

    // Botões ouvir, favoritar, compartilhar e copiar em cada sugestão de prece (dentro do quadro, logo abaixo do título).
    document.querySelectorAll(".passo blockquote.evangelho[data-titulo]").forEach((o) => {
        o.classList.add("oracao");
        const cont = document.createElement("div");
        cont.className = "acoes acoes-oracao";
        cont.dataset.acoes = "oracao";
        cont.dataset.botoes = "ouvir favorito compartilhar copiar";
        cont.setAttribute("aria-label", "Ações da oração");
        const s = o.querySelector(":scope > summary");
        if (s) s.after(cont); else o.prepend(cont);
    });

    function atualizaEstrela(bt) {
        const item = ALVOS[bt.closest("[data-acoes]").dataset.acoes](bt).fav?.();
        const on = !!item && favoritos().some((f) => f.k === item.k);
        bt.classList.toggle("on", on);
        bt.setAttribute("aria-pressed", String(on));
        bt.title = on ? "Tirar dos favoritos" : "Guardar nos favoritos";
        bt.setAttribute("aria-label", bt.title);
    }
    const atualizaEstrelas = () => document.querySelectorAll(".acao-favorito").forEach(atualizaEstrela);

    const ACAO = {
        ouvir: (bt, alvo) => ouvir(bt, alvo),
        favorito: (bt, alvo) => alternaFav(alvo.fav()),
        compartilhar: (bt, alvo) => compartilhar(alvo),
        copiar: async (bt, alvo) => {
            const ok = await copiaTexto(alvo.texto());
            bt.innerHTML = icons[ok ? "check" : "copy"] || "";
            bt.classList.toggle("on", ok);
            aviso(ok ? "Texto copiado." : "Não foi possível copiar.");
            clearTimeout(bt._t);
            bt._t = setTimeout(() => { bt.innerHTML = icons.copy || ""; bt.classList.remove("on"); }, 1800);
        },
    };
    const ROTULO = { compartilhar: ["share", "Compartilhar"], copiar: ["copy", "Copiar o texto"], favorito: ["star", "Guardar nos favoritos"] };

    function montaAcoes(cont) {
        const tipo = cont.dataset.acoes;
        (cont.dataset.botoes || "ouvir favorito compartilhar copiar").split(" ")
            .filter((nome) => ACAO[nome] && (nome !== "ouvir" || temVoz))
            .forEach((nome) => {
                const bt = document.createElement("button");
                bt.type = "button";
                bt.className = `acao acao-${nome}`;
                if (nome === "ouvir") estadoOuvir(bt, "parado");
                else { bt.innerHTML = icons[ROTULO[nome][0]] || ""; bt.title = ROTULO[nome][1]; bt.setAttribute("aria-label", ROTULO[nome][1]); }
                bt.addEventListener("click", () => ACAO[nome](bt, ALVOS[tipo](bt)));
                cont.appendChild(bt);
            });
    }
    document.querySelectorAll("[data-acoes]").forEach(montaAcoes);
    atualizaEstrelas();

    // ---------- orações em listas de escolha (tela inicial, prece inicial e prece final) ----------
    // As listas são montadas com as orações escritas uma vez só no HTML (#oracoes, no roteiro, e #oracoesExtras).
    // Nada aparece até escolher; a escolhida vem numa caixa com ouvir, favoritar, compartilhar e copiar.
    const itensOracoes = (els) => els.filter((el) => el.tagName === "DETAILS").map((el) => {
        const autor = autorDe(el).split(" - ")[0];
        return { grupo: el.dataset.grupo || "Orações", rotulo: tituloOracao(el) + (autor ? ` (${autor})` : ""), el };
    });
    const opcaoOracao = (sel, chave) => [...(sel?.options || [])].find((o) => o.dataset.oracao === chave || o.dataset.slug === chave);
    function escolheOracao(sel, chave) {
        const op = opcaoOracao(sel, chave);
        if (!op) return;
        sel.value = op.value;
        sel.dispatchEvent(new Event("change"));
        const o = sel._caixa.firstElementChild;
        if (!o) return;
        o.scrollIntoView({ behavior: "smooth", block: "center" });
        o.classList.add("achada");
        setTimeout(() => o.classList.remove("achada"), 1600);
    }
    function montaEscolha(sel, caixa, itens, comGrupos) {
        if (!sel || !caixa) return;
        sel._caixa = caixa;
        const fontes = [];
        const grupos = new Map();
        itens.forEach(({ grupo, rotulo, el }) => {
            let g = sel;
            if (comGrupos) {
                g = grupos.get(grupo);
                if (!g) { g = document.createElement("optgroup"); g.label = grupo; grupos.set(grupo, g); sel.append(g); }
            }
            const op = new Option(rotulo, String(fontes.length));
            if (el.dataset.oracao) op.dataset.oracao = el.dataset.oracao;
            op.dataset.slug = el.dataset.slug || "";
            g.append(op);
            fontes.push(el);
        });
        sel.addEventListener("change", () => {
            if (caixa.firstElementChild) paraSeFor(caixa.firstElementChild);
            caixa.replaceChildren();
            const src = sel.value === "" ? null : fontes[+sel.value];
            caixa.hidden = !src;
            if (!src) return;
            const o = document.createElement("article");
            o.className = "oracao oracao-avulsa" + (src.classList.contains("poema") ? " poema" : "");
            o.dataset.titulo = src.dataset.titulo || tituloOracao(src);
            o.dataset.slug = src.dataset.slug || "";
            const acoes = document.createElement("div");
            acoes.className = "acoes acoes-oracao";
            acoes.dataset.acoes = "oracao";
            acoes.dataset.botoes = "ouvir favorito compartilhar copiar";
            acoes.setAttribute("aria-label", "Ações da oração");
            montaAcoes(acoes);
            const h = document.createElement("h3");
            h.textContent = o.dataset.titulo;
            o.append(acoes, h);
            const autor = autorDe(src);
            if (autor) {
                const d = document.createElement("div");
                d.className = "oracao-autor";
                d.textContent = autor;
                o.append(d);
            }
            [...src.children].filter((el) => !el.matches("summary, .acoes")).forEach((el) => o.append(el.cloneNode(true)));
            caixa.append(o);
            atualizaEstrelas();
        });
    }
    const oracoesRoteiro = [...($("oracoes")?.children || [])];
    // Tela inicial: orações do roteiro e as extras; depois as sugestões de prece inicial, vibrações e prece final
    // ("Prece inicial (sugestão 1)" → grupo "Prece inicial para o Evangelho no Lar", "Sugestão 1").
    montaEscolha($("selOracao"), $("oracaoEscolhida"), [
        ...itensOracoes([...oracoesRoteiro, ...($("oracoesExtras")?.children || [])]),
        ...[...document.querySelectorAll(".passo [data-abas] > blockquote[data-titulo]")].map((el) => {
            const m = el.dataset.titulo.match(/^(.*?)\s*\((.*)\)$/);
            const grupo = m ? m[1] : "Preces";
            return { grupo: /^Prece (inicial|final)$/.test(grupo) ? `${grupo} para o Evangelho no Lar` : grupo, rotulo: m ? m[2].charAt(0).toUpperCase() + m[2].slice(1) : el.dataset.titulo, el };
        }),
    ], true);
    // Roteiro (prece inicial e prece final): as orações do roteiro.
    document.querySelectorAll(".passo .sel-oracao").forEach((sel) =>
        montaEscolha(sel, sel.closest("label").nextElementSibling, itensOracoes(oracoesRoteiro)));

    // ---------- busca de orações (acima da lista) ----------
    // Procura no título, no autor e no texto; ignora acentos, e cada palavra digitada vale como começo de palavra.
    (() => {
        const input = $("buscaOracao"), painel = $("achadosOracao"), sel = $("selOracao");
        if (!input || !painel || !sel) return;
        // letra a letra, para as posições serem iguais às do texto original; o que não é letra nem número vira espaço
        const norm = (t) => Array.from(t, (c) => {
            const n = c.normalize("NFD").toLowerCase()[0];
            return (/[a-z0-9]/.test(n) ? n : " ") + " ".repeat(c.length - 1);
        }).join("");
        const acha = (t, p) => (" " + t).indexOf(" " + p);   // posição em t de uma palavra que começa por p
        let itens = null;
        const monta = () => [...sel.options].filter((o) => o.value !== "").map((o) => {
            const el = fontesOracoes.find((f) => f.dataset.slug === o.dataset.slug);
            const grupo = o.parentNode.label || "";
            const titulo = tituloOracao(el), autor = autorDe(el);
            const texto = [...el.querySelectorAll("p:not(.ref), li")].map((p) => limpa(textoComQuebras(semNumeros(p)))).join(" ");
            const ref = limpa(el.querySelector(".ref")?.textContent);
            return { slug: o.dataset.slug, titulo, sub: [grupo, autor.split(" - ")[0]].filter(Boolean).join(" · "), texto,
                nt: norm(titulo).trim(), na: norm(`${titulo} ${autor} ${ref} ${grupo}`), nx: norm(texto) };
        });
        const fecha = () => { painel.hidden = true; painel.replaceChildren(); };
        const cria = (tag, classe, txt) => { const e = document.createElement(tag); e.className = classe; e.textContent = txt; return e; };
        function trecho(it, palavras) {
            const pos = Math.max(0, Math.min(...palavras.map((p) => acha(it.nx, p)).filter((n) => n >= 0)));
            let ini = pos <= 50 ? 0 : it.texto.indexOf(" ", pos - 50) + 1;
            if (ini > pos) ini = pos;
            const p = palavras.find((x) => acha(it.nx, x) === pos);
            const s = cria("span", "res-trecho", (ini ? "…" : "") + it.texto.slice(ini, pos));
            s.append(cria("mark", "", it.texto.slice(pos, pos + p.length)), corta(it.texto.slice(pos + p.length), 90).replace(/^/, /^\s/.test(it.texto.slice(pos + p.length)) ? " " : ""));
            return s;
        }
        function busca() {
            const q = norm(input.value).trim().replace(/\s+/g, " ");
            if (q.length < 2) return fecha();
            itens ??= monta();
            const palavras = q.split(" ");
            const nota = (it) => (it.nt === q ? 0 : it.nt.startsWith(q) ? 1 : palavras.every((p) => acha(it.nt, p) >= 0) ? 2
                : palavras.every((p) => acha(it.na, p) >= 0) ? 3 : palavras.every((p) => acha(it.na, p) >= 0 || acha(it.nx, p) >= 0) ? 4 : 9);
            const achados = itens.map((it) => ({ it, n: nota(it) })).filter((x) => x.n < 9).sort((a, b) => a.n - b.n);
            const info = cria("p", "res-info", !achados.length ? `Nada encontrado para “${input.value.trim()}”.` : achados.length === 1 ? "1 resultado" : `${achados.length} resultados`);
            painel.replaceChildren(info, ...achados.map(({ it, n }) => {
                const b = cria("button", "res-item", "");
                b.type = "button";
                b.append(cria("strong", "res-titulo", it.titulo), cria("span", "res-sub", it.sub));
                if (n === 4) b.append(trecho(it, palavras.filter((p) => acha(it.nx, p) >= 0)));
                b.addEventListener("click", () => { input.value = ""; fecha(); escolheOracao(sel, it.slug); });
                return b;
            }));
            painel.hidden = false;
            painel.scrollTop = 0;
        }
        input.addEventListener("input", busca);
        input.addEventListener("keydown", (e) => {
            if (e.key === "Escape") { input.value = ""; fecha(); }
            else if (e.key === "Enter") { e.preventDefault(); painel.querySelector(".res-item")?.click(); input.blur(); }
        });
    })();

    // Oração conforme a hora (Configurações): deixa aberta a da Manhã (5h às 12h) ou a da Noite (18h às 5h), sem rolar a tela.
    // Quando a pessoa escolhe outra na lista, a escolha dela fica.
    const selInicio = $("selOracao");
    let escolhaPropria = false, trocaAutomatica = false;
    selInicio?.addEventListener("change", () => { if (!trocaAutomatica) escolhaPropria = true; });
    function oracaoDaHora() {
        if (!selInicio || escolhaPropria) return;
        const h = new Date().getHours();
        const slug = !cfg("oracaoHora") ? "" : h >= 5 && h < 12 ? "oracao-da-manha" : h >= 18 || h < 5 ? "oracao-da-noite" : "";
        const valor = (slug && opcaoOracao(selInicio, slug)?.value) || "";
        if (selInicio.value === valor) return;
        trocaAutomatica = true;
        selInicio.value = valor;
        selInicio.dispatchEvent(new Event("change"));
        trocaAutomatica = false;
    }
    oracaoDaHora();
    document.addEventListener("evlar:config", oracaoDaHora);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) oracaoDaHora(); });

    // Abre a oração indicada no endereço (#salmo-91).
    function oracaoPeloEndereco() {
        let h = "";
        try { h = decodeURIComponent(location.hash.slice(1)); } catch { /* endereço inválido */ }
        const slug = h.split("&").find((s) => slugs.has(s));
        if (slug) setTimeout(() => escolheOracao(selInicio, slug), 120);
    }
    oracaoPeloEndereco();
    window.addEventListener("hashchange", oracaoPeloEndereco);

    // Mensagens de apoio (página própria, #apoio, e o Significado, no Como fazer): ao fechar a caixa, a voz para.
    const apoios = [...document.querySelectorAll("#page-apoio > .apoio, #apoio-significado")];
    apoios.forEach((el) => el.addEventListener("toggle", () => { if (!el.open) paraSeFor(el); }));

    // usado pela busca (hub/busca.js)
    window.EVLAR_ORACOES = {
        lista: () => [...fontesOracoes, ...apoios].map((el) => ({
            slug: el.dataset.slug, titulo: tituloOracao(el), sub: el.dataset.sub || autorDe(el) || limpa(el.querySelector(".ref")?.textContent),
            livro: apoios.includes(el) ? "Mensagem de apoio" : ({ Salmos: "Salmo", "Mensagens e poemas": "Mensagem" })[el.dataset.grupo] || "Oração",
            texto: [...el.querySelectorAll("p:not(.ref), li, h4")].map((p) => limpa(textoComQuebras(semNumeros(p)))).join(" "),
        })),
        abrir: (slug) => { if (slug.startsWith("apoio-")) location.hash = slug; else escolheOracao(selInicio, slug); },
    };

    document.addEventListener("evlar:leitura", () => { paraSeFor($("leitura")); atualizaEstrelas(); });
    document.addEventListener("evlar:mensagem", (e) => { paraSeFor($(e.detail.quadro)); atualizaEstrelas(); });
    document.addEventListener("evlar:favoritos", atualizaEstrelas);
    window.addEventListener("pagehide", () => temVoz && speechSynthesis.cancel());

    // ---------- tela sempre acesa (Wake Lock) ----------
    const optTela = $("optTelaAcesa");
    let trava = null;
    async function pedeTrava() {
        if (!("wakeLock" in navigator) || !optTela?.checked || document.hidden || trava) return;
        try {
            trava = await navigator.wakeLock.request("screen");
            trava.addEventListener("release", () => { trava = null; });
        } catch { trava = null; }
    }
    if (optTela) {
        if (!("wakeLock" in navigator)) optTela.closest("label").hidden = true;
        optTela.checked = store.get("telaAcesa", true);
        optTela.addEventListener("change", () => {
            store.set("telaAcesa", optTela.checked);
            if (optTela.checked) pedeTrava(); else { trava?.release().catch(() => {}); trava = null; }
        });
        document.addEventListener("visibilitychange", () => { if (!document.hidden) pedeTrava(); });
        pedeTrava();
        // alguns navegadores só liberam depois de um toque na página
        document.addEventListener("pointerdown", pedeTrava, { passive: true });
    }

    // ---------- modo TV ----------
    const sairTV = $("sairTV");
    function modoTV(on) {
        on = typeof on === "boolean" ? on : !document.body.classList.contains("modo-tv");
        document.body.classList.toggle("modo-tv", on);
        sairTV.hidden = !on;
        try {
            if (on) document.documentElement.requestFullscreen?.().catch(() => {});
            else if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
        } catch { /* sem tela cheia */ }
        if (on) {
            if ($("page-leitura").hidden) { history.pushState(null, "", enderecoApp()); dispatchEvent(new PopStateEvent("popstate")); }
            setTimeout(() => $("leitura").scrollIntoView({ block: "start" }), 50);
        }
    }
    $("btnTV")?.addEventListener("click", () => modoTV(true));
    sairTV?.addEventListener("click", () => modoTV(false));
    document.addEventListener("fullscreenchange", () => {
        if (!document.fullscreenElement && document.body.classList.contains("modo-tv")) modoTV(false);
    });

    // ---------- registrar ----------
    $("btnRegistrar")?.addEventListener("click", () => registrar());
    $("btnGrupo")?.addEventListener("click", () =>
        compartilhar({ texto: textoGrupo, link: linkGrupo, titulo: () => "Evangelho no Lar de hoje" }, "Abra no EvangLar"));

    // ---------- atalhos ----------
    document.addEventListener("keydown", (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const tag = (e.target.tagName || "").toLowerCase();
        if (tag === "select" || tag === "input" || tag === "textarea") return;
        if ($("page-leitura").hidden) return;
        if (e.key === "t" || e.key === "T") modoTV();
        else if (e.key === "Escape" && document.body.classList.contains("modo-tv")) modoTV(false);
        else if (e.key === "o" || e.key === "O") document.querySelector('[data-acoes="leitura"] .acao-ouvir')?.click();
    });

    window.EVLAR_ACOES = { store, aviso, diaLocal, enderecoApp, favoritos, removeFav, historico, registrar, anotaHist, removeHist, limpaHist, parar, copiaTexto };
})();
