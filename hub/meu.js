// EvangLar — página "Meu Evangelho" (favoritos, histórico, calendário e lembrete semanal)
// e aviso de "hoje é dia do Evangelho". O roteiro fica em hub/roteiro.js.
(() => {
    const A = window.EVLAR_ACOES;
    if (!A) return;
    const icons = window.EVLAR_ICONS || {};
    const $ = (id) => document.getElementById(id);
    const { store, diaLocal, enderecoApp, duracaoTexto, baixa, irPara } = window.EVLAR_UTIL;
    const { aviso } = A;
    const cfg = (k) => window.EVLAR_CONFIG?.get(k);
    const DIAS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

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
        const prox = ativo(l) ? diaLocal(proximoEncontro(l)) : "";
        const hoje = diaLocal();
        $("calMes").textContent = mesCal.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
        const celulas = ["D", "S", "T", "Q", "Q", "S", "S"].map((d) => {
            const c = document.createElement("span");
            c.className = "cal-sem"; c.textContent = d; c.setAttribute("aria-hidden", "true");
            return c;
        });
        const total = new Date(ano, mes + 1, 0).getDate();
        for (let n = 1; n <= total; n++) {
            const d = new Date(ano, mes, n), dia = diaLocal(d), feito = feitos.has(dia);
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
        const dias = Math.round((new Date(diaLocal()) - new Date(hist[0].dia)) / 86400000);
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
        const p = proximaData(l), dia = diaLocal(p);
        if (dia === diaLocal() && A.historico().some((h) => h.dia === dia)) p.setDate(p.getDate() + 7);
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
        $("lemInfo").textContent = `${[0, 6].includes(Number(l.dia)) ? "Todo" : "Toda"} ${DIAS[l.dia]}, às ${l.hora}. Próximo encontro: ${diaLocal(p) === diaLocal() ? "hoje, " : ""}${p.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}.`;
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
            `DESCRIPTION:Hora do Evangelho no Lar. Abra o EvangLar: ${enderecoApp()}`,
            "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Evangelho no Lar daqui a 15 minutos", "TRIGGER:-PT15M", "END:VALARM",
            "END:VEVENT", "END:VCALENDAR", "",
        ].join("\r\n");
        baixa("evangelho-no-lar.ics", ics, "text/calendar;charset=utf-8");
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
        const feito = A.historico().some((h) => h.dia === diaLocal(hoje));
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
    window.addEventListener("hashchange", () => { if (location.hash === "#meu") desenhaMeu(); });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { mostraFaixa(); agendaNotificacao(); } });
    desenhaMeu();
    mostraFaixa();
    agendaNotificacao();
})();
