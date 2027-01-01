// Junta as partes traduzidas por IA a partir do original francês (dados/evangile.js) num arquivo de dados
// com as mesmas chaves:  en -> ferramentas/ingles/*.json   -> dados/gospel.js  (window.GOSPEL)
//                        it -> ferramentas/italiano/*.json -> dados/vangelo.js (window.VANGELO)
//                        es -> ferramentas/espanol/*.json  -> dados/evangelio.js (window.EVANGELIO)
//                              (edição em espanhol, não traduzida do francês: os itens e as chaves são conferidos,
//                               mas os parágrafos podem ser divididos de outro modo)
// Uso:  node ferramentas/traducao.js en|it|es         -> confere as partes e gera o arquivo de dados
//       node ferramentas/traducao.js partes DIR       -> grava em DIR o francês de cada parte (para traduzir)
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const LINGUAS = {
  en: {
    pasta: 'ingles', arq: 'gospel.js', nome: 'GOSPEL',
    fonte: 'The Gospel According to Spiritism — Allan Kardec. English translation made with artificial intelligence (not reviewed) from the 3rd French edition (1866), public domain.',
  },
  it: {
    pasta: 'italiano', arq: 'vangelo.js', nome: 'VANGELO',
    fonte: 'Il Vangelo secondo lo Spiritismo — Allan Kardec. Traduzione italiana fatta con l’intelligenza artificiale (non rivista) dalla 3ª edizione francese (1866), di pubblico dominio.',
  },
  es: {
    pasta: 'espanol', arq: 'evangelio.js', nome: 'EVANGELIO', solto: true,
    fonte: 'El Evangelio según el Espiritismo — Allan Kardec. Edición en lengua española (Editorial Barcelona), texto obtenido por reconocimiento óptico (OCR) de un PDF y sin revisar; puede contener errores.',
  },
};
const le = (f, nome) => { const w = {}; new Function('window', fs.readFileSync(f, 'utf8').replace('const ' + nome, 'window.' + nome))(w); return w[nome]; };
const F = le(path.join(raiz, 'dados/evangile.js'), 'EVANGILE');

function partes() {
  const p = { prefacio: { prefacio: F.prefacio } };
  for (const k of Object.keys(F.introducao)) p['intro-' + k] = { introducao: { [k]: F.introducao[k] } };
  for (const [id, c] of Object.entries(F.capitulos)) p[id] = { titulo: c.titulo, itens: c.itens, titulos: F.titulos[id] || {} };
  return p;
}

if (process.argv[2] === 'partes') {
  const dir = process.argv[3];
  fs.mkdirSync(dir, { recursive: true });
  for (const [k, v] of Object.entries(partes())) fs.writeFileSync(path.join(dir, k + '.json'), JSON.stringify(v, null, 1));
  console.log('partes gravadas em', dir);
  return;
}

const L = LINGUAS[process.argv[2]];
if (!L) { console.error('Uso: node ferramentas/traducao.js en|it|es   ou   node ferramentas/traducao.js partes DIR'); process.exit(1); }
const pasta = path.join(__dirname, L.pasta);
const E = { fonte: L.fonte, prefacio: null, introducao: {}, capitulos: {}, titulos: {} };
const faltam = [];
for (const [k, fr] of Object.entries(partes())) {
  const f = path.join(pasta, k + '.json');
  if (!fs.existsSync(f)) { faltam.push(k); continue; }
  const tr = JSON.parse(fs.readFileSync(f, 'utf8'));
  // confere se a parte traduzida tem os mesmos itens e o mesmo número de parágrafos do francês
  const confere = (a, b, onde) => {
    if (Array.isArray(a)) {
      if (L.solto) { if (!Array.isArray(b) || !b.length) throw new Error(`${k}: ${onde} vazio`); return; }
      if (!Array.isArray(b) || a.length !== b.length) throw new Error(`${k}: ${onde} tem ${b && b.length} parágrafos, o francês tem ${a.length}`);
      a.forEach((x, i) => { if ((x[0] === '§') !== (b[i][0] === '§')) throw new Error(`${k}: ${onde}[${i}] título (§) diferente`); });
    } else if (a && typeof a === 'object') {
      for (const c of Object.keys(a)) { if (!b || !(c in b)) throw new Error(`${k}: falta ${onde}.${c}`); confere(a[c], b[c], onde + '.' + c); }
    }
  };
  confere(fr, tr, k);
  if (tr.prefacio) E.prefacio = tr.prefacio;
  if (tr.introducao) Object.assign(E.introducao, tr.introducao);
  if (k.startsWith('cap')) { E.capitulos[k] = { titulo: tr.titulo, itens: tr.itens }; E.titulos[k] = tr.titulos; }
}
if (faltam.length) { console.error('Faltam partes:', faltam.join(' ')); process.exit(1); }
fs.writeFileSync(path.join(raiz, 'dados', L.arq),
  `// Gerado por ferramentas/traducao.js a partir de ferramentas/${L.pasta}/*.json. Não editar à mão.\n` +
  `const ${L.nome} = ` + JSON.stringify(E, null, 1) + `;\nif (typeof window !== "undefined") window.${L.nome} = ${L.nome};\n`);
console.log(`dados/${L.arq} gravado`);
