// EvangLar — caixa de busca: procura nas leituras do Evangelho, em Minutos de Sabedoria, em Vida Feliz,
// nas falas de Jesus, no Novo Testamento, nas frases impulsionadoras e nas orações e salmos.
// Ignora acentos e maiúsculas; com várias palavras, mostra o que tiver todas elas.
(() => {
    const $ = (id) => document.getElementById(id);
    const input = $("busca");
    const painel = $("resultados");
    if (!input || !painel) return;

    const MAX = 40;
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    // Normaliza caractere a caractere para manter as posições iguais às do texto original.
    const norm = (t) => Array.from(t, (c) => (c.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()[0] || c)).join("");
    const limpa = (t) => t.replace(/⟨\d+⟩/g, "");

    // ---------- índice (montado na primeira busca) ----------
    let indice = null;
    const montaIndice = () => {
        indice = [];
        const L = window.EVLAR_LEITURA;
        if (L) {
            L.secoes.forEach((s) => {
                s.sec.blocos.forEach((b, bi) => {
                    const titulo = limpa(s.sec.titulo);
                    const texto = b.paras.map((p) => limpa(p.x)).join(" ");
                    const autor = s.sec.blocos.length > 1 && b.autor ? ` · ${b.autor}` : "";
                    indice.push({
                        tipo: "ev", id: s.id, bloco: bi, livro: s.cap.id === "cap28" ? "Prece Espírita" : "Evangelho",
                        titulo: titulo + autor, sub: s.cap.num ? `${s.cap.rotulo} – ${s.cap.titulo}` : s.cap.rotulo,
                        texto, nt: norm(titulo + " " + texto), ntit: norm(titulo),
                    });
                });
            });
        }
        const M = window.MENSAGENS || {};
        Object.entries(M).forEach(([id, l]) => l.mensagens.forEach((m, i) => {
            indice.push({ tipo: "msg", id, i, livro: l.titulo, titulo: `${l.titulo} — ${/\d/.test(m.r || "") ? m.r : `Mensagem ${m.n}`}`, sub: m.r || l.autor, texto: m.t, nt: norm(`${m.t} ${m.r || ""}`), ntit: norm(m.r || "") });
        }));
        (window.EVLAR_ORACOES?.lista() || []).forEach((o) => {
            indice.push({ tipo: "oracao", id: o.slug, livro: o.livro, titulo: o.titulo, sub: o.sub, texto: o.texto, nt: norm(o.titulo + " " + o.texto), ntit: norm(o.titulo) });
        });
    };

    const trecho = (item, palavras, q) => {
        const nt = norm(item.texto);
        // a frase inteira tem prioridade; palavras soltas só com 3 letras ou mais
        const fraseInteira = palavras.length > 1 && nt.includes(q);
        const alvo = fraseInteira ? [q] : (palavras.filter((p) => p.length >= 3).length ? palavras.filter((p) => p.length >= 3) : palavras);
        palavras = alvo;
        let pos = -1;
        for (const p of palavras) { pos = nt.indexOf(p); if (pos >= 0) break; }
        if (pos < 0) pos = 0;
        const ini = Math.max(0, pos - 70);
        const fim = Math.min(item.texto.length, pos + 170);
        let t = esc(item.texto.slice(ini, fim));
        // marca as palavras encontradas (comparando sem acentos)
        const base = norm(item.texto.slice(ini, fim));
        const marcas = [];
        palavras.forEach((p) => { let k = base.indexOf(p); while (k >= 0) { marcas.push([k, k + p.length]); k = base.indexOf(p, k + p.length); } });
        if (marcas.length) {
            marcas.sort((a, b) => a[0] - b[0]);
            const orig = item.texto.slice(ini, fim);
            let out = "", c = 0;
            marcas.forEach(([a, b]) => { if (a < c) return; out += esc(orig.slice(c, a)) + "<mark>" + esc(orig.slice(a, b)) + "</mark>"; c = b; });
            t = out + esc(orig.slice(c));
        }
        return (ini > 0 ? "…" : "") + t + (fim < item.texto.length ? "…" : "");
    };

    let achados = [];
    const pesquisa = () => {
        const q = norm(input.value.trim());
        const palavras = q.split(/\s+/).filter((p) => p.length >= 2);
        if (q.length < 3 || !palavras.length) { painel.hidden = true; painel.innerHTML = ""; return; }
        if (!indice) montaIndice();
        achados = indice.filter((it) => palavras.every((p) => it.nt.includes(p)));
        // título primeiro, depois a frase inteira, depois o resto
        const peso = (it) => (palavras.every((p) => it.ntit.includes(p)) ? 0 : it.nt.includes(q) ? 1 : 2);
        achados.sort((a, b) => peso(a) - peso(b));

        if (!achados.length) {
            painel.innerHTML = `<p class="res-info">Nada encontrado para “${esc(input.value.trim())}”.</p>`;
            painel.hidden = false;
            return;
        }
        const total = achados.length;
        const html = achados.slice(0, MAX).map((it, k) => `
            <button type="button" class="res-item" data-k="${k}">
                <span class="res-topo"><span class="selo">${esc(it.livro)}</span><span class="res-sub">${esc(it.sub)}</span></span>
                <strong class="res-titulo">${esc(it.titulo)}</strong>
                <span class="res-trecho">${trecho(it, palavras, q)}</span>
            </button>`).join("");
        painel.innerHTML = `<p class="res-info">${total === 1 ? "1 resultado" : `${total} resultados`}${total > MAX ? ` (mostrando ${MAX})` : ""} <button type="button" class="discreto" id="res-fechar">fechar</button></p>${html}`;
        painel.hidden = false;
    };

    let t = 0;
    input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(pesquisa, 220); });
    input.addEventListener("keydown", (e) => {
        if (e.key === "Escape") { input.value = ""; pesquisa(); input.blur(); }
        else if (e.key === "Enter") { e.preventDefault(); clearTimeout(t); pesquisa(); painel.querySelector(".res-item")?.focus(); }
    });

    painel.addEventListener("click", (e) => {
        if (e.target.closest("#res-fechar")) { painel.hidden = true; return; }
        const bt = e.target.closest(".res-item");
        if (!bt) return;
        const it = achados[+bt.dataset.k];
        if (!it) return;
        painel.hidden = true;
        if (it.tipo === "ev") {
            window.EVLAR_LEITURA?.abrir(it.id, it.bloco);
            $("leitura").scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (it.tipo === "oracao") {
            window.EVLAR_ORACOES?.abrir(it.id);
        } else {
            window.EVLAR_MSG?.mostrar(it.id, it.i);
            const card = $(window.EVLAR_MSG?.quadro(it.id));
            card?.scrollIntoView({ behavior: "smooth", block: "center" });
            card?.classList.add("achada");
            setTimeout(() => card?.classList.remove("achada"), 1600);
        }
    });

    // reabre os resultados ao voltar para a caixa
    input.addEventListener("focus", () => { if (painel.innerHTML && input.value.trim().length >= 3) painel.hidden = false; });
})();
