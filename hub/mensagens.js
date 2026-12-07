// EvangLar — mensagens aleatórias de "Minutos de Sabedoria" e "Vida Feliz"
// (mesma ideia do widget de mensagens aleatórias). Dados: dados/mensagens.js.
(() => {
    const M = window.MENSAGENS;
    if (!M) return;

    const sorteia = (n) => {
        const a = new Uint32Array(1);
        (window.crypto || window.msCrypto).getRandomValues(a);
        return a[0] % n;
    };

    const quadros = {};
    const atuais = {};
    Object.entries({ minutos: "msg-minutos", vidafeliz: "msg-vidafeliz" }).forEach(([id, elId]) => {
        const el = document.getElementById(elId);
        const livro = M[id];
        if (!el || !livro || !livro.mensagens.length) return;
        let anterior = -1;

        const mostrar = (escolhida) => {
            const lista = livro.mensagens;
            let i = Number.isInteger(escolhida) ? escolhida : -1;
            if (i < 0 || i >= lista.length) {
                do { i = sorteia(lista.length); } while (lista.length > 1 && i === anterior);
            }
            anterior = i;
            atuais[id] = i;
            const m = lista[i];
            el.querySelector(".msg-num").textContent = m.n ? `Mensagem ${m.n}` : "";
            el.querySelector(".msg-texto").textContent = m.t;
            el.classList.remove("troca");
            void el.offsetWidth; // reinicia a animação
            el.classList.add("troca");
            document.dispatchEvent(new CustomEvent("evlar:mensagem", { detail: { id } }));
        };

        el.querySelector(".msg-nova").addEventListener("click", () => mostrar());
        quadros[id] = mostrar;
        mostrar();
    });

    // usado pela busca (hub/busca.js)
    window.EVLAR_MSG = {
        mostrar(id, i) { if (quadros[id]) quadros[id](i); },
        atual(id) {
            const livro = M[id], i = atuais[id];
            if (!livro || !Number.isInteger(i)) return null;
            const m = livro.mensagens[i];
            return { id, i, n: m.n, t: m.t, livro: livro.titulo, autor: livro.autor };
        },
    };

    document.addEventListener("keydown", (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const tag = (e.target.tagName || "").toLowerCase();
        if (tag === "select" || tag === "input" || tag === "textarea") return;
        if (document.getElementById("page-leitura").hidden) return;
        if (e.key === "/") { e.preventDefault(); document.getElementById("busca")?.focus(); }
        else if ((e.key === "m" || e.key === "M") && quadros.minutos) quadros.minutos();
        else if ((e.key === "v" || e.key === "V") && quadros.vidafeliz) quadros.vidafeliz();
    });
})();
