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
        A.registrar(segundos());
        reinicia();
        location.hash = "meu";
    });
    $("rotRecomecar").addEventListener("click", () => { if (confirm("Recomeçar o roteiro e zerar o cronômetro?")) reinicia(); });

    // botões dentro dos passos
    document.querySelectorAll("[data-rot]").forEach((b) => b.addEventListener("click", () => {
        const acao = b.dataset.rot;
        if (acao === "abrir-leitura") irPara("leitura", "leitura");
        else if (acao === "nova-leitura") { $("btnSortear").click(); aviso("Nova leitura aberta."); }
        else if (acao === "ver-mensagens") irPara("mensagens", "mensagens");
        else if (acao === "msg-minutos" || acao === "msg-vidafeliz") window.EVLAR_MSG?.mostrar(acao.slice(4));
    }));
    $("rotPillVoltar").addEventListener("click", () => { location.hash = "roteiro"; });

    // minuto de silêncio nas vibrações
    let silencio = 0;
    function sininho() {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            [0, 0.5].forEach((d) => {
                const o = ctx.createOscillator(), g = ctx.createGain();
                o.type = "sine"; o.frequency.value = 660;
                g.gain.setValueAtTime(0.0001, ctx.currentTime + d);
                g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + d + 0.03);
                g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + d + 1.4);
                o.connect(g).connect(ctx.destination);
                o.start(ctx.currentTime + d); o.stop(ctx.currentTime + d + 1.5);
            });
            setTimeout(() => ctx.close(), 2500);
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
        $("rotSilencio").textContent = "Iniciar 1 minuto de silêncio";
        if (!tela.hidden) { tela.hidden = true; $("rotSilencio").focus?.(); }
    }
    $("rotSilencio").addEventListener("click", () => {
        if (silencio) { paraSilencio(); return; }
        let resta = 60;
        const b = $("rotSilencio");
        b.textContent = `Silêncio… ${resta}s (tocar para parar)`;
        if (cfg("respiracao") !== false) {
            mostraSilencio(resta);
            tela.hidden = false;
            tela.focus?.();
        }
        silencio = setInterval(() => {
            resta--;
            if (resta <= 0) { paraSilencio(); sininho(); return; }
            b.textContent = `Silêncio… ${resta}s (tocar para parar)`;
            if (!tela.hidden) mostraSilencio(resta);
        }, 1000);
    });
    tela.tabIndex = -1;
    tela.addEventListener("click", paraSilencio);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !tela.hidden) paraSilencio(); });
    document.addEventListener("evlar:config", mostraTempo);

    document.addEventListener("evlar:leitura", () => { preencheLeitura(); preencheFim(); });
    document.addEventListener("evlar:mensagem", preencheMensagens);
    document.addEventListener("keydown", (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || $("page-roteiro").hidden) return;
        const tag = (e.target.tagName || "").toLowerCase();
        if (tag === "select" || tag === "input" || tag === "textarea") return;
        if (e.key === "ArrowRight") { vaiPasso(rot.passo + 1); e.preventDefault(); }
        else if (e.key === "ArrowLeft") { vaiPasso(rot.passo - 1); e.preventDefault(); }
    });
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
    function desenhaHistorico() {
        const hist = A.historico();
        $("histLista").replaceChildren(...hist.map((h) => {
            const data = new Date(h.quando).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
            const partes = [];
            if (h.leitura) partes.push(h.leitura.titulo);
            h.mensagens.forEach((m) => partes.push(m.titulo));
            return itemLista({
                titulo: data.charAt(0).toUpperCase() + data.slice(1),
                sub: (h.leitura ? h.leitura.capitulo : "") + (h.duracao ? ` · ${duracaoTexto(h.duracao)}` : ""),
                trecho: partes.join(" · "),
                abrir: () => (h.leitura ? abreLeitura(h.leitura.id, h.leitura.bloco) : null),
                remover: () => { if (confirm("Apagar este registro do histórico?")) A.removeHist(h.quando); },
                rotuloRemover: "Apagar este registro",
            });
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

    // Faixa na página da leitura: "Hoje é dia do Evangelho no Lar".
    function mostraFaixa() {
        const l = lembrete();
        const hoje = new Date();
        const feito = A.historico().some((h) => h.dia === A.diaLocal(hoje));
        const faixa = $("avisoLembrete");
        faixa.hidden = !ativo(l) || Number(l.dia) !== hoje.getDay() || feito;
        if (!faixa.hidden) $("avisoLembreteTexto").textContent = `Hoje é dia do Evangelho no Lar, às ${l.hora}.`;
    }
    $("avisoLembreteIr").addEventListener("click", () => { location.hash = "roteiro"; });

    // =================== início ===================
    const desenhaMeu = () => { desenhaFavoritos(); desenhaHistorico(); desenhaLembrete(); };
    document.addEventListener("evlar:favoritos", desenhaFavoritos);
    document.addEventListener("evlar:historico", () => { desenhaHistorico(); mostraFaixa(); });
    window.addEventListener("hashchange", () => { mostraTempo(); if (location.hash === "#meu") desenhaMeu(); });
    window.addEventListener("popstate", mostraTempo);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { mostraFaixa(); agendaNotificacao(); } });
    desenhaMeu();
    mostraFaixa();
    agendaNotificacao();
})();
