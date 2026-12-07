# Constrói evangelho.js a partir de merged.json
# Estrutura: capítulo -> seção (subtema) -> blocos (por autor) -> parágrafos
import json, re, sys, unicodedata

L = json.load(open(sys.argv[1]))
OUT = sys.argv[2]

ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI','XXII','XXIII','XXIV','XXV','XXVI','XXVII','XXVIII']

FIXES = [
    (r'\bEditor a\b', 'Editora'), (r'\bter ceir a\b', 'terceira'), (r'\bquar ta\b', 'quarta'),
    (r'\bger ações', 'gerações'), (r'\br enasce', 'renasce'), (r'Espír ito', 'Espírito'),
    (r'Spir itu', 'Spiritu'), (r'spir itu', 'spiritu'), (r'\boutr o\b', 'outro'),
    (r'\bObser vação', 'Observação'), (r'\bpr ofet', 'profet'), (r'\bodiar ,', 'odiar,'),
    (r'\bJ (?=[A-ZÁÉÍÓÚ])', 'J'), (r'\bAJ (?=[A-Z])', 'AJ'),
    (r'“ ', '“'), (r' ”', '”'), (r'\( ', '('), (r' \)', ')'),
]

def clean(s):
    s = s.replace('­', '-').replace('‑', '-')
    for a, b in FIXES:
        s = re.sub(a, b, s)
    s = re.sub(r'-\s*-(?=\w)', '-', s)
    s = re.sub(r'(\w)- (se|lhe|lhes|o|a|os|as|me|te|nos|vos|la|lo|las|los|á|ão|ia)\b', r'\1-\2', s)
    s = re.sub(r'\s+', ' ', s).strip()
    return s

def is_upper_heading(t):
    letters = [c for c in t if c.isalpha()]
    if len(letters) < 3: return False
    up = sum(1 for c in letters if c.isupper())
    return up / len(letters) > 0.9

def titlecase(s):
    s = re.sub(r'J (?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ])', 'J', s)
    m = re.match(r'^([IVX]+ – )?(.*)$', s)
    pre, rest = m.group(1) or '', m.group(2)
    rest = rest.lower()
    rest = re.sub(r'^([^\wÀ-ÿ]*)([\wÀ-ÿ])', lambda m: m.group(1) + m.group(2).upper(), rest)
    rest = re.sub(r'([.?!] |– )([a-zà-ÿ])', lambda m: m.group(1) + m.group(2).upper(), rest)
    for nome in ['Deus','Jesus','Cristo','Espírito Santo','Espírito de Verdade','Espíritos','Espírito','Espiritismo','Mamon','Terra','Senhor','Igreja','Paulo','Zaqueu','Sócrates','Platão','Moisés','Jeremias','César','Doutrina Espírita','S.','Reino dos Céus','Oração Dominical','Israel']:
        rest = re.sub(r'(?<![\wÀ-ÿ])' + re.escape(nome.lower()) + r'(?![\wÀ-ÿ])', nome, rest)
    rest = rest.replace('pobres de Espírito', 'pobres de espírito').replace('corpo e do Espírito', 'corpo e do espírito').replace('meu pai', 'meu Pai').replace(': Mãe', ': mãe')
    return pre + rest

def titlecase_old(s):
    small = {'a','o','as','os','e','de','do','da','dos','das','em','no','na','nos','nas','ao','aos','à','às','por','para','pelo','pela','pelos','pelas','que','se','um','uma','com','sem','sob','é'}
    words = s.lower().split(' ')
    out = []
    for i, w in enumerate(words):
        if i > 0 and w in small: out.append(w)
        else:
            out.append(re.sub(r'^([^\wÀ-ÿ]*)([\wÀ-ÿ])', lambda m: m.group(1) + m.group(2).upper(), w))
    s = ' '.join(out)
    # siglas / nomes próprios
    for nome in ['Deus','Jesus','Cristo','Espírito','Espíritos','Espiritismo','Mamon','Terra','Senhor','Igreja','Paulo','Zaqueu','Sócrates','Platão','Moisés','Jeremias','César','Doutrina','Espírita','Verdade','S.']:
        s = re.sub(r'\b' + re.escape(nome.lower()) + r'\b', nome, s)
    s = re.sub(r'\b(i|ii|iii|iv|v)\b(?= –)', lambda m: m.group(1).upper(), s)
    return s

# ---------- 1. classificação das linhas ----------
rows = []
for r in L:
    if r['p'] < 11: continue                      # capa, nota da editora, sumário, explicação
    t = r['t']
    if r['top'] < 33 and re.match(r'^\d+\s*–', t): continue   # cabeçalho de página
    f = (r['font'] or '')
    sz = r['size'] or 10.1
    kind = None
    if f.startswith('Lucida'): kind = 'bigtitle'
    elif sz >= 11.5 and re.match(r'^CAPÍTULO\s+[IVXL]+', t): kind = 'chapter'
    elif f.startswith('Arial'):
        m = re.match(r'^(\([^()]*\d[^()]*\)\.?)\s+(\d{1,2}\.\s.*)$', t.strip())
        if m:
            rows.append(dict(r, kind='gref', sz=sz, t=m.group(1)))
            rows.append(dict(r, kind='gospel', sz=sz, t=m.group(2), x0=42.5, forcenew=True))
            continue
        isref = re.match(r'^\([^()]*\d[^()]*\)\.?(⟨\d+⟩)?\.?$', t.strip()) and re.search(r'[A-ZÁÉÍÓÚ]{3,}|Atos|Mateus|Lucas|Marcos|João', t)
        kind = 'gref' if (isref or (sz < 8.5 and t.strip().startswith('(') and r['x0'] > 150)) else 'gospel'
    elif sz <= 8.0 and sz != 7.0: kind = 'foot'
    else: kind = 'body'
    rows.append(dict(r, kind=kind, sz=sz, t=t))

# ---------- 2. notas de rodapé ----------
notes = {}
cur_note = None
body = []
for r in rows:
    if r['kind'] == 'foot':
        m = re.match(r'^(\d{1,2})$', r['t'].strip())
        if m:
            cur_note = m.group(1); notes[cur_note] = {'lines': [], 'p': r['p']}
            continue
        if cur_note is None:
            body.append(dict(r, kind='body')); continue   # sumário do cap. V em fonte pequena
        notes[cur_note]['lines'].append(r)
    else:
        body.append(r)

def join_lines(lines):
    out = ''
    prev = None
    for r in lines:
        t = r['t']
        if prev is not None:
            new_para = r['x0'] > 60 and prev['x0'] < 60 and r['p'] == prev['p']
            if out.endswith('­') or out.endswith('-'):
                out = out  # hífen de palavra composta: junta sem espaço
            elif new_para:
                out += '\n'
            else:
                out += ' '
        out += t
        prev = r
    return out

notas = {}
for k, v in notes.items():
    txt = join_lines([r for r in v['lines'] if not (r['x0'] > 60 and r['t'].startswith('·'))])
    notas[k] = [clean(p) for p in txt.split('\n') if p.strip()]

# ---------- 3. parágrafos ----------
# cada item: dict(tipo, texto, p) ; tipos: chapter, bigtitle, heading, gospel, gref, body
items = []
para = None

def flush():
    global para
    if para:
        items.append(para)
    para = None

prev = None
skip_summary = False
for r in body:
    k = r['kind']; t = r['t']
    if k == 'chapter':
        flush(); items.append({'tipo': 'chapter', 'texto': t, 'p': r['p']}); skip_summary = True; prev = None; continue
    if k == 'bigtitle':
        flush()
        if items and items[-1]['tipo'] == 'bigtitle' and items[-1]['p'] == r['p']:
            items[-1]['texto'] += ' ' + t
        else:
            items.append({'tipo': 'bigtitle', 'texto': t, 'p': r['p']})
        prev = None; continue
    if skip_summary:
        # resumo com marcadores no início do capítulo: ignora até o primeiro título à margem esquerda
        if k == 'body' and r['x0'] < 50 and is_upper_heading(t) and not t.startswith(('·', '§')):
            skip_summary = False
        elif k in ('gospel', 'gref') or (k == 'body' and r['x0'] < 50):
            skip_summary = False
        else:
            continue
    heading = (k == 'body' and r['x0'] < 50 and is_upper_heading(t) and not re.match(r'^\d+\.', t)
               and r['sz'] >= 9.9 and len(t) < 90)
    centered_sig = (k == 'body' and r['sz'] < 10 and is_upper_heading(t) and r['x0'] > 120)
    if heading:
        if para and para['tipo'] == 'heading' and not para['texto'].startswith('INSTRUÇ') and prev is not None and r['p'] == prev['p'] and r['top'] - prev['bot'] < 6:
            para['texto'] += ' ' + t; prev = r; continue
        flush(); para = {'tipo': 'heading', 'texto': t, 'p': r['p']}; prev = r; continue
    if centered_sig:
        flush(); items.append({'tipo': 'sig', 'texto': t, 'p': r['p']}); prev = None; continue
    if k == 'gref':
        flush(); items.append({'tipo': 'gref', 'texto': t, 'p': r['p']}); prev = None; continue
    tipo = 'gospel' if k == 'gospel' else 'body'
    small = r['sz'] < 9.5
    newp = False
    if para is None or para['tipo'] != tipo or para.get('small') != small:
        newp = True
    elif prev is not None:
        if r['p'] == prev['p']:
            gap = r['top'] - prev['bot']
            lh = prev['bot'] - prev['top']
            if gap > 0.55 * lh + 1.5: newp = True                 # linha em branco entre parágrafos
            elif r['x0'] > prev['x0'] + 20: newp = True           # recuo de primeira linha
        else:
            if r['x0'] > 60 and r['x0'] > 70 and prev['x1'] < 330: newp = True
            elif r['x0'] > 60 and tipo == 'body' and not re.search(r'[\-­]$', prev['t']) and prev['x1'] < 360: newp = True
        if re.match(r'^\d{1,2}\.\s', t) and r['x0'] < 50: newp = True  # início de item numerado
        if r.get('forcenew'): newp = True
    if newp:
        flush(); para = {'tipo': tipo, 'texto': t, 'p': r['p'], 'small': small}
    else:
        if re.search(r'[\-­]$', para['texto']):
            para['texto'] += t
        else:
            para['texto'] += ' ' + t
    prev = r
flush()

for it in items:
    it['texto'] = clean(it['texto'])

# ---------- 4. estrutura ----------
SIG_RE = re.compile(r'\s[–-]\s*((?:[A-ZÁÉÍÓÚÂÊÔÇ][^–()]{1,80}?))\.?\s*(?:\(([^()]{2,60}?)\))?\s*(⟨\d+⟩)?\s*$')

SIG2_RE = re.compile(r'(?<=[.!?…])\s+([A-ZÁÉÍÓÚ][^.()–]{1,60}?)\.\s*\(([^()]{2,60})\)\s*(⟨\d+⟩)?\s*$')
RES_RE = re.compile(r'\s*\((Resumo do ensino[^()]*?)\.?\)\s*$')

def find_sig(text):
    m = RES_RE.search(text)
    if m:
        return m.group(1), '', text[:m.start()].rstrip()
    m = SIG_RE.search(text)
    if not m:
        m2 = SIG2_RE.search(text)
        if m2 and len(m2.group(1).split()) <= 8:
            corpo = text[:m2.start()].rstrip()
            nome = m2.group(1).strip()
            mm = re.search(r'\s(S\.|São|Santo)$', corpo)
            if mm:
                nome = mm.group(1) + ' ' + nome; corpo = corpo[:mm.start()].rstrip()
            return nome, m2.group(2).strip().rstrip('.'), corpo + (m2.group(3) or '')
        return None
    nome = m.group(1).strip().rstrip('.')
    local = (m.group(2) or '').strip().rstrip('.')
    if len(nome) > 60: return None
    if not local and len(nome.split()) > 6: return None
    if not local and not re.search(r'[A-Z]', nome): return None
    if re.search(r'\b(MATEUS|MARCOS|LUCAS|JOÃO|cap\.|Cap\.)\b|\d', nome): return None
    corpo = text[:m.start()].rstrip()
    if m.group(3): corpo += m.group(3)
    return nome, local, corpo

caps = []
cap = None
sec = None
instr = False
grupo = None

def new_cap(**kw):
    global cap, sec, instr, grupo
    cap = dict(kw, secoes=[]); caps.append(cap); sec = None; instr = False; grupo = None

def new_sec(titulo):
    global sec
    sec = {'titulo': titulo, 'parte': 'instrucoes' if instr else 'kardec', 'paras': []}
    if grupo: sec['grupo'] = grupo
    cap['secoes'].append(sec)

i = 0
while i < len(items):
    it = items[i]; tp = it['tipo']; tx = it['texto']
    if tp == 'bigtitle' and tx.startswith('PREF'):
        new_cap(id='prefacio', rotulo='Prefácio', titulo='Prefácio'); new_sec('Prefácio'); sec['parte'] = 'instrucoes'
    elif tp == 'bigtitle' and tx.startswith('INTRODU'):
        new_cap(id='introducao', rotulo='Introdução', titulo='Introdução')
    elif tp == 'chapter':
        rom = tx.split()[1]
        n = ROMAN.index(rom) + 1
        new_cap(id='cap%d' % n, num=n, romano=rom, rotulo='Capítulo ' + rom, titulo='')
    elif tp == 'bigtitle':
        if cap and not cap['titulo']:
            if tx.endswith('MISERICORDIOSO'): tx += 'S'
            cap['titulo'] = titlecase(tx)
    elif tp == 'heading':
        if re.match(r'^INSTRUÇ(ÕES|ÃO) DOS ESPÍRITOS', tx):
            instr = True; sec = None
        elif cap['id'] == 'cap28' and re.match(r'^[IV]+ – ', tx):
            grupo = titlecase(tx); sec = None
        elif cap['id'] == 'introducao' and re.match(r'^[IV]+ – ', tx):
            new_sec(titlecase(tx))
        else:
            new_sec(titlecase(tx))
    elif tp == 'sig':
        if sec: sec['paras'].append({'tipo': 'sig', 'texto': titlecase(tx)})
    else:
        if sec is None:
            if cap['id'] == 'cap28' and grupo is None:
                new_sec('Preâmbulo')
            else:
                new_sec(cap['titulo'] or cap['rotulo'])
        sec['paras'].append({'tipo': tp, 'texto': tx, 'small': it.get('small', False)})
    i += 1

# junta referências bíblicas ao trecho anterior; divide em blocos por autor
def item_nums(paras):
    ns = []
    for p in paras:
        m = re.match(r'^(\d{1,2})\.\s?(?=[“”"A-ZÁÉÍÓÚ(])', p['texto'])
        if m: ns.append(int(m.group(1)))
    return ns

def rng(ns):
    if not ns: return ''
    a, b = min(ns), max(ns)
    return str(a) if a == b else '%d a %d' % (a, b)

NOTE_RE = re.compile(r'⟨(\d{1,2})⟩')

def finalize_paras(paras):
    out = []
    for p in paras:
        d = {'t': {'gospel': 'ev', 'gref': 'ref', 'body': 'tx', 'sig': 'sig'}[p['tipo']], 'x': p['texto']}
        if p.get('small'): d['p'] = 1
        out.append(d)
    return out

for c in caps:
    # passagem de abertura do capítulo (só Evangelho) junta-se ao primeiro subtema
    ss = c['secoes']
    if len(ss) > 1 and ss[0]['parte'] == 'kardec' and ss[1]['parte'] == 'kardec' and ss[0]['paras'] \
       and all(p['tipo'] in ('gospel', 'gref') for p in ss[0]['paras']):
        ss[1]['paras'] = ss[0]['paras'] + ss[1]['paras']
        del ss[0]
    for s_ in c['secoes']:
        last = 0
        for p in s_['paras']:
            m = re.match(r'^(\d{1,2})\.\s?(?=[“”"A-ZÁÉÍÓÚ(])', p['texto'])
            if m:
                n = int(m.group(1))
                if n < last and n + 10 == last + 1:
                    p['texto'] = str(n + 10) + p['texto'][len(m.group(1)):]; n += 10
                last = n
    secs = []
    for s in c['secoes']:
        paras = s['paras']
        if not paras: continue
        ns = item_nums(paras)
        S = {'titulo': s['titulo'], 'parte': s['parte']}
        if s.get('grupo'): S['grupo'] = s['grupo']
        if ns: S['itens'] = rng(ns)
        blocos = []
        if c['id'] == 'prefacio':
            body_p = [p for p in paras if p['tipo'] != 'sig']
            principal = [p for p in body_p if not p['texto'].startswith('Nota')]
            notas_ed = [p for p in body_p if p['texto'].startswith('Nota')]
            b = {'autor': 'O Espírito de Verdade', 'paras': finalize_paras(principal)}
            blocos.append(b)
            if notas_ed:
                blocos[0]['paras'] += [{'t': 'nota', 'x': p['texto']} for p in notas_ed]
        elif s['parte'] == 'instrucoes' and c['id'] != 'cap28':
            cur = []
            for pi_, p in enumerate(paras):
                if p['tipo'] == 'body':
                    sg = find_sig(p['texto'])
                    if sg and not sg[1] and not sg[0].startswith('Resumo'):
                        nxt = paras[pi_+1]['texto'] if pi_+1 < len(paras) else None
                        if nxt is not None and not re.match(r'^\d{1,2}\.\s', nxt):
                            sg = None
                    if sg:
                        nome, local, corpo = sg
                        cur.append(dict(p, texto=corpo))
                        blocos.append({'autor': nome, 'local': local, 'paras': finalize_paras(cur)})
                        cur = []
                        continue
                cur.append(p)
            if cur and blocos and all(p['texto'].startswith('(') for p in cur):
                blocos[-1]['paras'] += finalize_paras(cur); cur = []
            if cur:
                txt0 = cur[0]['texto']
                if re.match(r'^(\d{1,2}\.\s*)?NOTA', txt0) or re.match(r'^(\d{1,2}\.\s*)?Nota', txt0):
                    autor = 'Allan Kardec'
                else:
                    autor = 'Allan Kardec' if not blocos else 'Sem assinatura'
                blocos.append({'autor': autor, 'paras': finalize_paras(cur)})
        else:
            autor = 'Allan Kardec'
            blocos.append({'autor': autor, 'paras': finalize_paras(paras)})
        for b in blocos:
            bn = item_nums([{'texto': p['x']} for p in b['paras']])
            if bn: b['itens'] = rng(bn)
            refs = sorted({int(n) for p in b['paras'] for n in NOTE_RE.findall(p['x'])})
            if refs: b['notas'] = [str(n) for n in refs]
        tn = NOTE_RE.findall(S['titulo'])
        if tn and blocos:
            blocos[0]['notas'] = sorted(set(blocos[0].get('notas', []) + tn), key=int)
        S['blocos'] = blocos
        secs.append(S)
    c['secoes'] = secs

data = {'fonte': 'O Evangelho Segundo o Espiritismo — Allan Kardec. Tradução de Guillon Ribeiro (FEB). Versão digital de Ery Lopes, 2007.',
        'notas': notas, 'capitulos': caps}
with open(OUT, 'w', encoding='utf-8') as f:
    f.write('// Gerado automaticamente a partir do PDF. Não editar à mão: rode tools/build.py\n')
    f.write('const EVANGELHO = ')
    json.dump(data, f, ensure_ascii=False, indent=1)
    f.write(';\n')
json.dump(data, open(OUT.replace('.js', '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('capitulos', len(caps), 'secoes', sum(len(c['secoes']) for c in caps), 'blocos', sum(len(s['blocos']) for c in caps for s in c['secoes']), 'notas', len(notas))
