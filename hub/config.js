// EvangLar — página Configurações: chavinhas gerais, fundo que segue a hora do dia,
// transições suaves, tema, letra e cópia de segurança (exportar / importar os dados).
// As vozes (velocidade, voz em português e em francês) são montadas em hub/acoes.js.
(() => {
    const $ = (id) => document.getElementById(id);
    const root = document.documentElement;

    const PADRAO = {
        qualquerMensagem: false,   // Nova Leitura pode abrir a 2ª, 3ª... mensagem do tema
        leituraAbrir: "aleatoria", // ao abrir: "aleatoria" (sorteio) ou "sequencial" (próximo trecho do livro não lido)
        cartaoInicio: false,       // cartão de abertura na tela inicial (hub/meu.js)
        barraCelular: false,       // barra inferior no celular
        mensagemDia: true,         // ao abrir, a mensagem do dia (a mesma em todos os aparelhos) em vez do sorteio
        oracaoHora: true,          // ao abrir, a Oração da Manhã ou a da Noite já escolhida na lista de orações
        fundoDia: true,            // fundo que segue a hora do dia
        animacoes: true,           // transições suaves
        destacarPalavra: true,     // marca a palavra lida em voz alta
        destacarFrase: true,       // marca a frase lida em voz alta
        respiracao: true,          // respiração guiada no minuto de silêncio
        bipSilencio: true,         // um bip suave no fim do minuto de silêncio
        duracao: 30,               // minutos previstos para o encontro (anel do cronômetro)
        vozPt: "", vozFr: "", vozEn: "", vozIt: "",      // nome da voz escolhida ("" = automática)
    };
    const le = () => { try { return JSON.parse(localStorage.getItem("evlar.config") || "{}") || {}; } catch { return {}; } };
    let cfg = { ...PADRAO, ...le() };
    const salva = () => { try { localStorage.setItem("evlar.config", JSON.stringify(cfg)); } catch { /* sem armazenamento */ } };

    const get = (k) => cfg[k];
    function set(k, v) {
        cfg[k] = v;
        salva();
        aplica();
        document.dispatchEvent(new CustomEvent("evlar:config", { detail: { k, v } }));
    }

    // ---------- fundo que segue a hora do dia ----------
    const PERIODOS = { madrugada: "madrugada", manha: "manhã", dia: "dia", entardecer: "entardecer", noite: "noite" };
    const periodo = (h = new Date().getHours()) => (h < 5 ? "madrugada" : h < 11 ? "manha" : h < 16 ? "dia" : h < 19 ? "entardecer" : "noite");
    function aplica() {
        const p = periodo();
        root.dataset.periodo = p;
        root.classList.toggle("fundo-dia", !!cfg.fundoDia);
        root.classList.toggle("sem-anim", !cfg.animacoes);
        root.classList.toggle("com-barra", !!cfg.barraCelular);
        const info = $("cfgFundoInfo");
        if (info) info.textContent = `Tons de amanhecer, dia, entardecer e noite, conforme o relógio. Agora: ${PERIODOS[p]}.`;
    }
    aplica();
    setInterval(aplica, 60 * 1000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) aplica(); });

    // ---------- controles da página ----------
    function desenha() {
        document.querySelectorAll("[data-cfg]").forEach((el) => {
            const v = cfg[el.dataset.cfg];
            if (el.type === "checkbox") el.checked = !!v; else el.value = String(v);
        });
        const tema = $("cfgTema");
        if (tema && window.EVLAR_TEMA) tema.value = window.EVLAR_TEMA.atual();
        let tam = 1.15;
        try { tam = JSON.parse(localStorage.getItem("evlar.tam")) || 1.15; } catch { /* padrão */ }
        const li = $("cfgLetraInfo");
        if (li) li.textContent = `Agora: ${Math.round((tam / 1.15) * 100)}% (o mesmo que A− / A+ abaixo da leitura).`;
        aplica();
    }
    document.querySelectorAll("[data-cfg]").forEach((el) => el.addEventListener("change", () => {
        const k = el.dataset.cfg;
        set(k, el.type === "checkbox" ? el.checked : typeof PADRAO[k] === "number" ? Number(el.value) : el.value);
    }));
    $("cfgTema")?.addEventListener("change", (e) => window.EVLAR_TEMA?.escolhe(e.target.value));
    document.addEventListener("evlar:tema", () => { const t = $("cfgTema"); if (t && window.EVLAR_TEMA) t.value = window.EVLAR_TEMA.atual(); });
    const letra = (id) => { $(id)?.click(); desenha(); };
    $("cfgLetraMenor")?.addEventListener("click", () => letra("btnMenor"));
    $("cfgLetraMaior")?.addEventListener("click", () => letra("btnMaior"));

    $("cfgPadrao")?.addEventListener("click", () => {
        if (!confirm("Voltar todas as configurações ao padrão?\n(Favoritos, histórico e progresso continuam guardados.)")) return;
        cfg = { ...PADRAO };
        salva();
        try { ["evlar.tam", "evlar.voz", "evlar.telaAcesa"].forEach((k) => localStorage.removeItem(k)); } catch { /* indisponível */ }
        window.EVLAR_TEMA?.escolhe("auto");
        location.reload();
    });

    // ---------- cópia de segurança ----------
    const aviso = (m) => (window.EVLAR_ACOES ? window.EVLAR_ACOES.aviso(m) : alert(m));
    $("cfgExportar")?.addEventListener("click", () => {
        const dados = {};
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k && k.startsWith("evlar.")) dados[k] = localStorage.getItem(k);
            }
        } catch { /* sem armazenamento */ }
        const d = new Date();
        const dia = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        const arquivo = { app: "EvangLar", tipo: "copia-de-seguranca", criado: d.toISOString(), dados };
        const url = URL.createObjectURL(new Blob([JSON.stringify(arquivo, null, 1)], { type: "application/json" }));
        const a = document.createElement("a");
        a.href = url; a.download = `evanglar-copia-${dia}.json`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        aviso("Cópia salva. Guarde o arquivo ou mande para o outro aparelho.");
    });
    $("cfgImportar")?.addEventListener("click", () => $("cfgArquivo").click());
    $("cfgArquivo")?.addEventListener("change", async (e) => {
        const f = e.target.files && e.target.files[0];
        e.target.value = "";
        if (!f) return;
        let obj = null;
        try { obj = JSON.parse(await f.text()); } catch { obj = null; }
        if (!obj || obj.app !== "EvangLar" || !obj.dados || typeof obj.dados !== "object") {
            aviso("Este arquivo não é uma cópia do EvangLar.");
            return;
        }
        const quando = obj.criado ? new Date(obj.criado).toLocaleString("pt-BR") : "data desconhecida";
        if (!confirm(`Abrir a cópia de ${quando}?\nOs favoritos, histórico, anotações, progresso e configurações deste aparelho serão substituídos pelos do arquivo.`)) return;
        try {
            Object.keys(localStorage).filter((k) => k.startsWith("evlar.")).forEach((k) => localStorage.removeItem(k));
            Object.entries(obj.dados).forEach(([k, v]) => { if (k.startsWith("evlar.") && typeof v === "string") localStorage.setItem(k, v); });
        } catch {
            aviso("Não foi possível guardar os dados neste navegador.");
            return;
        }
        alert("Cópia aberta. O EvangLar vai recarregar.");
        location.reload();
    });

    window.addEventListener("hashchange", () => { if (location.hash === "#config") desenha(); });
    desenha();

    window.EVLAR_CONFIG = { get, set, PADRAO };
})();
