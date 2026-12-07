// Junta parágrafos que o PDF quebrou no meio da frase.
// Ex.: "… nesta máxima: FORA DA CARIDADE NÃO HÁ" + "SALVAÇÃO."
//      "… contrária ao espírito do" + "ensino de Jesus. (Veja-se …)"
// Rode depois de ferramentas/build.py:  node ferramentas/junta.js dados/evangelho.js
const fs = require("fs");
const arq = process.argv[2] || "dados/evangelho.js";
const src = fs.readFileSync(arq, "utf8");
const E = new Function(src + ";return EVANGELHO")();

const semNotas = (t) => t.replace(/⟨\d+⟩/g, "").trim();
const terminaFrase = (t) => /[.!?:;”"»)\]…—–-]$/.test(semNotas(t));
const ehTitulo = (t) => { const s = semNotas(t); return s.length <= 40 && s === s.toUpperCase(); };
const palavraMaiuscula = (w) => !!w && /\p{L}/u.test(w) && w === w.toUpperCase();

// O parágrafo seguinte continua a frase do anterior?
const continua = (p, q) => {
    if (terminaFrase(p.x) || ehTitulo(p.x)) return false;
    if (p.t === "ev" && p.p && /^\p{Lu}/u.test(q.x)) return false;   // rótulos "Tradução de …", "Versão …"
    const ultima = semNotas(p.x).split(/\s+/).pop();
    const primeira = q.x.trim().split(/\s+/)[0];
    if (/^\p{Ll}/u.test(q.x.trim())) return true;                     // começa com minúscula
    const abre = (p.x.match(/\(/g) || []).length, fecha = (p.x.match(/\)/g) || []).length;
    if (abre > fecha) return true;                                      // "(Veja-se: O Livro dos" + "Médiuns, …)"
    if (/^\d+(?!\.)\b/.test(q.x.trim())) return true;                 // "10 e 11)" (não "9. Deus …")
    if (palavraMaiuscula(ultima) && palavraMaiuscula(primeira.replace(/[^\p{L}]/gu, ""))) return true; // "NÃO HÁ" + "SALVAÇÃO."
    return false;
};

let juntados = 0;
E.capitulos.forEach((cap) => cap.secoes.forEach((sec) => sec.blocos.forEach((b) => {
    for (let i = 0; i < b.paras.length - 1; i++) {
        const p = b.paras[i], q = b.paras[i + 1];
        if (!continua(p, q)) continue;
        console.log(`${cap.rotulo}: …${semNotas(p.x).slice(-35)} + ${q.x.slice(0, 35)}…`);
        p.x = p.x.trimEnd() + " " + q.x.trimStart();
        b.paras.splice(i + 1, 1);
        i--;
        juntados++;
    }
})));

const cabecalho = src.slice(0, src.indexOf("const EVANGELHO"));
fs.writeFileSync(arq, cabecalho + "const EVANGELHO = " + JSON.stringify(E, null, 1) + ";\n");
console.log(`${juntados} parágrafos juntados.`);
