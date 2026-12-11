/* EvangLar — sorteio de leituras de O Evangelho Segundo o Espiritismo
   Dados: dados/evangelho.js (gerado por ferramentas/build.py a partir do PDF).
   Ao abrir a página, já sorteia uma leitura (como se o botão fosse pressionado). */
(function () {
  'use strict';

  const D = window.EVANGELHO || (typeof EVANGELHO !== 'undefined' ? EVANGELHO : null);
  const $ = (id) => document.getElementById(id);
  const leitura = $('leitura');
  if (!D) { leitura.textContent = 'Não encontrei o arquivo dados/evangelho.js.'; return; }

  // ---------- armazenamento local (pode falhar em alguns navegadores) ----------
  const store = {
    get(k, def) { try { const v = localStorage.getItem('evlar.' + k); return v === null ? def : JSON.parse(v); } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem('evlar.' + k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } }
  };

  // ---------- lista plana de subtemas ----------
  const SECOES = [];
  D.capitulos.forEach((cap) => {
    cap.secoes.forEach((sec, i) => {
      SECOES.push({ id: cap.id + '-' + i, cap, sec });
    });
  });
  const porId = Object.fromEntries(SECOES.map((s) => [s.id, s]));
  // O livro em sequência, mensagem por mensagem: [{ s: subtema, b: índice da mensagem }].
  const SEQ = SECOES.flatMap((s) => s.sec.blocos.map((_, b) => ({ s, b })));
  const posSeq = Object.fromEntries(SEQ.map((x, i) => [x.s.id + '.' + x.b, i]));

  const ehPrece = (s) => s.cap.id === 'cap28';
  const ehIntro = (s) => s.cap.id === 'prefacio' || s.cap.id === 'introducao';

  function elegiveis() {
    const o = opcoes();
    return SECOES.filter((s) => {
      if (ehIntro(s)) return o.intro;
      if (ehPrece(s)) return o.preces;
      if (s.sec.parte === 'instrucoes') return o.instr;
      return o.kardec;
    });
  }
  function precesElegiveis() {
    return SECOES.filter((s) => ehPrece(s) && s.sec.grupo);   // sem o preâmbulo
  }

  // ---------- opções ----------
  const OPT = ['optKardec', 'optInstr', 'optIntro', 'optPreces', 'optRepetir'];
  const salvas = store.get('opcoes', null);
  if (salvas) OPT.forEach((k) => { if (k in salvas) $(k).checked = salvas[k]; });
  OPT.forEach((k) => $(k).addEventListener('change', () => {
    if (!$('optKardec').checked && !$('optInstr').checked && !$('optIntro').checked && !$('optPreces').checked) {
      $('optKardec').checked = true;
    }
    store.set('opcoes', Object.fromEntries(OPT.map((x) => [x, $(x).checked])));
    atualizaInfo();
  }));
  function opcoes() {
    return { kardec: $('optKardec').checked, instr: $('optInstr').checked, intro: $('optIntro').checked,
             preces: $('optPreces').checked, semRepetir: $('optRepetir').checked };
  }

  // ---------- sorteio ----------
  const aleatorio = (n) => {
    const arr = new Uint32Array(1);
    (window.crypto || window.msCrypto).getRandomValues(arr);
    return arr[0] % n;
  };
  // Configurações → "Nova Leitura pode trazer qualquer mensagem do tema": sorteia também a mensagem
  // (2ª, 3ª, 4ª...), dando preferência às que ainda não foram lidas (progresso, hub/progresso.js).
  function blocoSorteado(s) {
    const n = s.sec.blocos.length;
    if (n < 2 || !window.EVLAR_CONFIG?.get('qualquerMensagem')) return 0;
    const lidos = new Set((store.get('progresso', {}) || {}).t || []);
    const todos = Array.from({ length: n }, (_, i) => i);
    const naoLidos = todos.filter((i) => !lidos.has(s.id + '.' + i));
    const pool = naoLidos.length ? naoLidos : todos;
    return pool[aleatorio(pool.length)];
  }
  function sortear(lista, chaveHist) {
    if (!lista.length) return null;
    let hist = store.get(chaveHist, []);
    let pool = lista;
    if (opcoes().semRepetir) {
      const lidos = new Set(hist);
      pool = lista.filter((s) => !lidos.has(s.id));
      if (!pool.length) { hist = []; pool = lista; }          // ciclo completo: recomeça
    }
    const atual = estado.secao && estado.secao.id;
    if (pool.length > 1) pool = pool.filter((s) => s.id !== atual);
    const escolhido = pool[aleatorio(pool.length)];
    hist.push(escolhido.id);
    store.set(chaveHist, hist);
    return escolhido;
  }

  function atualizaInfo() {
    const total = elegiveis().length;
    const lidos = new Set(store.get('lidos', []));
    const feitos = elegiveis().filter((s) => lidos.has(s.id)).length;
    $('infoHist').textContent = `${total} subtemas em Nova Leitura · ${feitos} já lidos neste ciclo.`;
  }

  // ---------- montagem do texto ----------
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function comChamadas(txt, mapa) {
    return esc(txt).replace(/⟨(\d{1,2})⟩/g, (m, n) => {
      if (!(n in mapa)) mapa[n] = Object.keys(mapa).length + 1;
      const k = mapa[n];
      return `<sup class="chamada"><a href="#nota-${k}" id="ch-${k}" aria-label="nota ${k}">[${k}]</a></sup>`;
    });
  }

  function htmlParagrafos(paras, mapa) {
    let html = '';
    let i = 0;
    while (i < paras.length) {
      const p = paras[i];
      if (p.t === 'ev' || (p.t === 'ref')) {
        html += '<blockquote class="evangelho">';
        while (i < paras.length && (paras[i].t === 'ev' || paras[i].t === 'ref')) {
          const q = paras[i];
          html += q.t === 'ref' ? `<p class="ref">${comChamadas(q.x, mapa)}</p>` : `<p>${comChamadas(q.x, mapa)}</p>`;
          i++;
          if (q.t === 'ref') break;          // cada referência fecha um trecho do Evangelho
        }
        html += '</blockquote>';
        continue;
      }
      if (p.t === 'nota') html += `<p class="nota-editora">${comChamadas(p.x, mapa)}</p>`;
      else if (p.t === 'sig') html += `<p class="assinatura">${comChamadas(p.x, mapa)}</p>`;
      else html += `<p${p.p ? ' class="pequeno"' : ''}>${comChamadas(p.x, mapa)}</p>`;
      i++;
    }
    return html;
  }

  // ---------- texto original em francês (dados/evangile.js) ----------
  // O arquivo (840 KB) só é baixado quando se pede o original (botão FR · Original ou tecla L).
  const pegaF = () => window.EVANGILE || (typeof EVANGILE !== 'undefined' ? EVANGILE : null);
  let F = pegaF();
  let carregandoF = null;
  function carregaFrances() {
    if (F) return Promise.resolve(F);
    if (!carregandoF) {
      carregandoF = new Promise((ok, erro) => {
        const meta = document.querySelector('meta[name="evlar-frances"]');
        const sc = document.createElement('script');
        sc.src = meta ? meta.content : 'dados/evangile.js';
        sc.onload = () => { F = pegaF(); if (F) ok(F); else { carregandoF = null; erro(); } };
        sc.onerror = () => { carregandoF = null; sc.remove(); erro(); };
        document.head.appendChild(sc);
      });
      atualizaBotaoIdioma();
    }
    return carregandoF;
  }
  const faixaItens = (s) => {
    const m = String(s || '').match(/^(\d+)(?:\s*a\s*(\d+))?$/);
    if (!m) return [];
    const a = +m[1], z = m[2] ? +m[2] : a;
    return Array.from({ length: z - a + 1 }, (_, i) => String(a + i));
  };
  // Parágrafos em francês que correspondem à leitura na tela (ou null, se não houver).
  function parasFrances(secao, b) {
    if (!F) return null;
    const { cap, sec } = secao;
    if (cap.id === 'prefacio') return F.prefacio;
    if (cap.id === 'introducao') {
      const m = sec.titulo.match(/^(I{1,3}|IV)\s*–/);
      return F.introducao[m ? m[1] : 'resumo'] || null;
    }
    const fc = F.capitulos[cap.id];
    if (!fc) return null;
    const paras = faixaItens(b.itens || sec.itens).flatMap((i) => fc.itens[i] || []);
    return paras.length ? paras : null;
  }
  const ehCitacao = (t) => /\((Saint|Saints|St\.?) [^()]*ch\.[^()]*\)\s*$/.test(t);
  function htmlFrances(paras) {
    let html = '<div class="texto-fr" lang="fr">';
    paras.forEach((p, i) => {
      if (p[0] === '§') { if (i > 0) html += `<h3 class="subtitulo-fr">${esc(p.slice(1))}</h3>`; }
      else if (ehCitacao(p)) html += `<blockquote class="evangelho"><p>${esc(p)}</p></blockquote>`;
      else html += `<p>${esc(p)}</p>`;
    });
    return html + '</div>';
  }
  // Títulos em francês (capítulo, grupo de preces, seção), como no livro original.
  const INTRO_FR = {
    I: 'I. But de cet ouvrage',
    II: 'II. Autorité de la doctrine spirite. Contrôle universel de l’enseignement des Esprits',
    III: 'III. Notices historiques',
    IV: 'IV. Socrate et Platon précurseurs de l’idée chrétienne et du Spiritisme',
    resumo: 'Résumé de la doctrine de Socrate et de Platon',
  };
  const GRUPOS_FR = {
    I: 'I. Prières générales', II: 'II. Prières pour soi-même', III: 'III. Prières pour autrui',
    IV: 'IV. Prières pour ceux qui ne sont plus sur la terre', V: 'V. Prières pour les malades et les obsédés',
  };
  function titulosFrances(secao, b) {
    const { cap, sec } = secao;
    if (cap.id === 'prefacio') return { rotulo: 'Préface', titulo: 'Préface' };
    if (cap.id === 'introducao') {
      const m = sec.titulo.match(/^(I{1,3}|IV)\s*–/);
      return { rotulo: 'Introduction', titulo: INTRO_FR[m ? m[1] : 'resumo'] };
    }
    const ini = String(sec.itens || b.itens || '').split(' ')[0];
    const t = F.titulos?.[cap.id]?.[ini];
    return {
      rotulo: cap.rotulo.replace('Capítulo', 'Chapitre'),
      grupo: sec.grupo && (GRUPOS_FR[sec.grupo.split(' ')[0]] || sec.grupo),
      capitulo: F.capitulos[cap.id]?.titulo || cap.titulo,
      titulo: t ? t.replace(/\.$/, '') : sec.titulo,
    };
  }
  let idioma = store.get('idioma', 'pt') === 'fr' ? 'fr' : 'pt';
  function atualizaBotaoIdioma() {
    const bt = $('btnIdioma');
    if (!bt) return;
    bt.hidden = false;
    const esperando = idioma === 'fr' && !F && carregandoF;
    bt.disabled = !!esperando;
    bt.textContent = esperando ? 'Carregando o original…' : idioma === 'fr' ? 'PT · Português' : 'FR · Original';
    bt.title = idioma === 'fr' ? 'Voltar ao texto em português (atalho: L)' : 'Ver o texto original em francês, de Allan Kardec (atalho: L)';
    bt.setAttribute('aria-pressed', String(idioma === 'fr'));
  }
  function trocaIdioma() {
    if (idioma === 'fr' && carregandoF && !F) return;     // já está baixando
    idioma = idioma === 'fr' ? 'pt' : 'fr';
    store.set('idioma', idioma);
    if (idioma === 'fr' && !F) { carregaOriginal(); return; }
    atualizaBotaoIdioma();
    if (estado.secao) mostrar(estado.secao, estado.bloco, 'idioma');
  }
  function carregaOriginal() {
    carregaFrances().then(() => {
      atualizaBotaoIdioma();
      if (estado.secao) mostrar(estado.secao, estado.bloco, 'idioma');
    }, () => {
      idioma = 'pt';
      store.set('idioma', 'pt');
      atualizaBotaoIdioma();
      window.EVLAR_ACOES?.aviso('Não foi possível abrir o original em francês (sem internet?). Tente de novo.');
    });
  }

  const estado = { secao: null, bloco: 0 };
  // Leituras que já estiveram na tela, para o botão "Voltar" (só nesta visita).
  const pilha = [];
  const chave = (s, b) => s.id + '.' + b;
  function atualizaVoltar() { $('btnVoltar').disabled = !pilha.length; }

  function nomeParte(s) {
    if (ehPrece(s)) return 'Coletânea de Preces';
    if (s.cap.id === 'prefacio') return 'Prefácio';
    if (s.cap.id === 'introducao') return 'Introdução — Allan Kardec';
    return s.sec.parte === 'instrucoes' ? 'Instruções dos Espíritos' : 'O Evangelho e os comentários de Allan Kardec';
  }

  function nomeParteFr(s) {
    if (ehPrece(s)) return 'Recueil de prières spirites';
    if (s.cap.id === 'prefacio') return 'Préface';
    if (s.cap.id === 'introducao') return 'Introduction — Allan Kardec';
    return s.sec.parte === 'instrucoes' ? 'Instructions des Esprits' : 'L’Évangile et les commentaires d’Allan Kardec';
  }

  // origem: sorteio, prece, seq (trecho anterior/próximo), autor, manual, endereco, busca, livro, voltar, idioma
  function mostrar(secao, bloco, origem, dir) {
    bloco = bloco || 0;
    if (estado.secao && origem !== 'voltar' && origem !== 'idioma' && chave(estado.secao, estado.bloco) !== chave(secao, bloco)) {
      pilha.push({ s: estado.secao, b: estado.bloco });
      if (pilha.length > 50) pilha.shift();
    }
    estado.secao = secao; estado.bloco = bloco;
    const { cap, sec } = secao;
    const blocos = sec.blocos;
    const b = blocos[estado.bloco];
    const mapa = {};

    const fr = idioma === 'fr' ? parasFrances(secao, b) : null;
    const tf = fr ? titulosFrances(secao, b) : null;

    // Início / fim do capítulo, para quem segue o livro em sequência.
    const iSeq = posSeq[secao.id + '.' + estado.bloco];
    const limite = {
      inicio: iSeq === 0 || SEQ[iSeq - 1].s.cap !== cap,
      fim: iSeq === SEQ.length - 1 || SEQ[iSeq + 1].s.cap !== cap,
    };

    let html = '';
    if (limite.inicio) html += `<p class="limite-cap"${tf ? ' lang="fr"' : ''}>${esc(avisoLimite('inicio', !!tf))}</p>`;
    if (tf) {
      html += `<div lang="fr"><p class="capitulo">${esc(tf.rotulo)}${tf.grupo ? ' · ' + esc(tf.grupo) : ''}</p>`;
      if (cap.num) html += `<p class="titulo-cap">${esc(tf.capitulo)}</p>`;
      html += `<h2>${esc(tf.titulo)}</h2>`;
      const nos = sec.itens ? `${/\D/.test(sec.itens) ? 'nos' : 'no'} ${sec.itens.replace(' a ', ' à ')}` : '';
      html += `<p class="meta"><span class="selo">${esc(nomeParteFr(secao))}</span>${esc(nos)}</p></div>`;
    } else {
      html += `<p class="capitulo">${esc(cap.rotulo)}${sec.grupo ? ' · ' + esc(sec.grupo) : ''}</p>`;
      if (cap.num) html += `<p class="titulo-cap">${esc(cap.titulo)}</p>`;
      html += `<h2>${comChamadas(sec.titulo, mapa)}</h2>`;
      const itens = sec.itens ? `${/\D/.test(sec.itens) ? 'itens' : 'item'} ${sec.itens}` : '';
      html += `<p class="meta"><span class="selo">${esc(nomeParte(secao))}</span>${esc(itens)}</p>`;
    }

    if (blocos.length > 1) {
      html += '<div class="autores" role="tablist" aria-label="Mensagens deste tema">';
      blocos.forEach((bl, i) => {
        const rot = bl.itens ? `${bl.itens}. ${bl.autor}` : bl.autor;
        html += `<button role="tab" data-b="${i}" aria-current="${i === estado.bloco}">${esc(rot)}</button>`;
      });
      html += '</div>';
    }

    if (fr) html += htmlFrances(fr);
    else html += htmlParagrafos(b.paras, mapa);
    if (limite.fim) html += `<p class="limite-cap fim"${fr ? ' lang="fr"' : ''}>${esc(avisoLimite('fim', !!fr))}</p>`;

    const mostraAutor = !fr && (sec.parte === 'instrucoes' || cap.id === 'prefacio');   // em francês a assinatura já vem no texto
    if (mostraAutor && b.autor && b.autor !== 'Allan Kardec') {
      html += `<p class="assinatura">— ${esc(b.autor)}${b.local ? ` <span class="local">(${esc(b.local)})</span>` : ''}</p>`;
    } else if (mostraAutor && b.autor === 'Allan Kardec' && sec.parte === 'instrucoes') {
      html += `<p class="assinatura"><span class="local">Nota de Allan Kardec</span></p>`;
    }

    const usadas = Object.entries(mapa).sort((a, c) => a[1] - c[1]);
    if (usadas.length) {
      html += '<section class="notas"><h3>Notas</h3><ol>';
      usadas.forEach(([orig, k]) => {
        const txt = (D.notas[orig] || []).map((x) => `<p>${esc(x)}</p>`).join('');
        html += `<li id="nota-${k}">${txt}</li>`;
      });
      html += '</ol></section>';
    }

    // Referência da passagem e tradução
    const itensRef = b.itens || sec.itens;
    let ref = cap.num ? `${cap.rotulo} – ${cap.titulo}` : cap.rotulo;
    if (itensRef) ref += `, ${/\D/.test(itensRef) ? 'itens' : 'item'} ${itensRef}`;
    html += '<footer class="referencia">' +
      `<p><span class="ref-rotulo">Referência:</span> <em>O Evangelho Segundo o Espiritismo</em> — Allan Kardec. ${comChamadas(ref, {})}.</p>` +
      (tf ? `<p lang="fr"><span class="ref-rotulo">Référence :</span> <em>L’Évangile selon le Spiritisme</em> — Allan Kardec. ${esc(refFr(cap, tf, itensRef))}.</p>` : '') +
      (fr
        ? '<p><span class="ref-rotulo">Texto original:</span> <em lang="fr">L’Évangile selon le Spiritisme</em>, 3ª edição (1866), domínio público. Texto digital da Union Spirite Française et Francophone.</p>'
        : '<p><span class="ref-rotulo">Tradução da 3ª edição por:</span> Guillon Ribeiro.</p>') +
      (idioma === 'fr' && !fr && F ? '<p class="info">Este trecho não foi encontrado no original em francês; mostrando em português.</p>' : '') +
      '</footer>';

    leitura.classList.remove('vazia');
    leitura.innerHTML = html;
    leitura.querySelectorAll('.autores button').forEach((bt) =>
      bt.addEventListener('click', () => mostrar(secao, +bt.dataset.b, 'autor', +bt.dataset.b > estado.bloco ? 1 : -1)));
    // transição suave (desligável em Configurações): desliza para o lado no trecho anterior/próximo
    if (origem !== 'idioma') {
      leitura.classList.remove('entra', 'entra-dir', 'entra-esq');
      void leitura.offsetWidth;
      leitura.classList.add(dir > 0 ? 'entra-dir' : dir < 0 ? 'entra-esq' : 'entra');
    }
    atualizaVoltar();
    if (idioma === 'fr' && !F && !carregandoF) carregaOriginal();

    const doCap = SEQ.filter((x) => x.s.cap === cap);
    $('navSeq').hidden = false;
    // Linha do trecho; quando o tema tem mais de uma mensagem, mostra também "mensagem X de Y do mesmo tema"
    // (some sozinha ao passar para um tema com uma só mensagem).
    const pos = $('posSeq');
    pos.textContent = `${cap.num ? cap.rotulo : cap.titulo} · trecho ${doCap.findIndex((x) => x.s === secao && x.b === estado.bloco) + 1} de ${doCap.length}`;
    if (blocos.length > 1) {
      const m = document.createElement('span');
      m.className = 'pos-tema';
      m.textContent = `mensagem ${estado.bloco + 1} de ${blocos.length} do mesmo tema`;
      pos.append(m);
    }
    $('btnSeqAnt').disabled = iSeq === 0;
    $('btnSeqProx').disabled = iSeq === SEQ.length - 1;

    sincronizaSelects();
    atualizaInfo();
    document.dispatchEvent(new CustomEvent('evlar:leitura', { detail: { origem: origem || '', id: secao.id, bloco: estado.bloco } }));
  }

  // "Chapitre XVI – On ne peut servir Dieu et Mammon, no 6" (referência em francês).
  function refFr(cap, tf, itens) {
    let r = cap.num ? `${cap.rotulo.replace('Capítulo', 'Chapitre')} – ${tf.capitulo}` : tf.rotulo;
    if (itens) r += `, ${/\D/.test(itens) ? 'nos' : 'no'} ${itens.replace(' a ', ' à ')}`;
    return r;
  }

  // Leitura que está na tela (usada pelos botões do canto, histórico e roteiro).
  function atual() {
    if (!estado.secao) return null;
    const { cap, sec } = estado.secao;
    const b = sec.blocos[estado.bloco];
    return {
      id: estado.secao.id, bloco: estado.bloco,
      titulo: sec.titulo.replace(/⟨\d+⟩/g, '').trim(),
      capitulo: cap.num ? `${cap.rotulo} – ${cap.titulo}` : cap.rotulo,
      autor: sec.blocos.length > 1 && b.autor ? b.autor : '',
    };
  }

  // "Início do Capítulo V – ..." / "Fim do Capítulo V – ..." (em francês quando o original está na tela).
  function avisoLimite(qual, emFrances) {
    const { cap } = estado.secao;
    if (emFrances) {
      const nome = cap.id === 'prefacio' ? 'la Préface' : cap.id === 'introducao' ? 'l’Introduction'
        : `${cap.rotulo.replace('Capítulo', 'Chapitre')} – ${F.capitulos[cap.id]?.titulo || cap.titulo}`;
      return (qual === 'inicio' ? 'Début ' : 'Fin ') + (cap.num ? 'du ' + nome : 'de ' + nome);
    }
    const nome = cap.id === 'prefacio' ? 'do Prefácio' : cap.id === 'introducao' ? 'da Introdução'
      : `do ${cap.rotulo} – ${cap.titulo}`;
    return (qual === 'inicio' ? 'Início ' : 'Fim ') + nome;
  }

  // Trecho anterior / próximo do livro (passa pelas mensagens de cada tema e segue para o tema seguinte).
  function seguir(d) {
    if (!estado.secao) return;
    const x = SEQ[posSeq[estado.secao.id + '.' + estado.bloco] + d];
    if (!x) return;
    mostrar(x.s, x.b, 'seq', d);
    leitura.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------- escolha manual ----------
  const selCap = $('selCap'), selSec = $('selSec');
  D.capitulos.forEach((cap) => {
    const o = document.createElement('option');
    o.value = cap.id;
    o.textContent = cap.num ? `${cap.rotulo} – ${cap.titulo}` : cap.rotulo;
    selCap.appendChild(o);
  });
  function encheSecoes() {
    selSec.innerHTML = '';
    SECOES.filter((s) => s.cap.id === selCap.value).forEach((s) => {
      const o = document.createElement('option');
      o.value = s.id;
      const marca = s.sec.parte === 'instrucoes' && !ehPrece(s) ? ' ✦' : '';
      o.textContent = (s.sec.grupo ? s.sec.grupo.split(' – ')[0] + ' · ' : '') + s.sec.titulo.replace(/⟨\d+⟩/g, '') + (s.sec.itens ? ` (${s.sec.itens})` : '') + marca;
      selSec.appendChild(o);
    });
  }
  function sincronizaSelects() {
    if (!estado.secao) return;
    selCap.value = estado.secao.cap.id; encheSecoes(); selSec.value = estado.secao.id;
  }
  selCap.addEventListener('change', encheSecoes);
  encheSecoes();
  $('btnAbrir').addEventListener('click', () => { const s = porId[selSec.value]; if (s) mostrar(s, 0, 'manual'); });

  // ---------- botões ----------
  // Ícone do título: o livro passa as páginas quando uma leitura é escolhida.
  let tFolha = 0;
  function folhear() {
    const el = $('livroAnim');
    if (!el) return;
    el.classList.remove('folheando');
    void el.offsetWidth;
    el.classList.add('folheando');
    clearTimeout(tFolha);
    tFolha = setTimeout(() => el.classList.remove('folheando'), 2000);
  }
  $('btnSortear').addEventListener('click', () => {
    const s = sortear(elegiveis(), 'lidos'); if (s) { mostrar(s, blocoSorteado(s), 'sorteio'); folhear(); }
  });
  $('btnPrece').addEventListener('click', () => {
    const s = sortear(precesElegiveis(), 'precesLidas'); if (s) { mostrar(s, blocoSorteado(s), 'prece'); folhear(); }
  });
  $('btnAbrir').addEventListener('click', folhear);
  // usado pela busca (hub/busca.js)
  // usado também pelo progresso (hub/progresso.js)
  window.EVLAR_LEITURA = {
    secoes: SECOES, seq: SEQ, capitulos: D.capitulos, atual,
    abrir(id, bloco, origem) { const s = porId[id]; if (s) { mostrar(s, bloco || 0, origem || 'busca'); folhear(); } },
  };
  // Voltar: a leitura que estava na tela antes (sorteada, do livro, da busca...).
  function voltar() {
    const x = pilha.pop();
    if (!x) return;
    mostrar(x.s, x.b, 'voltar', -1);
    folhear();
  }
  $('btnVoltar').addEventListener('click', voltar);
  $('btnSeqAnt').addEventListener('click', () => seguir(-1));
  $('btnSeqProx').addEventListener('click', () => seguir(1));
  $('btnLimpar').addEventListener('click', () => { store.set('lidos', []); store.set('precesLidas', []); atualizaInfo(); });

  let tam = store.get('tam', 1.15);
  const aplicaTam = () => document.documentElement.style.setProperty('--tam', tam + 'rem');
  aplicaTam();
  $('btnMaior').addEventListener('click', () => { tam = Math.min(2.2, +(tam + 0.1).toFixed(2)); aplicaTam(); store.set('tam', tam); });
  $('btnMenor').addEventListener('click', () => { tam = Math.max(0.85, +(tam - 0.1).toFixed(2)); aplicaTam(); store.set('tam', tam); });

  function telaCheia() {
    document.body.classList.toggle('tela-cheia');
    $('btnTela').textContent = document.body.classList.contains('tela-cheia') ? 'Sair da tela cheia' : 'Tela cheia';
    const el = document.documentElement;
    try {
      if (document.body.classList.contains('tela-cheia')) { if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); }
      else if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    } catch (e) { /* ignora */ }
  }
  $('btnTela').addEventListener('click', telaCheia);
  $('btnIdioma')?.addEventListener('click', trocaIdioma);
  atualizaBotaoIdioma();
  // saiu da tela cheia pelo navegador (Esc): volta ao layout normal
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && document.body.classList.contains('tela-cheia')) {
      document.body.classList.remove('tela-cheia');
      $('btnTela').textContent = 'Tela cheia';
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'select' || tag === 'input' || tag === 'textarea') return;
    if ($('page-leitura').hidden) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'n' || k === 'N') { seguir(1); e.preventDefault(); }
    else if (k === 'ArrowLeft') { seguir(-1); e.preventDefault(); }
    else if (k === 's' || k === 'S') $('btnSortear').click();
    else if (k === 'p' || k === 'P') $('btnPrece').click();
    else if (k === 'f' || k === 'F') telaCheia();
    else if (k === 'l' || k === 'L') trocaIdioma();
    else if (k === 'b' || k === 'B') voltar();
    else if (k === 'Escape' && document.body.classList.contains('tela-cheia')) telaCheia();
  });

  $('fonte').textContent = D.fonte;

  // Abre a leitura indicada no endereço (#cap12-5.2), se houver (link compartilhado).
  function abrePeloEndereco() {
    const h = decodeURIComponent((location.hash || '').slice(1)).split('&')[0];
    if (!h) return false;
    const [id, b] = h.split('.');
    if (!porId[id]) return false;
    mostrar(porId[id], Math.min(+b || 0, porId[id].sec.blocos.length - 1), 'endereco');
    return true;
  }
  window.addEventListener('hashchange', abrePeloEndereco);
  // Ao abrir a página: sorteia um tema, como se "Sortear leitura" fosse pressionado.
  if (!abrePeloEndereco()) $('btnSortear').click();
  atualizaInfo();
})();
