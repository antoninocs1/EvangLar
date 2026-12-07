// Gera dados/mensagens.js a partir do widget de mensagens aleatórias (arquivo .txt do WordPress).
// Uso: node ferramentas/mensagens.js "<widget>.txt" dados/mensagens.js
const fs = require("fs");
const [src, out] = process.argv.slice(2);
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
fs.writeFileSync(out, "// Gerado por ferramentas/mensagens.js — não editar à mão.\nwindow.MENSAGENS = " + JSON.stringify(dados) + ";\n");
