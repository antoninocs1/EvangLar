// EvangLar — quadro "Novo testamento" (falas de Jesus e outras passagens) e "Frases impulsionadoras",
// com a lista de escolha. Dados: dados/frases.js. O quadro em si é montado por hub/mensagens.js.
(() => {
    const M = window.MENSAGENS, Q = window.EVLAR_MSG;
    if (!M?.nt || !Q) return;
    const { store, endereco, teclaLivre } = window.EVLAR_UTIL;
    const quadro = document.getElementById("msg-frases");
    if (!quadro) return;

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
        const favs = store.get("favoritos", []);
        if (favs.some((f) => f.tipo === "msg" && Object.hasOwn(ANTIGOS, f.livro))) {
            store.set("favoritos", favs.flatMap((f) => {
                if (f.tipo !== "msg" || !Object.hasOwn(ANTIGOS, f.livro)) return f;
                const [livro, i] = atualiza(f.livro, f.i);
                if (i < 0) return [];   // a frase saiu do app
                const m = M[livro].mensagens[i];
                return m ? { ...f, k: `M:${livro}:${i}`, livro, i, titulo: `${M[livro].titulo} — Mensagem ${m.n}`, sub: m.r || M[livro].autor } : f;
            }));
        }
    } catch { /* favoritos ilegíveis: ficam como estão */ }

    // A lista escolhida (Novo testamento ou frases) fica guardada neste aparelho.
    const guardada = () => { try { return atualiza(localStorage.getItem("evlar.frases"), 0)[0]; } catch { return null; } };
    Q.montaQuadro("msg-frases", ["nt", "frases"], {
        inicial: guardada(),
        aoEscolher(id) { try { localStorage.setItem("evlar.frases", id); } catch { /* sem armazenamento */ } },
    });

    // Abre a mensagem indicada no endereço: #nt-12, #frases-30 (e os antigos #jesus-12, #novotestamento-7, #impulso-30).
    const abrePeloEndereco = () => endereco().split("&").forEach((parte) => {
        const m = parte.match(/^(nt|frases|jesus|novotestamento|impulso)-(\d+)$/);
        if (!m) return;
        const [id, i] = atualiza(m[1], +m[2] - 1);
        if (i < 0 || i >= M[id].mensagens.length) return;
        Q.mostrar(id, i);
        // este quadro fica mais abaixo na página: rola até ele
        setTimeout(() => quadro.scrollIntoView({ behavior: "smooth", block: "center" }), 150);
    });
    abrePeloEndereco();
    window.addEventListener("hashchange", abrePeloEndereco);

    document.addEventListener("keydown", (e) => {
        if (!teclaLivre(e) || document.getElementById("page-leitura").hidden) return;
        if (e.key === "j" || e.key === "J") quadro.querySelector(".msg-nova").click();
    });
})();
