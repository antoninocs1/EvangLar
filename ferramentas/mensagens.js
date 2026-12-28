// Gera dados/mensagens.js a partir do widget de mensagens aleatórias (arquivo .txt do WordPress).
// Uso: node ferramentas/mensagens.js "<widget>.txt" dados/mensagens.js
//      node ferramentas/mensagens.js --formatar dados/mensagens.js   (só reescreve o arquivo no formato legível; vale também para dados/frases.js)
// O arquivo gerado traz uma mensagem por linha, agrupadas por livro, para ficar fácil de ler e conferir.
// n = número, t = texto, r = referência ou autor da frase, c = comentário (r e c só no Novo testamento e nas frases; nas falas de Jesus, r vem como "Jesus - (Mateus 5:14)"; nas outras passagens, "(Romanos 13:10)").
const fs = require("fs");
const [src, out] = process.argv.slice(2);

const q = (v) => JSON.stringify(v);
function grava(dados, arquivo) {
    const frases = /frases\.js$/.test(arquivo);   // revisado à mão; acrescenta as suas listas às de dados/mensagens.js
    const linhas = frases
        ? ["// Novo testamento (falas de Jesus e outras passagens) e frases impulsionadoras, revisados à mão.",
            "// n = número, t = texto, r = referência ou autor, c = comentário. Carregado depois de dados/mensagens.js.",
            "Object.assign(window.MENSAGENS, {"]
        : ["// Gerado por ferramentas/mensagens.js — não editar à mão.", "window.MENSAGENS = {"];
    const ids = Object.keys(dados);
    ids.forEach((id, k) => {
        const l = dados[id];
        linhas.push("", `    /* ---------- ${l.titulo} — ${l.mensagens.length} mensagens ---------- */`);
        linhas.push(`    ${id}: {`, `        titulo: ${q(l.titulo)},`, `        autor: ${q(l.autor)},`, "        mensagens: [");
        for (const m of l.mensagens) linhas.push(`            { n: ${q(m.n)}, t: ${q(m.t)}${m.r ? `, r: ${q(m.r)}` : ""}${m.c ? `, c: ${q(m.c)}` : ""} },`);
        linhas.push("        ],", k < ids.length - 1 ? "    }," : "    }");
    });
    linhas.push(frases ? "});" : "};", "");
    fs.writeFileSync(arquivo, linhas.join("\n"));
}

if (src === "--formatar") {
    const window = { MENSAGENS: {} };
    eval(fs.readFileSync(out, "utf8"));
    grava(window.MENSAGENS, out);
    console.log("formatado:", out);
    process.exit(0);
}

const s = fs.readFileSync(src, "utf8");
const i = s.indexOf("const mensagens=");
const j = s.indexOf("];", i);
const todas = JSON.parse(s.slice(i + "const mensagens=".length, j + 1));

const livros = [
    { id: "minutos", categoria: "Minutos de Sabedoria", titulo: "Minutos de Sabedoria", autor: "C. Torres Pastorino" },
    { id: "vidafeliz", categoria: "Vida Feliz", titulo: "Vida Feliz", autor: "Joanna de Ângelis (Espírito), psicografia de Divaldo Pereira Franco" },
];
const dados = {};
for (const l of livros) {
    const msgs = todas.filter((m) => m.categoria === l.categoria).map((m) => {
        const t = m.texto.replace(/\s+/g, " ").trim();
        const r = /^Mensagem:\s*([0-9IVXLCDM]+)\s*-\s*(.*)$/.exec(t);
        return r ? { n: r[1], t: r[2].trim() } : { n: "", t };
    });
    dados[l.id] = { titulo: l.titulo, autor: l.autor, mensagens: msgs };
    console.log(l.titulo, msgs.length, "mensagens");
}
// Novo testamento e frases impulsionadoras são revisados à mão e ficam em dados/frases.js.
grava(dados, out);
