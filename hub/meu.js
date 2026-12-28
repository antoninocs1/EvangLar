// EvangLar — roteiro guiado do Evangelho no Lar, página "Meu Evangelho"
// (favoritos, histórico e lembrete semanal) e aviso de "hoje é dia do Evangelho".
(() => {
    const A = window.EVLAR_ACOES;
    if (!A) return;
    const icons = window.EVLAR_ICONS || {};
    const $ = (id) => document.getElementById(id);
    const { store, aviso } = A;
    const DIAS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
    const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    const duracaoTexto = (s) => { const m = Math.round(s / 60); return m < 1 ? "menos de 1 minuto" : m === 1 ? "1 minuto" : `${m} minutos`; };

    // Leva para a página da leitura e rola até um elemento.
    function irPara(hash, elId) {
        if (location.hash !== "#" + hash) location.hash = hash;
        setTimeout(() => $(elId)?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    }

    // =================== roteiro ===================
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

    const cfg = (k) => window.EVLAR_CONFIG?.get(k);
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
        if (e.ctrlKey || e.metaKey || e.altKey || $("page-roteiro").hidden) return;
        const tag = (e.target.tagName || "").toLowerCase();
        if (tag === "select" || tag === "input" || tag === "textarea") return;
        if (e.key === "ArrowRight") { vaiPasso(rot.passo + 1); e.preventDefault(); }
        else if (e.key === "ArrowLeft") { vaiPasso(rot.passo - 1); e.preventDefault(); }
    });
    preenchePerguntas();
    vaiPasso(0);

    // =================== Meu Evangelho: favoritos ===================
    function itemLista({ titulo, sub, trecho, abrir, remover, rotuloRemover }) {
        const li = document.createElement("li");
        li.className = "item-lista";
        const b = document.createElement("button");
        b.type = "button"; b.className = "item-abrir";
        const t = document.createElement("span"); t.className = "item-titulo"; t.textContent = titulo; b.appendChild(t);
        if (sub) { const s = document.createElement("span"); s.className = "item-sub"; s.textContent = sub; b.appendChild(s); }
        if (trecho) { const s = document.createElement("span"); s.className = "item-trecho"; s.textContent = trecho; b.appendChild(s); }
        b.addEventListener("click", abrir);
        const x = document.createElement("button");
        x.type = "button"; x.className = "item-remover"; x.innerHTML = icons.x || "×";
        x.title = rotuloRemover; x.setAttribute("aria-label", rotuloRemover);
        x.addEventListener("click", remover);
        li.append(b, x);
        return li;
    }
    function abreLeitura(id, bloco) { irPara(bloco ? `${id}.${bloco}` : id, "leitura"); }
    function abreMensagem(livro, i) {
        irPara("mensagens", window.EVLAR_MSG?.quadro(livro) || "mensagens");
        window.EVLAR_MSG?.mostrar(livro, i);
    }

    function desenhaFavoritos() {
        const lista = A.favoritos();
        const ul = $("favLista");
        ul.replaceChildren(...lista.map((f) => itemLista({
            titulo: f.titulo, sub: f.tipo === "leitura" ? `${f.sub}` : f.sub, trecho: f.trecho,
            abrir: () => (f.tipo === "oracao" ? (location.hash = f.slug) : f.tipo === "leitura" ? abreLeitura(f.id, f.bloco) : abreMensagem(f.livro, f.i)),
            remover: () => A.removeFav(f.k), rotuloRemover: "Tirar dos favoritos",
        })));
        $("favVazio").hidden = lista.length > 0;
        $("favCont").textContent = lista.length ? `(${lista.length})` : "";
    }

    // =================== Meu Evangelho: histórico ===================
    const NOTAS = [["participantes", "Quem participou"], ["reflexao", "O que refletimos"], ["oramos", "Por quem oramos"]];
    // Anotações de um encontro: o texto e o botão Anotar / Editar, que troca o texto por um formulário.
    function notasDoEncontro(h) {
        const caixa = document.createElement("div");
        caixa.className = "hist-notas";
        const botao = (texto, classe, type = "button") => {
            const b = document.createElement("button");
            b.type = type; b.className = classe; b.textContent = texto;
            return b;
        };
        const ver = () => {
            const tem = NOTAS.filter(([k]) => h[k]);
            const editar = botao(tem.length ? "Editar anotações" : "Anotar", "discreto");
            editar.addEventListener("click", form);
            caixa.replaceChildren(...tem.map(([k, rotulo]) => {
                const p = document.createElement("p"), s = document.createElement("strong");
                s.textContent = `${rotulo}: `;
                p.append(s, h[k]);
                return p;
            }), editar);
        };
        const form = () => {
            const f = document.createElement("form");
            const campos = NOTAS.map(([k, rotulo]) => {
                const l = document.createElement("label"), s = document.createElement("span"), t = document.createElement("textarea");
                l.className = "campo-nota"; s.textContent = rotulo; t.rows = k === "reflexao" ? 3 : 1; t.name = k; t.value = h[k] || "";
                l.append(s, t);
                return l;
            });
            const linha = document.createElement("div");
            linha.className = "botoes-linha";
            const cancelar = botao("Cancelar", "");
            cancelar.addEventListener("click", ver);
            linha.append(botao("Salvar", "principal", "submit"), cancelar);
            f.append(...campos, linha);
            f.addEventListener("submit", (e) => {
                e.preventDefault();
                A.anotaHist(h.quando, Object.fromEntries(NOTAS.map(([k]) => [k, f.elements[k].value])));
                aviso("Anotações guardadas.");
            });
            caixa.replaceChildren(f);
            f.elements[0].focus();
        };
        ver();
        return caixa;
    }

    // ---------- calendário dos encontros ----------
    const hojeCal = new Date();
    let mesCal = new Date(hojeCal.getFullYear(), hojeCal.getMonth(), 1);
    function desenhaCalendario() {
        const ano = mesCal.getFullYear(), mes = mesCal.getMonth();
        const feitos = new Set(A.historico().map((h) => h.dia));
        const l = lembrete();
        const prox = ativo(l) ? A.diaLocal(proximoEncontro(l)) : "";
        const hoje = A.diaLocal();
        $("calMes").textContent = mesCal.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
        const celulas = ["D", "S", "T", "Q", "Q", "S", "S"].map((d) => {
            const c = document.createElement("span");
            c.className = "cal-sem"; c.textContent = d; c.setAttribute("aria-hidden", "true");
            return c;
        });
        const total = new Date(ano, mes + 1, 0).getDate();
        for (let n = 1; n <= total; n++) {
            const d = new Date(ano, mes, n), dia = A.diaLocal(d), feito = feitos.has(dia);
            const c = document.createElement(feito ? "button" : "span");
            c.className = "cal-dia"; c.textContent = String(n);
            if (n === 1) c.style.gridColumnStart = String(d.getDay() + 1);
            if (dia === hoje) { c.classList.add("hoje"); c.setAttribute("aria-current", "date"); }
            if (dia === prox) { c.classList.add("previsto"); c.title = "Próximo encontro"; }
            if (feito) {
                c.type = "button"; c.classList.add("feito"); c.title = "Ver este encontro";
                c.setAttribute("aria-label", `${d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}: encontro realizado, ver no histórico`);
                c.addEventListener("click", () => {
                    const li = $("histLista").querySelector(`[data-dia="${dia}"]`);
                    if (!li) return;
                    li.scrollIntoView({ behavior: "smooth", block: "center" });
                    li.classList.add("achada");
                    setTimeout(() => li.classList.remove("achada"), 2500);
                });
            }
            celulas.push(c);
        }
        $("calGrade").replaceChildren(...celulas);
    }
    const mudaMes = (n) => { mesCal = new Date(mesCal.getFullYear(), mesCal.getMonth() + n, 1); desenhaCalendario(); };
    $("calAnt").addEventListener("click", () => mudaMes(-1));
    $("calProx").addEventListener("click", () => mudaMes(1));

    function desenhaHistorico() {
        const hist = A.historico();
        $("histLista").replaceChildren(...hist.map((h) => {
            const data = new Date(h.quando).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
            const partes = [];
            if (h.leitura) partes.push(h.leitura.titulo);
            h.mensagens.forEach((m) => partes.push(m.titulo));
            const li = itemLista({
                titulo: data.charAt(0).toUpperCase() + data.slice(1),
                sub: (h.leitura ? h.leitura.capitulo : "") + (h.duracao ? ` · ${duracaoTexto(h.duracao)}` : ""),
                trecho: partes.join(" · "),
                abrir: () => (h.leitura ? abreLeitura(h.leitura.id, h.leitura.bloco) : null),
                remover: () => { if (confirm("Apagar este registro do histórico?")) A.removeHist(h.quando); },
                rotuloRemover: "Apagar este registro",
            });
            li.classList.add("item-hist");
            li.dataset.dia = h.dia;
            li.append(notasDoEncontro(h));
            return li;
        }));
        $("histVazio").hidden = hist.length > 0;
        $("histLimpar").hidden = !hist.length;
        if (!hist.length) { $("histResumo").textContent = ""; return; }
        const ult = new Date(hist[0].quando);
        const dias = Math.round((new Date(A.diaLocal()) - new Date(hist[0].dia)) / 86400000);
        const quando = dias === 0 ? "hoje" : dias === 1 ? "ontem" : `há ${dias} dias`;
        $("histResumo").textContent = `${hist.length} ${hist.length === 1 ? "encontro registrado" : "encontros registrados"} · o último foi ${quando} (${ult.toLocaleDateString("pt-BR")}).`;
    }
    $("histRegistrar").addEventListener("click", () => A.registrar());
    $("histLimpar").addEventListener("click", () => { if (confirm("Apagar todo o histórico deste aparelho?")) A.limpaHist(); });

    // =================== lembrete semanal ===================
    const lemDia = $("lemDia"), lemHora = $("lemHora"), lemAvisar = $("lemAvisar");
    DIAS.forEach((d, i) => {
        const o = document.createElement("option");
        o.value = String(i); o.textContent = d.charAt(0).toUpperCase() + d.slice(1);
        lemDia.appendChild(o);
    });
    const lembrete = () => store.get("lembrete", { dia: "", hora: "20:00", avisar: false });
    const ativo = (l) => l.dia !== "" && l.dia !== null && l.dia !== undefined;

    function proximaData(l) {
        const [h, m] = l.hora.split(":").map(Number);
        const d = new Date();
        d.setHours(h, m, 0, 0);
        let soma = (Number(l.dia) - d.getDay() + 7) % 7;
        if (soma === 0 && d < new Date()) soma = 7;
        d.setDate(d.getDate() + soma);
        return d;
    }

    // Como proximaData, mas se o encontro de hoje já foi registrado passa para a semana seguinte.
    function proximoEncontro(l) {
        const p = proximaData(l), dia = A.diaLocal(p);
        if (dia === A.diaLocal() && A.historico().some((h) => h.dia === dia)) p.setDate(p.getDate() + 7);
        return p;
    }

    function desenhaLembrete() {
        const l = lembrete();
        lemDia.value = ativo(l) ? String(l.dia) : "";
        lemHora.value = l.hora;
        lemAvisar.checked = !!l.avisar;
        const notifOk = "Notification" in window;
        lemAvisar.closest("label").hidden = !notifOk;
        $("lemAgenda").disabled = !ativo(l);
        if (!ativo(l)) { $("lemInfo").textContent = "Escolha o dia da semana para ligar o lembrete."; return; }
        const p = proximaData(l);
        $("lemInfo").textContent = `${[0, 6].includes(Number(l.dia)) ? "Todo" : "Toda"} ${DIAS[l.dia]}, às ${l.hora}. Próximo encontro: ${A.diaLocal(p) === A.diaLocal() ? "hoje, " : ""}${p.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}.`;
    }
    async function salvaLembrete() {
        const l = { dia: lemDia.value, hora: lemHora.value || "20:00", avisar: lemAvisar.checked };
        if (l.avisar && "Notification" in window && Notification.permission !== "granted") {
            const r = await Notification.requestPermission().catch(() => "denied");
            if (r !== "granted") { l.avisar = false; aviso("Sem permissão para notificações. Use “Adicionar à agenda”."); }
        }
        store.set("lembrete", l);
        desenhaLembrete();
        desenhaCalendario();
        agendaNotificacao();
        mostraFaixa();
    }
    [lemDia, lemHora, lemAvisar].forEach((el) => el.addEventListener("change", salvaLembrete));

    // Arquivo .ics: um evento semanal com alarme, aceito pela agenda do Android, iPhone e Outlook.
    $("lemAgenda").addEventListener("click", () => {
        const l = lembrete();
        if (!ativo(l)) return;
        const p = proximaData(l);
        const dois = (n) => String(n).padStart(2, "0");
        const fmt = (d) => `${d.getFullYear()}${dois(d.getMonth() + 1)}${dois(d.getDate())}T${dois(d.getHours())}${dois(d.getMinutes())}00`;
        const agora = new Date();
        const utc = `${agora.getUTCFullYear()}${dois(agora.getUTCMonth() + 1)}${dois(agora.getUTCDate())}T${dois(agora.getUTCHours())}${dois(agora.getUTCMinutes())}00Z`;
        const ics = [
            "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//EvangLar//Lembrete//PT-BR", "CALSCALE:GREGORIAN",
            "BEGIN:VEVENT", `UID:evanglar-lembrete-${utc}@evanglar`, `DTSTAMP:${utc}`,
            `DTSTART:${fmt(p)}`, "DURATION:PT1H", `RRULE:FREQ=WEEKLY;BYDAY=${["SU", "MO", "TU", "WE", "TH", "FR", "SA"][l.dia]}`,
            "SUMMARY:Evangelho no Lar",
            `DESCRIPTION:Hora do Evangelho no Lar. Abra o EvangLar: ${A.enderecoApp()}`,
            "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Evangelho no Lar daqui a 15 minutos", "TRIGGER:-PT15M", "END:VALARM",
            "END:VEVENT", "END:VCALENDAR", "",
        ].join("\r\n");
        const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
        const a = document.createElement("a");
        a.href = url; a.download = "evangelho-no-lar.ics";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        aviso("Abra o arquivo baixado para adicionar o lembrete à agenda.");
    });

    // Notificação na hora marcada (funciona com o EvangLar aberto ou em segundo plano).
    let tNotif = 0;
    function agendaNotificacao() {
        clearTimeout(tNotif);
        const l = lembrete();
        if (!ativo(l) || !l.avisar || !("Notification" in window) || Notification.permission !== "granted") return;
        const falta = proximaData(l) - Date.now();
        if (falta > 24 * 3600 * 1000) return;
        tNotif = setTimeout(async () => {
            const titulo = "Evangelho no Lar", corpo = "Chegou a hora do nosso Evangelho no Lar. Paz no lar!";
            try {
                const reg = location.protocol !== "file:" && "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : null;
                if (reg) reg.showNotification(titulo, { body: corpo, icon: "assets/icons/icon-192.png", tag: "evanglar-lembrete" });
                else new Notification(titulo, { body: corpo, icon: "assets/icons/icon-192.png" });
            } catch { /* sem notificação */ }
            mostraFaixa();
        }, falta);
    }

    // Cartão de abertura (Configurações): saudação, próximo encontro e o último registrado.
    function desenhaCartao(l, hoje, feito, ehHoje) {
        const h = hoje.getHours();
        $("cartaoSaudacao").textContent = `${h >= 5 && h < 12 ? "Bom dia" : h >= 12 && h < 18 ? "Boa tarde" : "Boa noite"}! Paz neste lar.`;
        const prox = ativo(l) ? proximoEncontro(l).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }) : "";
        $("cartaoProximo").textContent = ehHoje ? `Hoje é dia do Evangelho no Lar, às ${l.hora}.`
            : prox ? `${feito ? "O encontro de hoje já foi registrado. " : ""}Próximo encontro: ${prox}, às ${l.hora}.`
            : feito ? "O encontro de hoje já foi registrado." : "Reserve um dia e um horário da semana para o Evangelho no Lar.";
        const ult = A.historico()[0];
        $("cartaoUltimo").hidden = !ult || feito;
        if (ult) $("cartaoUltimo").textContent = `Último encontro: ${new Date(ult.quando).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" })}.`;
        $("cartaoDia").hidden = ativo(l);
    }

    // Faixa na página da leitura: "Hoje é dia do Evangelho no Lar".
    function mostraFaixa() {
        const l = lembrete();
        const hoje = new Date();
        const feito = A.historico().some((h) => h.dia === A.diaLocal(hoje));
        const faixa = $("avisoLembrete");
        const ehHoje = ativo(l) && Number(l.dia) === hoje.getDay() && !feito;
        const cartao = !!cfg("cartaoInicio");
        faixa.hidden = !ehHoje || cartao;                     // com o cartão de abertura, o aviso já vem nele
        $("cartaoInicio").hidden = !cartao;
        if (cartao) desenhaCartao(l, hoje, feito, ehHoje);
        if (!faixa.hidden) $("avisoLembreteTexto").textContent = `Hoje é dia do Evangelho no Lar, às ${l.hora}.`;
    }
    $("avisoLembreteIr").addEventListener("click", () => { location.hash = "roteiro"; });

    // =================== início ===================
    const desenhaMeu = () => { desenhaFavoritos(); desenhaHistorico(); desenhaLembrete(); desenhaCalendario(); };
    document.addEventListener("evlar:favoritos", desenhaFavoritos);
    document.addEventListener("evlar:historico", () => { desenhaHistorico(); desenhaCalendario(); mostraFaixa(); });
    document.addEventListener("evlar:config", mostraFaixa);
    window.addEventListener("hashchange", () => { mostraTempo(); if (location.hash === "#meu") desenhaMeu(); });
    window.addEventListener("popstate", mostraTempo);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { mostraFaixa(); agendaNotificacao(); } });
    desenhaMeu();
    mostraFaixa();
    agendaNotificacao();
})();
