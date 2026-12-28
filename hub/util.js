// EvangLar — funções usadas por vários módulos (carregado antes dos outros arquivos de hub/).
(() => {
    // Dados guardados neste aparelho, com o prefixo "evlar." (pode falhar em alguns navegadores).
    const store = {
        get(k, def) { try { const v = localStorage.getItem("evlar." + k); return v === null ? def : JSON.parse(v); } catch { return def; } },
        set(k, v) { try { localStorage.setItem("evlar." + k, JSON.stringify(v)); } catch { /* sem armazenamento */ } },
    };

    // Texto depois do # no endereço; vazio se o link veio malformado (cortado ao compartilhar, por exemplo).
    const endereco = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ""; } };
    const enderecoApp = () => location.href.split("#")[0].split("?")[0];

    // Número inteiro de 0 a n - 1.
    const sorteia = (n) => {
        const a = new Uint32Array(1);
        crypto.getRandomValues(a);
        return a[0] % n;
    };

    const limpa = (t) => (t || "").replace(/\s+/g, " ").trim();
    const corta = (t, n = 160) => { t = limpa(t); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t; };

    // "2026-01-31", na hora do aparelho.
    const diaLocal = (d = new Date()) =>
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const duracaoTexto = (s) => { const m = Math.round(s / 60); return m < 1 ? "menos de 1 minuto" : m === 1 ? "1 minuto" : `${m} minutos`; };

    // Atalhos de teclado: não valem com Ctrl/Alt/⌘ nem enquanto a pessoa escreve num campo.
    const teclaLivre = (e) => !(e.ctrlKey || e.metaKey || e.altKey) && !/^(select|input|textarea)$/i.test(e.target.tagName || "");

    // Entrega um arquivo para baixar.
    function baixa(nome, conteudo, tipo) {
        const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
        const a = document.createElement("a");
        a.href = url; a.download = nome;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
    }

    // Vai para uma página (#hash) e rola até um elemento dela.
    function irPara(hash, elId) {
        if (location.hash !== "#" + hash) location.hash = hash;
        setTimeout(() => document.getElementById(elId)?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    }

    window.EVLAR_UTIL = { store, endereco, enderecoApp, sorteia, limpa, corta, diaLocal, duracaoTexto, teclaLivre, baixa, irPara };
})();
