// Junta as partes traduzidas (ferramentas/ingles/*.json) em dados/gospel.js — a tradução inglesa
// feita por IA a partir do original francês (dados/evangile.js), com as mesmas chaves.
// Uso:  node ferramentas/ingles.js            -> gera dados/gospel.js
//       node ferramentas/ingles.js partes DIR -> grava em DIR o francês de cada parte (para traduzir)
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const pasta = path.join(__dirname, 'ingles');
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

const E = { fonte: 'The Gospel According to Spiritism — Allan Kardec. English translation made with artificial intelligence (not reviewed) from the 3rd French edition (1866), public domain.', prefacio: null, introducao: {}, capitulos: {}, titulos: {} };
const faltam = [];
for (const [k, fr] of Object.entries(partes())) {
  const f = path.join(pasta, k + '.json');
  if (!fs.existsSync(f)) { faltam.push(k); continue; }
  const en = JSON.parse(fs.readFileSync(f, 'utf8'));
  // confere se a parte traduzida tem os mesmos itens e o mesmo número de parágrafos do francês
  const confere = (a, b, onde) => {
    if (Array.isArray(a)) {
      if (!Array.isArray(b) || a.length !== b.length) throw new Error(`${k}: ${onde} tem ${b && b.length} parágrafos, o francês tem ${a.length}`);
      a.forEach((x, i) => { if ((x[0] === '§') !== (b[i][0] === '§')) throw new Error(`${k}: ${onde}[${i}] título (§) diferente`); });
    } else if (a && typeof a === 'object') {
      for (const c of Object.keys(a)) { if (!(c in b)) throw new Error(`${k}: falta ${onde}.${c}`); confere(a[c], b[c], onde + '.' + c); }
    }
  };
  confere(fr, en, k);
  if (en.prefacio) E.prefacio = en.prefacio;
  if (en.introducao) Object.assign(E.introducao, en.introducao);
  if (k.startsWith('cap')) { E.capitulos[k] = { titulo: en.titulo, itens: en.itens }; E.titulos[k] = en.titulos; }
}
if (faltam.length) { console.error('Faltam partes:', faltam.join(' ')); process.exit(1); }
fs.writeFileSync(path.join(raiz, 'dados/gospel.js'),
  '// Gerado por ferramentas/ingles.js a partir de ferramentas/ingles/*.json. Não editar à mão.\n' +
  'const GOSPEL = ' + JSON.stringify(E, null, 1) + ';\nif (typeof window !== "undefined") window.GOSPEL = GOSPEL;\n');
console.log('dados/gospel.js gravado');
