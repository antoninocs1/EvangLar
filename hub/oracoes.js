// EvangLar — orações: listas de escolha (tela inicial e roteiro), sugestões de prece em abas, busca,
// oração conforme a hora e links (#salmo-91). Os textos ficam em dados/oracoes.js, dados/roteiro.js e dados/apoio.js;
// os botões ouvir, favoritar, compartilhar e copiar são os de hub/acoes.js.
(() => {
    const A = window.EVLAR_ACOES;
    if (!A) return;
    const $ = (id) => document.getElementById(id);
    const { endereco, enderecoApp, limpa, corta } = window.EVLAR_UTIL;
    const { paraSeFor, montaAcoes, atualizaEstrelas } = A;
    const cfg = (k) => window.EVLAR_CONFIG?.get(k);

    // Sem os números dos versículos (<sup>), para a voz não lê-los.
    function semNumeros(el) {
        const c = el.cloneNode(true);
        c.querySelectorAll("sup").forEach((s) => s.remove());
        return c;
    }
    // Texto de um parágrafo mantendo as quebras de linha dos versos (<br>).
    function textoComQuebras(el) {
        const c = el.cloneNode(true);
        c.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
        return c.textContent.split("\n").map(limpa).filter(Boolean).join("\n");
    }
    function tituloOracao(o) {
        if (o.dataset.titulo) return o.dataset.titulo;
        const s = o.querySelector("summary")?.cloneNode(true);
        if (!s) return "Prece";
        s.querySelector("small")?.remove();
        const t = limpa(s.textContent).replace(/^Encerrar com (o |a (prece )?)?/i, "");
        return t.charAt(0).toUpperCase() + t.slice(1);
    }

    // "Pai Nosso..." no fim de algumas preces: escolhe o Pai Nosso na lista de orações do mesmo passo e rola até ele.
    document.addEventListener("click", (e) => {
        const a = e.target.closest(".ir-oracao");
        if (!a) return;
        e.preventDefault();
        const sel = a.closest(".passo")?.querySelector(".sel-oracao") || $("selOracao");
        escolheOracao(sel, a.dataset.oracao);
    });

    // Sugestões de prece em sub-abas (1, 2, 3...): só uma caixa aparece de cada vez.
    document.querySelectorAll("[data-abas]").forEach((grupo, gi) => {
        const paineis = [...grupo.querySelectorAll(":scope > [data-aba]")];
        const lista = document.createElement("div");
        lista.className = "abas-lista";
        lista.setAttribute("role", "tablist");
        lista.setAttribute("aria-label", grupo.dataset.abas);
        const rot = document.createElement("span");
        rot.className = "abas-rotulo";
        rot.textContent = "Sugestão";
        rot.setAttribute("aria-hidden", "true");
        lista.append(rot);
        const botoes = paineis.map((p, i) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = p.dataset.aba;
            b.id = `aba-${gi}-${i}`;
            b.setAttribute("role", "tab");
            b.setAttribute("aria-label", `Sugestão ${p.dataset.aba}`);
            p.id = `aba-${gi}-${i}-painel`;
            p.setAttribute("role", "tabpanel");
            p.setAttribute("aria-labelledby", b.id);
            b.setAttribute("aria-controls", p.id);
            b.addEventListener("click", () => mostra(i));
            lista.append(b);
            return b;
        });
        function mostra(n) {
            paineis.forEach((p, i) => {
                const on = i === n;
                if (!on && !p.hidden) paraSeFor(p);
                p.hidden = !on;
                botoes[i].setAttribute("aria-selected", String(on));
                botoes[i].tabIndex = on ? 0 : -1;
            });
        }
        grupo.prepend(lista);
        mostra(0);
    });

    // Nome de cada oração no endereço (#salmo-91, #oracao-da-noite, #prece-inicial-sugestao-1), usado no link e nos favoritos.
    // Títulos repetidos (Pai Nosso, Ave Maria) levam também o autor: #pai-nosso-jose-silverio-horta.
    const autorDe = (el) => limpa(el.querySelector(":scope > summary small")?.textContent).replace(/^\(|\)$/g, "");
    const paraSlug = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const fontesOracoes = [...document.querySelectorAll("#oracoes > details, #oracoesExtras > details, .passo [data-abas] > blockquote[data-titulo]")];
    const slugs = new Set();
    // as orações sem autor primeiro, para ficarem com o nome simples
    [...fontesOracoes].sort((a, b) => !!autorDe(a) - !!autorDe(b)).forEach((el) => {
        let s = paraSlug(tituloOracao(el));
        if (slugs.has(s)) s = paraSlug(`${tituloOracao(el)} ${autorDe(el).split(" - ")[0]}`);
        slugs.add(s);
        el.dataset.slug = s;
    });

    // Botões ouvir, favoritar, compartilhar e copiar em cada sugestão de prece (dentro do quadro, logo abaixo do título).
    document.querySelectorAll(".passo blockquote.evangelho[data-titulo]").forEach((o) => {
        o.classList.add("oracao");
        const cont = document.createElement("div");
        cont.className = "acoes acoes-oracao";
        cont.dataset.acoes = "oracao";
        cont.dataset.botoes = "ouvir favorito compartilhar copiar";
        cont.setAttribute("aria-label", "Ações da oração");
        const s = o.querySelector(":scope > summary");
        if (s) s.after(cont); else o.prepend(cont);
    });

    // Cada oração do roteiro (Pai Nosso, Ave Maria, Cáritas, São Francisco, sugestões de prece).
    A.registraAlvo("oracao", (bt) => {
        const o = bt.closest(".oracao");
        const corpo = () => [...o.querySelectorAll("p:not(.ref), li, h4")];
        const titulo = () => tituloOracao(o);
        const ref = () => limpa(o.querySelector(".ref")?.textContent) || o.dataset.ref || "";
        return {
            caixa: o,
            falas: () => [{ el: null, texto: titulo() + "." }, ...corpo().map((el) => ({ el, texto: limpa(textoComQuebras(semNumeros(el))) }))],
            // com várias citações (mensagens de apoio), cada referência vai logo depois do seu trecho
            texto: () => (o.querySelectorAll(".ref").length > 1
                ? [titulo(), ...[...o.querySelectorAll("p, li, h4")].map((el) => (el.matches(".ref") ? "— " : "") + textoComQuebras(el))]
                : [titulo(), ...corpo().map((el) => (el.tagName === "LI" ? "• " : "") + textoComQuebras(el)), ref() ? `— ${ref()}` : ""]).filter(Boolean).join("\n\n"),
            link: () => `${enderecoApp()}#${o.dataset.slug || "roteiro"}`,
            fav: () => (o.dataset.slug ? {
                k: `O:${o.dataset.slug}`, tipo: "oracao", slug: o.dataset.slug, titulo: titulo(), sub: o.dataset.sub || ref() || "Oração",
                trecho: corta(corpo().slice(0, 2).map((el) => textoComQuebras(semNumeros(el))).join(" ")),
            } : null),
            titulo,
        };
    });

    // ---------- orações em listas de escolha (tela inicial, prece inicial e prece final) ----------
    // As listas são montadas com as orações escritas uma vez só no HTML (#oracoes, no roteiro, e #oracoesExtras).
    // Nada aparece até escolher; a escolhida vem numa caixa com ouvir, favoritar, compartilhar e copiar.
    const itensOracoes = (els) => els.filter((el) => el.tagName === "DETAILS").map((el) => {
        const autor = autorDe(el).split(" - ")[0];
        return { grupo: el.dataset.grupo || "Orações", rotulo: tituloOracao(el) + (autor ? ` (${autor})` : ""), el };
    });
    const opcaoOracao = (sel, chave) => [...(sel?.options || [])].find((o) => o.dataset.oracao === chave || o.dataset.slug === chave);
    function escolheOracao(sel, chave) {
        const op = opcaoOracao(sel, chave);
        if (!op) return;
        sel.value = op.value;
        sel.dispatchEvent(new Event("change"));
        const o = sel._caixa.firstElementChild;
        if (!o) return;
        o.scrollIntoView({ behavior: "smooth", block: "center" });
        o.classList.add("achada");
        setTimeout(() => o.classList.remove("achada"), 1600);
    }
    function montaEscolha(sel, caixa, itens, comGrupos) {
        if (!sel || !caixa) return;
        sel._caixa = caixa;
        const fontes = [];
        const grupos = new Map();
        itens.forEach(({ grupo, rotulo, el }) => {
            let g = sel;
            if (comGrupos) {
                g = grupos.get(grupo);
                if (!g) { g = document.createElement("optgroup"); g.label = grupo; grupos.set(grupo, g); sel.append(g); }
            }
            const op = new Option(rotulo, String(fontes.length));
            if (el.dataset.oracao) op.dataset.oracao = el.dataset.oracao;
            op.dataset.slug = el.dataset.slug || "";
            g.append(op);
            fontes.push(el);
        });
        sel.addEventListener("change", () => {
            if (caixa.firstElementChild) paraSeFor(caixa.firstElementChild);
            caixa.replaceChildren();
            const src = sel.value === "" ? null : fontes[+sel.value];
            caixa.hidden = !src;
            if (!src) return;
            const o = document.createElement("article");
            o.className = "oracao oracao-avulsa" + (src.classList.contains("poema") ? " poema" : "");
            o.dataset.titulo = src.dataset.titulo || tituloOracao(src);
            o.dataset.slug = src.dataset.slug || "";
            const acoes = document.createElement("div");
            acoes.className = "acoes acoes-oracao";
            acoes.dataset.acoes = "oracao";
            acoes.dataset.botoes = "ouvir favorito compartilhar copiar";
            acoes.setAttribute("aria-label", "Ações da oração");
            montaAcoes(acoes);
            const h = document.createElement("h3");
            h.textContent = o.dataset.titulo;
            o.append(acoes, h);
            const autor = autorDe(src);
            if (autor) {
                const d = document.createElement("div");
                d.className = "oracao-autor";
                d.textContent = autor;
                o.append(d);
            }
            [...src.children].filter((el) => !el.matches("summary, .acoes")).forEach((el) => o.append(el.cloneNode(true)));
            caixa.append(o);
            atualizaEstrelas();
        });
    }
    const oracoesRoteiro = [...($("oracoes")?.children || [])];
    // Tela inicial: orações do roteiro e as extras; depois as sugestões de prece inicial, vibrações e prece final
    // ("Prece inicial (sugestão 1)" → grupo "Prece inicial para o Evangelho no Lar", "Sugestão 1").
    montaEscolha($("selOracao"), $("oracaoEscolhida"), [
        ...itensOracoes([...oracoesRoteiro, ...($("oracoesExtras")?.children || [])]),
        ...[...document.querySelectorAll(".passo [data-abas] > blockquote[data-titulo]")].map((el) => {
            const m = el.dataset.titulo.match(/^(.*?)\s*\((.*)\)$/);
            const grupo = m ? m[1] : "Preces";
            return { grupo: /^Prece (inicial|final)$/.test(grupo) ? `${grupo} para o Evangelho no Lar` : grupo, rotulo: m ? m[2].charAt(0).toUpperCase() + m[2].slice(1) : el.dataset.titulo, el };
        }),
    ], true);
    // Roteiro (prece inicial e prece final): as orações do roteiro.
    document.querySelectorAll(".passo .sel-oracao").forEach((sel) =>
        montaEscolha(sel, sel.closest("label").nextElementSibling, itensOracoes(oracoesRoteiro)));

    // ---------- busca de orações (acima da lista) ----------
    // Procura no título, no autor e no texto; ignora acentos, e cada palavra digitada vale como começo de palavra.
    (() => {
        const input = $("buscaOracao"), painel = $("achadosOracao"), sel = $("selOracao");
        if (!input || !painel || !sel) return;
        // letra a letra, para as posições serem iguais às do texto original; o que não é letra nem número vira espaço
        const norm = (t) => Array.from(t, (c) => {
            const n = c.normalize("NFD").toLowerCase()[0];
            return (/[a-z0-9]/.test(n) ? n : " ") + " ".repeat(c.length - 1);
        }).join("");
        const acha = (t, p) => (" " + t).indexOf(" " + p);   // posição em t de uma palavra que começa por p
        let itens = null;
        const monta = () => [...sel.options].filter((o) => o.value !== "").map((o) => {
            const el = fontesOracoes.find((f) => f.dataset.slug === o.dataset.slug);
            const grupo = o.parentNode.label || "";
            const titulo = tituloOracao(el), autor = autorDe(el);
            const texto = [...el.querySelectorAll("p:not(.ref), li")].map((p) => limpa(textoComQuebras(semNumeros(p)))).join(" ");
            const ref = limpa(el.querySelector(".ref")?.textContent);
            return { slug: o.dataset.slug, titulo, sub: [grupo, autor.split(" - ")[0]].filter(Boolean).join(" · "), texto,
                nt: norm(titulo).trim(), na: norm(`${titulo} ${autor} ${ref} ${grupo}`), nx: norm(texto) };
        });
        const fecha = () => { painel.hidden = true; painel.replaceChildren(); };
        const cria = (tag, classe, txt) => { const e = document.createElement(tag); e.className = classe; e.textContent = txt; return e; };
        function trecho(it, palavras) {
            const pos = Math.max(0, Math.min(...palavras.map((p) => acha(it.nx, p)).filter((n) => n >= 0)));
            let ini = pos <= 50 ? 0 : it.texto.indexOf(" ", pos - 50) + 1;
            if (ini > pos) ini = pos;
            const p = palavras.find((x) => acha(it.nx, x) === pos);
            const s = cria("span", "res-trecho", (ini ? "…" : "") + it.texto.slice(ini, pos));
            s.append(cria("mark", "", it.texto.slice(pos, pos + p.length)), corta(it.texto.slice(pos + p.length), 90).replace(/^/, /^\s/.test(it.texto.slice(pos + p.length)) ? " " : ""));
            return s;
        }
        function busca() {
            const q = norm(input.value).trim().replace(/\s+/g, " ");
            if (q.length < 2) return fecha();
            itens ??= monta();
            const palavras = q.split(" ");
            const nota = (it) => (it.nt === q ? 0 : it.nt.startsWith(q) ? 1 : palavras.every((p) => acha(it.nt, p) >= 0) ? 2
                : palavras.every((p) => acha(it.na, p) >= 0) ? 3 : palavras.every((p) => acha(it.na, p) >= 0 || acha(it.nx, p) >= 0) ? 4 : 9);
            const achados = itens.map((it) => ({ it, n: nota(it) })).filter((x) => x.n < 9).sort((a, b) => a.n - b.n);
            const info = cria("p", "res-info", !achados.length ? `Nada encontrado para “${input.value.trim()}”.` : achados.length === 1 ? "1 resultado" : `${achados.length} resultados`);
            painel.replaceChildren(info, ...achados.map(({ it, n }) => {
                const b = cria("button", "res-item", "");
                b.type = "button";
                b.append(cria("strong", "res-titulo", it.titulo), cria("span", "res-sub", it.sub));
                if (n === 4) b.append(trecho(it, palavras.filter((p) => acha(it.nx, p) >= 0)));
                b.addEventListener("click", () => { input.value = ""; fecha(); escolheOracao(sel, it.slug); });
                return b;
            }));
            painel.hidden = false;
            painel.scrollTop = 0;
        }
        input.addEventListener("input", busca);
        input.addEventListener("keydown", (e) => {
            if (e.key === "Escape") { input.value = ""; fecha(); }
            else if (e.key === "Enter") { e.preventDefault(); painel.querySelector(".res-item")?.click(); input.blur(); }
        });
    })();

    // Oração conforme a hora (Configurações): deixa aberta a da Manhã (5h às 12h) ou a da Noite (18h às 5h), sem rolar a tela.
    // Quando a pessoa escolhe outra na lista, a escolha dela fica.
    const selInicio = $("selOracao");
    let escolhaPropria = false, trocaAutomatica = false;
    selInicio?.addEventListener("change", () => { if (!trocaAutomatica) escolhaPropria = true; });
    function oracaoDaHora() {
        if (!selInicio || escolhaPropria) return;
        const h = new Date().getHours();
        const slug = !cfg("oracaoHora") ? "" : h >= 5 && h < 12 ? "oracao-da-manha" : h >= 18 || h < 5 ? "oracao-da-noite" : "";
        const valor = (slug && opcaoOracao(selInicio, slug)?.value) || "";
        if (selInicio.value === valor) return;
        trocaAutomatica = true;
        selInicio.value = valor;
        selInicio.dispatchEvent(new Event("change"));
        trocaAutomatica = false;
    }
    oracaoDaHora();
    document.addEventListener("evlar:config", oracaoDaHora);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) oracaoDaHora(); });

    // Abre a oração indicada no endereço (#salmo-91).
    function oracaoPeloEndereco() {
        const slug = endereco().split("&").find((s) => slugs.has(s));
        if (slug) setTimeout(() => escolheOracao(selInicio, slug), 120);
    }
    oracaoPeloEndereco();
    window.addEventListener("hashchange", oracaoPeloEndereco);

    // Mensagens de apoio (página própria, #apoio, e o Significado, no Como fazer): ao fechar a caixa, a voz para.
    const apoios = [...document.querySelectorAll("#page-apoio > .apoio, #apoio-significado")];
    apoios.forEach((el) => el.addEventListener("toggle", () => { if (!el.open) paraSeFor(el); }));

    // usado pela busca (hub/busca.js)
    window.EVLAR_ORACOES = {
        lista: () => [...fontesOracoes, ...apoios].map((el) => ({
            slug: el.dataset.slug, titulo: tituloOracao(el), sub: el.dataset.sub || autorDe(el) || limpa(el.querySelector(".ref")?.textContent),
            livro: apoios.includes(el) ? "Mensagem de apoio" : ({ Salmos: "Salmo", "Mensagens e poemas": "Mensagem" })[el.dataset.grupo] || "Oração",
            texto: [...el.querySelectorAll("p:not(.ref), li, h4")].map((p) => limpa(textoComQuebras(semNumeros(p)))).join(" "),
        })),
        abrir: (slug) => { if (slug.startsWith("apoio-")) location.hash = slug; else escolheOracao(selInicio, slug); },
    };
})();
