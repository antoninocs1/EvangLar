// EvangLar — roteiro guiado do Evangelho no Lar: passos, cronômetro, perguntas para conversar,
// anotações do encontro e minuto de silêncio. Os textos ficam em dados/roteiro.js.
(() => {
    const A = window.EVLAR_ACOES;
    if (!A) return;
    const icons = window.EVLAR_ICONS || {};
    const $ = (id) => document.getElementById(id);
    const { store, limpa, duracaoTexto, teclaLivre, irPara } = window.EVLAR_UTIL;
    const { aviso } = A;
    const cfg = (k) => window.EVLAR_CONFIG?.get(k);
    const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

    // botão "ouvir" de cada passo
    A.registraAlvo("passo", (bt) => {
        const p = bt.closest(".passo");
        return {
            caixa: p,
            falas: () => [...p.querySelectorAll("h2, p, li")].filter((el) => !el.closest(".nao-ler, details:not([open]), [hidden]")).map((el) => ({ el, texto: limpa(el.textContent) })),
        };
    });

    // ---------- passos e cronômetro ----------
    const passos = [...document.querySelectorAll("#page-roteiro .passo")];
    const rot = { passo: 0, ativo: false, rodando: false, inicio: 0, acumulado: 0, tick: 0 };
    const segundos = () => Math.floor((rot.acumulado + (rot.rodando ? Date.now() - rot.inicio : 0)) / 1000);

    const pontos = $("rotPontos");
    passos.forEach((p, i) => {
        const li = document.createElement("li");
        const b = document.createElement("button");
        b.type = "button";
        const nome = p.dataset.curto || p.querySelector("h2")?.textContent || "";
        b.innerHTML = `<span class="tl-num">${i + 1}</span><span class="tl-nome"></span>`;
        b.querySelector(".tl-nome").textContent = nome;
        b.title = p.querySelector("h2")?.textContent || nome;
        b.setAttribute("aria-label", `Passo ${i + 1}: ${b.title}`);
        b.addEventListener("click", () => vaiPasso(i));
        li.appendChild(b);
        pontos.appendChild(li);
    });

    function mostraTempo() {
        const t = mmss(segundos());
        $("rotTempo").textContent = t;
        // anel que vai se fechando até a duração prevista (Configurações)
        const meta = Number(cfg("duracao")) || 30;
        const frac = segundos() / (meta * 60);
        $("rotAnel").style.strokeDashoffset = String(100 - Math.min(1, frac) * 100);
        $("rotCronometro").classList.toggle("passou", frac >= 1);
        $("rotCronometro").title = `${Math.floor(segundos() / 60)} de ${meta} minutos previstos (mude a duração em Configurações)`;
        $("rotMeta").textContent = `/ ${meta} min`;
        const bc = $("rotCrono");
        const rotulo = rot.rodando ? "Pausar" : rot.acumulado ? "Continuar" : "Iniciar";
        if (bc.dataset.rotulo !== rotulo) {
            bc.dataset.rotulo = rotulo;
            bc.innerHTML = `${icons[rot.rodando ? "pause" : "play"] || ""}<span>${rotulo}</span>`;
            bc.title = `${rotulo} o cronômetro`;
            bc.setAttribute("aria-label", bc.title);
        }
        $("rotParar").disabled = !rot.ativo;
        const pill = $("rotPill");
        const fora = $("page-roteiro").hidden;
        pill.hidden = !(rot.ativo && fora) || document.body.classList.contains("modo-tv");
        if (!pill.hidden) $("rotPillTexto").textContent = `Roteiro · passo ${rot.passo + 1} de ${passos.length} · ${t}`;
    }
    function cronometro(on) {
        if (on === rot.rodando) return;
        if (on) { rot.inicio = Date.now(); rot.rodando = true; rot.ativo = true; }
        else { rot.acumulado += Date.now() - rot.inicio; rot.rodando = false; }
        clearInterval(rot.tick);
        if (rot.rodando || rot.ativo) rot.tick = setInterval(mostraTempo, 1000);
        mostraTempo();
    }
    $("rotCrono").addEventListener("click", () => cronometro(!rot.rodando));
    // Parar: zera o cronômetro (o passo atual continua na tela).
    function pararCronometro() {
        if (segundos() >= 60 && !confirm(`Parar e zerar o cronômetro (${mmss(segundos())})?`)) return;
        clearInterval(rot.tick);
        Object.assign(rot, { ativo: false, rodando: false, inicio: 0, acumulado: 0 });
        A.parar();
        paraSilencio();
        mostraTempo();
    }
    $("rotParar").addEventListener("click", pararCronometro);

    function preencheLeitura() {
        const a = window.EVLAR_LEITURA?.atual?.();
        $("rotLeitura").textContent = a ? a.titulo : "—";
        $("rotLeituraSub").textContent = a ? a.capitulo + (a.autor ? ` · ${a.autor}` : "") : "";
    }
    function preencheMensagens() {
        ["minutos", "vidafeliz"].forEach((id) => {
            const m = window.EVLAR_MSG?.atual?.(id);
            const box = $("rotMsg-" + id);
            if (!box || !m) return;
            box.querySelector(".rot-msg-texto").textContent = m.t;
            box.querySelector(".rot-msg-ref").textContent = `${m.livro} — ${m.rotulo}`;
        });
    }
    function preencheFim() {
        const a = window.EVLAR_LEITURA?.atual?.();
        $("rotResumo").textContent = `Tempo do encontro: ${duracaoTexto(segundos())}` + (a ? ` · Leitura: ${a.titulo}` : "") + ".";
    }

    // ---------- perguntas para conversar (dados/perguntas.js): duas do capítulo lido, uma geral e uma para as crianças ----------
    let rodizio = Math.floor(Math.random() * 30);
    function preenchePerguntas() {
        const P = window.PERGUNTAS;
        if (!P) return;                                       // fica a lista padrão do HTML
        const cap = (window.EVLAR_LEITURA?.atual?.()?.id || "").split("-")[0];
        const lista = [...(P.capitulos[cap] || []), P.gerais[rodizio % P.gerais.length], `Para as crianças: ${P.criancas[rodizio % P.criancas.length]}`];
        $("rotPerguntas").replaceChildren(...lista.map((t) => { const li = document.createElement("li"); li.textContent = t; return li; }));
    }
    $("rotOutrasPerguntas").addEventListener("click", () => { A.parar(); rodizio++; preenchePerguntas(); });

    // ---------- anotações do encontro ----------
    // "encontro" é o rascunho: os participantes voltam no próximo encontro; a reflexão só vale por 12 horas.
    // "nomesOracao" é a lista de nomes das vibrações, que continua de um encontro para o outro.
    const campoPart = $("rotParticipantes"), campoRefl = $("rotReflexao"), campoNomes = $("rotNomes");
    const rascunho = store.get("encontro", {}) || {};
    campoPart.value = rascunho.participantes || "";
    if (Date.now() - (rascunho.quando || 0) < 12 * 3600 * 1000) campoRefl.value = rascunho.reflexao || "";
    campoNomes.value = store.get("nomesOracao", "") || "";
    const emLinha = (t) => t.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean).join(", ");
    function mostraNomes() {
        const nomes = emLinha(campoNomes.value);
        $("rotNomesLidos").hidden = !nomes;
        $("rotNomesLidos").textContent = nomes ? `Vibremos também por: ${nomes}.` : "";
    }
    const salvaRascunho = () => store.set("encontro", { quando: Date.now(), participantes: campoPart.value, reflexao: campoRefl.value });
    [campoPart, campoRefl].forEach((c) => c.addEventListener("input", salvaRascunho));
    campoNomes.addEventListener("input", () => { store.set("nomesOracao", campoNomes.value); mostraNomes(); });
    mostraNomes();

    function vaiPasso(i) {
        i = Math.max(0, Math.min(passos.length - 1, i));
        if (i !== rot.passo) A.parar();
        rot.passo = i;
        passos.forEach((p, k) => (p.hidden = k !== i));
        pontos.style.setProperty("--progresso", passos.length > 1 ? i / (passos.length - 1) : 0);
        pontos.children[i]?.scrollIntoView({ block: "nearest", inline: "center" });
        [...pontos.children].forEach((li, k) => {
            li.classList.toggle("feito", k < i);
            li.classList.toggle("atual", k === i);
            if (k === i) li.firstChild.setAttribute("aria-current", "step"); else li.firstChild.removeAttribute("aria-current");
        });
        $("rotPasso").textContent = `Passo ${i + 1} de ${passos.length}`;
        $("rotAnt").disabled = $("rotVoltar").disabled = i === 0;
        $("rotAdiantar").disabled = i === passos.length - 1;
        $("rotProx").hidden = i === passos.length - 1;
        preencheLeitura(); preencheMensagens(); preencheFim();
        mostraTempo();
    }
    $("rotAnt").addEventListener("click", () => { vaiPasso(rot.passo - 1); $("page-roteiro").scrollIntoView({ block: "start" }); });
    $("rotProx").addEventListener("click", () => { vaiPasso(rot.passo + 1); $("page-roteiro").scrollIntoView({ block: "start" }); });
    $("rotVoltar").addEventListener("click", () => vaiPasso(rot.passo - 1));
    $("rotAdiantar").addEventListener("click", () => vaiPasso(rot.passo + 1));

    function reinicia() {
        clearInterval(rot.tick);
        Object.assign(rot, { passo: 0, ativo: false, rodando: false, inicio: 0, acumulado: 0 });
        paraSilencio();
        vaiPasso(0);
    }
    $("rotConcluir").addEventListener("click", () => {
        A.registrar(segundos(), { participantes: campoPart.value, reflexao: campoRefl.value, oramos: emLinha(campoNomes.value) });
        campoRefl.value = "";
        salvaRascunho();
        reinicia();
        location.hash = "meu";
    });
    $("rotRecomecar").addEventListener("click", () => { if (confirm("Recomeçar o roteiro e zerar o cronômetro?")) reinicia(); });

    // botões dentro dos passos
    document.querySelectorAll("[data-rot]").forEach((b) => b.addEventListener("click", () => {
        const acao = b.dataset.rot;
        if (acao === "abrir-leitura") irPara("leitura", "leitura");
        else if (acao === "nova-leitura") { $("btnSortear").click(); aviso("Nova leitura aberta."); }
        else if (acao === "continuar-livro") {
            const L = window.EVLAR_LEITURA, x = L?.seq[L.proximoNaoLido()];
            if (!x) { aviso("Você já leu o livro inteiro. Graças a Deus!"); return; }
            L.abrir(x.s.id, x.b, "livro");
            aviso("Próximo trecho do livro aberto.");
        }
        else if (acao === "ver-mensagens") irPara("mensagens", "mensagens");
        else if (acao === "msg-minutos" || acao === "msg-vidafeliz") window.EVLAR_MSG?.mostrar(acao.slice(4));
    }));
    $("rotPillVoltar").addEventListener("click", () => { location.hash = "roteiro"; });

    // minuto de silêncio nas vibrações
    let silencio = 0;
    // Bip suave no fim (Configurações), para quem fica de olhos fechados. O som é preparado no toque do botão:
    // vários celulares bloqueiam o áudio criado depois, sem toque.
    let som = null;
    function preparaBip() {
        som = null;
        if (cfg("bipSilencio") === false) return;
        try {
            som = new (window.AudioContext || window.webkitAudioContext)();
            som.resume?.()?.catch?.(() => {});
        } catch { som = null; }
    }
    function soltaSom() { const s = som; som = null; s?.close?.()?.catch?.(() => {}); }
    async function bip() {
        const ctx = som;
        som = null;
        if (!ctx) return;
        try {
            if (ctx.state !== "running") await ctx.resume();
            const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + 0.05;
            o.type = "sine"; o.frequency.value = 528;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(0.1, t + 0.25);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
            o.connect(g).connect(ctx.destination);
            o.onended = () => ctx.close();
            o.start(t); o.stop(t + 2.3);
        } catch { /* sem som */ }
    }
    // Respiração guiada (Configurações): a tela escurece, o círculo cresce (inspire) e diminui (expire) a cada 4 s
    // e o anel em volta vai se fechando até completar o minuto.
    const tela = $("silencioTela");
    function mostraSilencio(resta) {
        $("silencioResta").textContent = String(resta);
        $("silencioAnel").style.strokeDashoffset = String((resta / 60) * 100);
        $("respiraTexto").textContent = Math.floor((60 - resta) / 4) % 2 ? "Expire…" : "Inspire…";
    }
    function paraSilencio() {
        clearInterval(silencio); silencio = 0;
        soltaSom();
        $("rotSilencio").textContent = "Iniciar 1 minuto de silêncio";
        if (!tela.hidden) { tela.hidden = true; $("rotSilencio").focus?.(); }
    }
    $("rotSilencio").addEventListener("click", () => {
        if (silencio) { paraSilencio(); return; }
        let resta = 60;
        preparaBip();
        const b = $("rotSilencio");
        b.textContent = `Silêncio… ${resta}s (tocar para parar)`;
        if (cfg("respiracao") !== false) {
            mostraSilencio(resta);
            tela.hidden = false;
            tela.focus?.();
        }
        silencio = setInterval(() => {
            resta--;
            if (resta <= 0) { bip(); paraSilencio(); return; }
            b.textContent = `Silêncio… ${resta}s (tocar para parar)`;
            if (!tela.hidden) mostraSilencio(resta);
        }, 1000);
    });
    tela.tabIndex = -1;
    tela.addEventListener("click", paraSilencio);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !tela.hidden) paraSilencio(); });
    document.addEventListener("evlar:config", mostraTempo);

    document.addEventListener("evlar:leitura", () => { preencheLeitura(); preenchePerguntas(); preencheFim(); });
    document.addEventListener("evlar:mensagem", preencheMensagens);
    document.addEventListener("keydown", (e) => {
        if (!teclaLivre(e) || $("page-roteiro").hidden) return;
        if (e.key === "ArrowRight") { vaiPasso(rot.passo + 1); e.preventDefault(); }
        else if (e.key === "ArrowLeft") { vaiPasso(rot.passo - 1); e.preventDefault(); }
    });
    preenchePerguntas();
    vaiPasso(0);
    window.addEventListener("hashchange", mostraTempo);
    window.addEventListener("popstate", mostraTempo);
})();
