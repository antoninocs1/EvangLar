// EvangLar — mensagens aleatórias de "Minutos de Sabedoria" e "Vida Feliz" e, num quadro com lista de escolha,
// Novo testamento (falas de Jesus e outras passagens) e frases impulsionadoras
// (mesma ideia do widget de mensagens aleatórias). Dados: dados/mensagens.js.
(() => {
    const M = window.MENSAGENS;
    if (!M) return;

    // Até a versão 1.037, falas de Jesus e Novo Testamento eram listas separadas. Agora são uma só ("nt"):
    // primeiro as falas de Jesus, depois as outras passagens. Links, favoritos e escolha antigos continuam valendo.
    // As frases ("impulso") perderam 16 mensagens e foram renumeradas: agora são "frases".
    const RETIRADAS = [8, 11, 28, 40, 43, 44, 47, 48, 49, 58, 61, 62, 91, 93, 94, 101];   // números na lista antiga
    const ANTIGOS = {   // lista antiga → [lista nova, posição nela] (-1: mensagem retirada)
        jesus: (i) => ["nt", i],
        novotestamento: (i) => ["nt", i + 104],
        impulso: (i) => ["frases", RETIRADAS.includes(i + 1) ? -1 : i - RETIRADAS.filter((n) => n <= i).length],
    };
    const atualiza = (id, i) => (Object.hasOwn(ANTIGOS, id) ? ANTIGOS[id](i) : [id, i]);
    try {
        const favs = JSON.parse(localStorage.getItem("evlar.favoritos") || "[]");
        if (favs.some((f) => f.tipo === "msg" && Object.hasOwn(ANTIGOS, f.livro))) {
            localStorage.setItem("evlar.favoritos", JSON.stringify(favs.flatMap((f) => {
                if (f.tipo !== "msg" || !Object.hasOwn(ANTIGOS, f.livro)) return f;
                const [livro, i] = atualiza(f.livro, f.i);
                if (i < 0) return [];   // a frase saiu do app
                const m = M[livro].mensagens[i];
                return m ? { ...f, k: `M:${livro}:${i}`, livro, i, titulo: `${M[livro].titulo} — Mensagem ${m.n}`, sub: m.r || M[livro].autor } : f;
            })));
        }
    } catch { /* sem armazenamento */ }

    const sorteia = (n) => {
        const a = new Uint32Array(1);
        (window.crypto || window.msCrypto).getRandomValues(a);
        return a[0] % n;
    };

    // Mensagem do dia: depende só da data, então é a mesma em todos os aparelhos.
    // O passo não tem divisor comum com o número de mensagens: todas saem uma vez antes de alguma repetir.
    const PASSO = { minutos: 103, vidafeliz: 73, nt: 37, frases: 37 };
    const diaNum = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); };
    const doDia = (id, dia = diaNum()) => (dia * PASSO[id]) % M[id].mensagens.length;

    const quadros = {};
    const atuais = {};
    const livros = {};

    // Vida Feliz é numerada em romanos no livro: mostra também o número decimal.
    const ROM = { M: 1000, CM: 900, D: 500, CD: 400, C: 100, XC: 90, L: 50, XL: 40, X: 10, IX: 9, V: 5, IV: 4, I: 1 };
    const deRomano = (t) => {
        let s = String(t).toUpperCase(), n = 0;
        if (!/^[MDCLXVI]+$/.test(s)) return NaN;
        for (const [r, v] of Object.entries(ROM)) while (s.startsWith(r)) { n += v; s = s.slice(r.length); }
        return s ? NaN : n;
    };
    const ehRomano = (n) => /^[MDCLXVI]+$/.test(String(n));
    const rotulo = (m, i) => (ehRomano(m.n) ? `Mensagem ${m.n} (${i + 1})` : `Mensagem ${m.n || i + 1}`);
    // "200", "CC" ou "cc" → posição na lista (ou -1)
    const posicao = (livro, txt) => {
        const t = String(txt || "").trim();
        if (!t) return -1;
        const n = /^\d+$/.test(t) ? +t : deRomano(t);
        if (!(n >= 1)) return -1;
        const lista = livro.mensagens;
        const i = lista.findIndex((m) => String(m.n).toUpperCase() === t.toUpperCase());
        if (i >= 0) return i;
        return n <= lista.length ? n - 1 : -1;
    };
    // Quadro → livros que ele mostra. Com mais de um, a lista de escolha (.sel-livro) diz qual está na tela.
    const QUADROS = { "msg-minutos": ["minutos"], "msg-vidafeliz": ["vidafeliz"], "msg-frases": ["nt", "frases"] };
    const quadroDe = (id) => Object.keys(QUADROS).find((q) => QUADROS[q].includes(id));
    const guardado = () => { try { return atualiza(localStorage.getItem("evlar.frases"), 0)[0]; } catch { return null; } };
    Object.entries(QUADROS).forEach(([elId, todos]) => {
        const el = document.getElementById(elId);
        const ids = todos.filter((x) => M[x]?.mensagens.length);
        if (!el || !ids.length) return;
        const sel = el.querySelector(".sel-livro");
        let id = sel && ids.includes(guardado()) ? guardado() : ids[0];
        let livro = M[id];
        let anterior = -1;
        const poeLivro = (novo) => {
            id = novo; livro = M[id]; anterior = -1;
            el.dataset.livro = id;
            if (!sel) return;
            sel.value = id;
            el.querySelector(".msg-livro").textContent = livro.titulo;
            el.querySelector(".msg-autor").textContent = livro.autor;
        };
        if (sel) {
            sel.replaceChildren(...ids.map((x) => new Option(`${M[x].titulo} (${M[x].mensagens.length})`, x)));
            poeLivro(id);
        }
        const pilha = [];   // mensagens que já estiveram neste quadro, para o botão "Voltar"
        let naTela = null;
        const volta = el.querySelector(".msg-volta");

        // Selo "Mensagem do dia" quando é ela que está na tela; senão, um botão para abri-la.
        const caixaDia = document.createElement("p");
        caixaDia.className = "msg-dia";
        const selo = document.createElement("span");
        selo.textContent = "Mensagem do dia";
        const abreDia = document.createElement("button");
        abreDia.type = "button";
        abreDia.className = "discreto";
        abreDia.textContent = "Ver a mensagem do dia";
        abreDia.title = "A mesma mensagem para toda a família durante o dia";
        abreDia.addEventListener("click", () => mostrar(doDia(id)));
        caixaDia.append(selo, abreDia);
        el.querySelector(".msg-nav").before(caixaDia);
        const marcaDia = () => { const e = atuais[id] === doDia(id); selo.hidden = !e; abreDia.hidden = e; };

        const mostrar = (escolhida, voltando) => {
            const lista = livro.mensagens;
            let i = Number.isInteger(escolhida) ? escolhida : -1;
            if (i < 0 || i >= lista.length) {
                do { i = sorteia(lista.length); } while (lista.length > 1 && i === anterior);
            }
            anterior = i;
            if (!voltando && naTela && (naTela.id !== id || naTela.i !== i)) {
                pilha.push(naTela);
                if (pilha.length > 50) pilha.shift();
            }
            atuais[id] = i;
            naTela = { id, i };
            if (volta) volta.disabled = !pilha.length;
            const m = lista[i];
            el.querySelector(".msg-num").textContent = rotulo(m, i);
            el.querySelector(".msg-texto").textContent = m.t;
            const poe = (c, t) => { const p = el.querySelector(c); if (p) { p.textContent = t || ""; p.hidden = !t; } };
            poe(".msg-ref", m.r);
            poe(".msg-nota", m.c);
            // início / fim do livro, para quem segue em sequência
            el.querySelector(".msg-ant").disabled = i === 0;
            el.querySelector(".msg-prox").disabled = i === lista.length - 1;
            let aviso = el.querySelector(".msg-limite");
            const txt = i === 0 ? `Início de ${livro.titulo}` : i === lista.length - 1 ? `Fim de ${livro.titulo}` : "";
            if (txt && !aviso) {
                aviso = document.createElement("p");
                aviso.className = "msg-limite";
                el.querySelector(".msg-texto").after(aviso);
            }
            if (aviso) { aviso.textContent = txt; aviso.hidden = !txt; }
            marcaDia();
            el.classList.remove("troca");
            void el.offsetWidth; // reinicia a animação
            el.classList.add("troca");
            document.dispatchEvent(new CustomEvent("evlar:mensagem", { detail: { id, quadro: elId } }));
        };

        el.querySelector(".msg-nova").addEventListener("click", () => mostrar());
        volta?.addEventListener("click", () => { if (!pilha.length) return;
            const v = pilha.pop();
            if (v.id !== id) poeLivro(v.id);
            mostrar(v.i, true);
        });
        sel?.addEventListener("change", () => {
            poeLivro(sel.value);
            try { localStorage.setItem("evlar.frases", id); } catch { /* sem armazenamento */ }
            mostrar(noDia() ? doDia(id) : undefined);
        });
        el.querySelector(".msg-ant").addEventListener("click", () => { if (atuais[id] > 0) mostrar(atuais[id] - 1); });
        el.querySelector(".msg-prox").addEventListener("click", () => {
            if (atuais[id] < livro.mensagens.length - 1) mostrar(atuais[id] + 1);
        });
        const form = el.querySelector(".msg-ir");
        form?.addEventListener("submit", (e) => {
            e.preventDefault();
            const inp = form.querySelector("input");
            const i = posicao(livro, inp.value);
            if (i < 0) {
                window.EVLAR_ACOES?.aviso(`Número não encontrado em ${livro.titulo}: use de 1 a ${livro.mensagens.length}.`);
                inp.select();
                return;
            }
            mostrar(i);
            inp.value = "";
            inp.blur();
        });
        ids.forEach((x) => {
            livros[x] = M[x];
            quadros[x] = (i) => { if (x !== id) poeLivro(x); mostrar(i); };
        });
        const noDia = () => window.EVLAR_CONFIG?.get("mensagemDia");
        mostrar(noDia() ? doDia(id) : undefined);

        // App aberto de um dia para o outro: troca a mensagem do dia, se era ela que estava na tela.
        let dia = diaNum();
        document.addEventListener("visibilitychange", () => {
            if (document.hidden || dia === diaNum()) return;
            const eraDoDia = atuais[id] === doDia(id, dia);
            dia = diaNum();
            if (eraDoDia && noDia()) mostrar(doDia(id)); else marcaDia();
        });
    });

    // usado pela busca (hub/busca.js), favoritos e compartilhar (hub/acoes.js)
    window.EVLAR_MSG = {
        mostrar(id, i) { if (quadros[id]) quadros[id](i); },
        quadro: quadroDe,   // id do elemento em que o livro aparece
        atual(id) {
            const livro = M[id], i = atuais[id];
            if (!livro || !Number.isInteger(i)) return null;
            const m = livro.mensagens[i];
            return { id, i, n: m.n, t: m.t, r: m.r || "", livro: livro.titulo, autor: livro.autor, rotulo: rotulo(m, i) };
        },
        // "minutos-193" / "vidafeliz-200": parte do endereço que abre esta mensagem
        ancora(id) { return Number.isInteger(atuais[id]) ? `${id}-${atuais[id] + 1}` : ""; },
    };

    // Abre as mensagens indicadas no endereço: #minutos-193, #vidafeliz-200, #nt-12, #frases-30 (e os antigos #jesus-12, #novotestamento-7, #impulso-30)
    // ou junto com a leitura: #cap12-5.2&minutos-193&vidafeliz-200 (link do grupo).
    const abrePeloEndereco = () => {
        decodeURIComponent((location.hash || "").slice(1)).split("&").forEach((parte) => {
            const m = parte.match(/^(minutos|vidafeliz|nt|frases|jesus|novotestamento|impulso)-(\d+)$/);
            if (!m) return;
            const [id, i] = atualiza(m[1], +m[2] - 1);
            if (quadros[id] && i >= 0 && i < livros[id].mensagens.length) {
                quadros[id](i);
                // este quadro fica mais abaixo na página: rola até ele
                if (quadroDe(id) === "msg-frases") setTimeout(() => document.getElementById("msg-frases").scrollIntoView({ behavior: "smooth", block: "center" }), 150);
            }
        });
    };
    abrePeloEndereco();
    window.addEventListener("hashchange", abrePeloEndereco);

    document.addEventListener("keydown", (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const tag = (e.target.tagName || "").toLowerCase();
        if (tag === "select" || tag === "input" || tag === "textarea") return;
        if (document.getElementById("page-leitura").hidden) return;
        if (e.key === "/") { e.preventDefault(); document.getElementById("busca")?.focus(); }
        else if ((e.key === "m" || e.key === "M") && quadros.minutos) quadros.minutos();
        else if ((e.key === "v" || e.key === "V") && quadros.vidafeliz) quadros.vidafeliz();
        else if ((e.key === "j" || e.key === "J") && document.getElementById("msg-frases")) document.querySelector("#msg-frases .msg-nova").click();
    });
})();
