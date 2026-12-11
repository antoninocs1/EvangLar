// EvangLar — progresso de leitura: trechos do Evangelho e mensagens já lidos,
// "Continuar o livro" e os mapas (capítulos e mensagens) na página Meu Evangelho.
// Um trecho ou mensagem conta como lido depois de ficar uns 15 segundos à vista, com a tela inicial aberta.
(() => {
    const A = window.EVLAR_ACOES, L = window.EVLAR_LEITURA, M = window.MENSAGENS;
    if (!A || !L) return;
    const $ = (id) => document.getElementById(id);
    const { store, aviso } = A;
    const SEGUNDOS = 15;

    // { t: ["cap5-3.0", ...], m: { minutos: [0, 12, ...], vidafeliz: [...] } }
    const le = () => {
        const p = store.get("progresso", {}) || {};
        return { t: Array.isArray(p.t) ? p.t : [], m: { minutos: p.m?.minutos || [], vidafeliz: p.m?.vidafeliz || [] } };
    };
    const SEQ = L.seq;
    const chaveSeq = SEQ.map((x) => `${x.s.id}.${x.b}`);
    const indiceSeq = Object.fromEntries(chaveSeq.map((k, i) => [k, i]));

    function marcaTrecho(k) {
        const p = le();
        if (p.t.includes(k) || !(k in indiceSeq)) return;
        p.t.push(k);
        store.set("progresso", p);
        mudou();
    }
    function marcaMensagem(livro, i) {
        const p = le();
        if (p.m[livro].includes(i)) return;
        p.m[livro].push(i);
        store.set("progresso", p);
        mudou();
    }

    // ---------- o que está à vista há quanto tempo ----------
    const alvos = {
        leitura: { el: () => $("leitura"), chave: () => { const a = L.atual(); return a ? `${a.id}.${a.bloco}` : ""; }, marca: marcaTrecho },
        minutos: { el: () => $("msg-minutos"), chave: () => { const m = window.EVLAR_MSG?.atual("minutos"); return m ? String(m.i) : ""; }, marca: (k) => marcaMensagem("minutos", +k) },
        vidafeliz: { el: () => $("msg-vidafeliz"), chave: () => { const m = window.EVLAR_MSG?.atual("vidafeliz"); return m ? String(m.i) : ""; }, marca: (k) => marcaMensagem("vidafeliz", +k) },
    };
    const conta = {};   // alvo → { chave, s }
    function aVista(el) {
        if (!el || el.classList.contains("vazia")) return false;
        const r = el.getBoundingClientRect();
        const visivel = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
        return visivel >= Math.min(140, r.height * 0.5);
    }
    setInterval(() => {
        if (document.hidden || $("page-leitura").hidden) return;
        Object.entries(alvos).forEach(([nome, a]) => {
            const k = a.chave();
            if (!k) return;
            let c = conta[nome];
            if (!c || c.chave !== k) c = conta[nome] = { chave: k, s: 0, feito: false };
            if (c.feito || !aVista(a.el())) return;
            if (++c.s >= SEGUNDOS) { c.feito = true; a.marca(k); }
        });
    }, 1000);

    // ---------- continuar o livro ----------
    // Segue de onde parou ("livroPos": o último trecho aberto pelo livro em sequência) até o próximo ainda não lido.
    document.addEventListener("evlar:leitura", (e) => {
        const d = e.detail || {};
        if (d.origem === "seq" || d.origem === "livro") store.set("livroPos", indiceSeq[`${d.id}.${d.bloco}`] ?? -1);
    });
    function proximoNaoLido(de) {
        const lidos = new Set(le().t);
        for (let n = 1; n <= SEQ.length; n++) {
            const i = (de + n + SEQ.length) % SEQ.length;
            if (!lidos.has(chaveSeq[i])) return i;
        }
        return -1;
    }
    const nomeTrecho = (i) => {
        const { s, b } = SEQ[i];
        const cap = s.cap.num ? s.cap.rotulo : s.cap.titulo;
        const titulo = s.sec.titulo.replace(/⟨\d+⟩/g, "").trim();
        const autor = s.sec.blocos.length > 1 && s.sec.blocos[b].autor ? ` (${s.sec.blocos[b].autor})` : "";
        return `${cap} – ${titulo}${autor}`;
    };
    function abreTrecho(i) {
        const { s, b } = SEQ[i];
        if (location.hash) history.pushState(null, "", location.pathname + location.search);
        dispatchEvent(new PopStateEvent("popstate"));
        L.abrir(s.id, b, "livro");
        setTimeout(() => $("leitura").scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    }
    $("progContinuar")?.addEventListener("click", () => {
        const i = proximoNaoLido(store.get("livroPos", -1));
        if (i < 0) { aviso("Você já leu o livro inteiro. Graças a Deus!"); return; }
        abreTrecho(i);
    });

    // ---------- desenho (Meu Evangelho) ----------
    const romano = (n) => {
        const R = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
        let s = "";
        R.forEach(([v, r]) => { while (n >= v) { s += r; n -= v; } });
        return s;
    };
    const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

    function desenha() {
        const p = le();
        const lidos = new Set(p.t);
        const feitos = chaveSeq.filter((k) => lidos.has(k)).length;
        const total = SEQ.length;
        const porc = pct(feitos, total);
        $("progTexto").innerHTML = "";
        $("progTexto").append(
            "Você leu ", Object.assign(document.createElement("strong"), { textContent: `${porc}%` }),
            ` de O Evangelho Segundo o Espiritismo (${feitos} de ${total} trechos).`);
        $("progBarra").style.width = `${porc}%`;
        $("progBarraCaixa").setAttribute("aria-valuenow", String(porc));
        const prox = proximoNaoLido(store.get("livroPos", -1));
        $("progProximo").textContent = prox < 0 ? "Livro inteiro lido!" : `Próximo trecho: ${nomeTrecho(prox)}.`;
        $("progContinuar").disabled = prox < 0;

        // mapa dos capítulos (Prefácio, Introdução, I a XXVIII)
        let capsLidos = 0;
        const cels = L.capitulos.map((cap) => {
            const idx = SEQ.map((x, i) => (x.s.cap === cap ? i : -1)).filter((i) => i >= 0);
            const n = idx.filter((i) => lidos.has(chaveSeq[i])).length;
            const f = idx.length ? n / idx.length : 0;
            if (f === 1) capsLidos++;
            const b = document.createElement("button");
            b.type = "button";
            b.className = "cap-cel" + (f === 1 ? " completo" : f > 0 ? " parcial" : "");
            b.style.setProperty("--p", f.toFixed(3));
            b.textContent = cap.num ? romano(cap.num) : cap.id === "prefacio" ? "Pref." : "Intr.";
            const nome = cap.num ? `${cap.rotulo} – ${cap.titulo}` : cap.rotulo;
            b.title = `${nome}: ${n} de ${idx.length} ${idx.length === 1 ? "trecho lido" : "trechos lidos"}`;
            b.setAttribute("aria-label", b.title);
            b.addEventListener("click", () => {
                const i = idx.find((k) => !lidos.has(chaveSeq[k]));
                abreTrecho(i === undefined ? idx[0] : i);
            });
            return b;
        });
        $("mapaCaps").replaceChildren(...cels);
        $("mapaCapsCont").textContent = `(${capsLidos} de ${L.capitulos.length} completos)`;

        // mapas das mensagens
        ["minutos", "vidafeliz"].forEach((livro) => {
            const caixa = $(livro === "minutos" ? "mapaMinutos" : "mapaVidafeliz");
            const lista = M?.[livro]?.mensagens || [];
            if (!caixa) return;
            const lidas = new Set(p.m[livro]);
            if (caixa.childElementCount !== lista.length) {
                caixa.replaceChildren(...lista.map((m, i) => {
                    const b = document.createElement("button");
                    b.type = "button";
                    b.className = "msg-cel";
                    b.dataset.i = String(i);
                    return b;
                }));
            }
            [...caixa.children].forEach((b, i) => {
                const on = lidas.has(i);
                b.classList.toggle("lida", on);
                const n = lista[i].n || i + 1;
                b.title = `Mensagem ${n}${on ? " · lida" : ""}`;
                b.setAttribute("aria-label", b.title);
            });
            const n = lista.filter((_, i) => lidas.has(i)).length;
            $(livro === "minutos" ? "mapaMinutosCont" : "mapaVidafelizCont").textContent = `(${n} de ${lista.length} lidas · ${pct(n, lista.length)}%)`;
        });
    }
    // tocar num quadradinho abre a mensagem
    document.querySelectorAll(".mapa-msgs").forEach((caixa) => caixa.addEventListener("click", (e) => {
        const b = e.target.closest(".msg-cel");
        if (!b) return;
        const livro = caixa.dataset.livro;
        history.pushState(null, "", location.pathname + location.search);
        dispatchEvent(new PopStateEvent("popstate"));
        window.EVLAR_MSG?.mostrar(livro, +b.dataset.i);
        setTimeout(() => $("msg-" + livro)?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    }));

    $("progZerar")?.addEventListener("click", () => {
        if (!confirm("Zerar o progresso de leitura (trechos e mensagens lidos)?")) return;
        store.set("progresso", { t: [], m: { minutos: [], vidafeliz: [] } });
        store.set("livroPos", -1);
        Object.keys(conta).forEach((k) => delete conta[k]);
        mudou();
    });

    function mudou() {
        if (!$("page-meu").hidden) desenha();
    }
    window.addEventListener("hashchange", () => { if (location.hash === "#meu") desenha(); });
    desenha();
})();
