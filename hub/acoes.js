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
    // Título e autor no início (em francês quando o original está na tela); a referência completa vem no fim.
    const leituraEmFrances = () => !!$("leitura").querySelector('[lang="fr"]');
    const obraLeitura = () => (leituraEmFrances()
        ? "L’Évangile selon le Spiritisme (Allan Kardec)"
        : "O Evangelho Segundo o Espiritismo (Allan Kardec)");
    const textoLeitura = () => [obraLeitura(), ...elementosLeitura().map(textoDe)].filter(Boolean).join("\n\n");
    const q = (box, sel) => limpa(box.querySelector(sel)?.textContent);
    function textoMensagem(box) {
        const num = q(box, ".msg-num");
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
        return { k: `M:${livro}:${m.i}`, tipo: "msg", livro, i: m.i, titulo: `${m.livro} — ${m.rotulo}`, sub: m.autor, trecho: corta(m.t) };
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
    function registrar(duracao) {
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
        if (j >= 0) { if (!entrada.duracao) entrada.duracao = hist[j].duracao; hist[j] = entrada; }
        else hist.unshift(entrada);
        hist.sort((x, y) => y.quando.localeCompare(x.quando));
        store.set("historico", hist);
        avisa("evlar:historico");
        aviso(j >= 0 ? "Registro de hoje atualizado no histórico." : "Registrado no histórico. Que a paz permaneça neste lar!");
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

    // Voz do idioma do trecho (português; francês no texto original).
    const vozPara = (lang) => {
        const vs = speechSynthesis.getVoices();
        if (lang.startsWith("fr")) return vs.find((v) => /^fr[-_]FR$/i.test(v.lang)) || vs.find((v) => /^fr/i.test(v.lang)) || null;
        return vs.find((v) => /^pt[-_]BR$/i.test(v.lang)) || vs.find((v) => /^pt/i.test(v.lang)) || null;
    };
    if (temVoz) speechSynthesis.getVoices();   // começa a carregar as vozes

    // Frases curtas: alguns navegadores param de falar no meio de textos longos.
    function junta(partes, max) {
        const out = []; let cur = "";
        partes.forEach((p) => { if (cur && (cur + p).length > max) { out.push(cur.trim()); cur = ""; } cur += p; });
        if (cur.trim()) out.push(cur.trim());
        return out;
    }
    const pedacos = (t) => junta(t.match(/[^.!?;:…]+[.!?;:…]*["”»)]*\s*/g) || [t], 220)
        .flatMap((p) => (p.length > 300 ? junta(p.match(/[^,]+,?\s*/g) || [p], 220) : [p]));

    function marca(el) {
        document.querySelectorAll(".lendo").forEach((e) => e.classList.remove("lendo"));
        if (!el) return;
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
        const u = new SpeechSynthesisUtterance(it.texto);
        u.lang = it.el?.closest("[lang]:not(html)")?.lang === "fr" ? "fr-FR" : "pt-BR";
        u.rate = veloc;
        const v = vozPara(u.lang); if (v) u.voice = v;
        const segue = () => { if (sessao === s && s.u === u) { s.idx++; fala(); } };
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
        sessao = { bt, caixa: alvo.caixa, itens, idx: 0, u: null };
        estadoOuvir(bt, "falando");
        fala();
    }
    const paraSeFor = (caixa) => { if (sessao && sessao.caixa === caixa) parar(); };

    const btnVoz = $("btnVoz");
    const mostraVeloc = () => { btnVoz.textContent = `Voz ${String(veloc).replace(".", ",")}×`; };
    if (btnVoz) {
        if (!temVoz) btnVoz.hidden = true;
        mostraVeloc();
        btnVoz.addEventListener("click", () => {
            veloc = VELOC[(VELOC.indexOf(veloc) + 1) % VELOC.length];
            store.set("voz", veloc); mostraVeloc();
            aviso(`Velocidade da voz: ${String(veloc).replace(".", ",")}×`);
        });
    }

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
                falas: () => [{ el: null, texto: `${q(box, ".msg-livro")}. ${q(box, ".msg-num")}.` }, { el: box.querySelector(".msg-texto"), texto: q(box, ".msg-texto") }],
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
            const corpo = () => [...o.querySelectorAll("p:not(.ref), li")];
            const titulo = () => tituloOracao(o);
            const ref = () => limpa(o.querySelector(".ref")?.textContent) || o.dataset.ref || "";
            return {
                caixa: o,
                falas: () => [{ el: null, texto: titulo() + "." }, ...corpo().map((el) => ({ el, texto: limpa(textoComQuebras(el)) }))],
                texto: () => [titulo(), ...corpo().map((el) => (el.tagName === "LI" ? "• " : "") + textoComQuebras(el)), ref() ? `— ${ref()}` : ""].filter(Boolean).join("\n\n"),
                link: () => (o.dataset.link || `${enderecoApp()}#roteiro`),
                titulo,
            };
        },
    };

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

    // Orações escritas uma vez só no HTML (prece inicial) e repetidas na prece final: "Encerrar com o Pai Nosso".
    document.querySelectorAll("[data-copia]").forEach((dest) => {
        const orig = document.getElementById(dest.dataset.copia);
        if (!orig) return;
        [...orig.children].forEach((el) => {
            const c = el.cloneNode(true);
            const s = c.querySelector("summary");
            if (s && dest.dataset.prefixo) {
                const nome = s.firstChild.textContent.trim();
                s.firstChild.textContent = [dest.dataset.prefixo, s.dataset.artigo ?? (/^Pai/.test(nome) ? "o" : "a"), nome].filter(Boolean).join(" ");
            }
            dest.append(c);
        });
    });

    // "Pai Nosso..." no fim de algumas preces: abre a caixa do Pai Nosso do mesmo passo e rola até ela.
    document.addEventListener("click", (e) => {
        const a = e.target.closest(".ir-oracao");
        if (!a) return;
        e.preventDefault();
        const passo = a.closest(".passo");
        if (!passo) { escolheOracao(a.dataset.oracao); return; }
        const o = passo.querySelector(`details[data-oracao="${a.dataset.oracao}"]`);
        if (!o) return;
        o.open = true;
        o.scrollIntoView({ behavior: "smooth", block: "center" });
        o.classList.add("achada");
        setTimeout(() => o.classList.remove("achada"), 1600);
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

    // Botões ouvir, compartilhar e copiar em cada oração (dentro do quadro, logo abaixo do título).
    document.querySelectorAll(".passo details.pai-nosso, .passo blockquote.evangelho[data-titulo]").forEach((o) => {
        o.classList.add("oracao");
        const cont = document.createElement("div");
        cont.className = "acoes acoes-oracao";
        cont.dataset.acoes = "oracao";
        cont.dataset.botoes = "ouvir compartilhar copiar";
        cont.setAttribute("aria-label", "Ações da oração");
        const s = o.querySelector(":scope > summary");
        if (s) s.after(cont); else o.prepend(cont);
        if (o.tagName === "DETAILS") o.addEventListener("toggle", () => { if (!o.open) paraSeFor(o); });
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

    // ---------- orações na tela inicial (lista de escolha) ----------
    // A lista é montada com as orações do roteiro (lidas da página, sem repetir o texto) e as de #oracoesExtras.
    // Nada aparece até escolher; a escolhida vem numa caixa com ouvir, compartilhar e copiar.
    const selOracao = $("selOracao");
    const caixaOracao = $("oracaoEscolhida");
    const fontesOracao = [];
    function escolheOracao(chave) {
        const op = selOracao?.querySelector(`option[data-oracao="${chave}"]`);
        if (!op) return;
        selOracao.value = op.value;
        selOracao.dispatchEvent(new Event("change"));
        caixaOracao.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    if (selOracao && caixaOracao) {
        const grupos = new Map();
        const autorDe = (el) => limpa(el.querySelector(":scope > summary small")?.textContent).replace(/^\(|\)$/g, "");
        const poeOpcao = (grupo, rotulo, el) => {
            let g = grupos.get(grupo);
            if (!g) { g = document.createElement("optgroup"); g.label = grupo; grupos.set(grupo, g); selOracao.append(g); }
            const op = new Option(rotulo, String(fontesOracao.length));
            if (el.dataset.oracao) op.dataset.oracao = el.dataset.oracao;
            g.append(op);
            fontesOracao.push(el);
        };
        [...($("oracoes")?.children || []), ...($("oracoesExtras")?.children || [])]
            .filter((el) => el.tagName === "DETAILS")
            .forEach((el) => {
                const autor = autorDe(el).split(" - ")[0];
                poeOpcao("Orações", tituloOracao(el) + (autor ? ` (${autor})` : ""), el);
            });
        // Sugestões de prece inicial, vibrações e prece final: "Prece inicial (sugestão 1)" → grupo "Prece inicial", "Sugestão 1".
        document.querySelectorAll(".passo [data-abas] > blockquote[data-titulo]").forEach((el) => {
            const m = el.dataset.titulo.match(/^(.*?)\s*\((.*)\)$/);
            poeOpcao(m ? m[1] : "Preces", m ? m[2].charAt(0).toUpperCase() + m[2].slice(1) : el.dataset.titulo, el);
        });

        selOracao.addEventListener("change", () => {
            if (caixaOracao.firstElementChild) paraSeFor(caixaOracao.firstElementChild);
            caixaOracao.replaceChildren();
            const src = selOracao.value === "" ? null : fontesOracao[+selOracao.value];
            caixaOracao.hidden = !src;
            if (!src) return;
            const o = document.createElement("article");
            o.className = "oracao oracao-avulsa" + (src.classList.contains("poema") ? " poema" : "");
            o.dataset.titulo = src.dataset.titulo || tituloOracao(src);
            o.dataset.link = enderecoApp();
            const acoes = document.createElement("div");
            acoes.className = "acoes acoes-oracao";
            acoes.dataset.acoes = "oracao";
            acoes.dataset.botoes = "ouvir compartilhar copiar";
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
            caixaOracao.append(o);
        });
    }

    document.addEventListener("evlar:leitura", () => { paraSeFor($("leitura")); atualizaEstrelas(); });
    document.addEventListener("evlar:mensagem", (e) => { paraSeFor($("msg-" + e.detail.id)); atualizaEstrelas(); });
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

    window.EVLAR_ACOES = { store, aviso, diaLocal, enderecoApp, favoritos, removeFav, historico, registrar, removeHist, limpaHist, parar, copiaTexto };
})();
