"""Gera dados/evangile.js com o texto original francês de L'Évangile selon le Spiritisme
(3ª edição, 1866 — domínio público), dividido como o texto em português:
prefácio, introdução (seções I, II, III...) e capítulos → número do item → parágrafos.

Uso:
    pdftotext -enc UTF-8 evangile.pdf evangile.txt
    python ferramentas/frances.py evangile.txt dados/evangile.js [dados/evangelho.js]

Feito para o PDF da Union Spirite Française et Francophone ("nouvelle édition" da 3ª edição).
"""
import json
import re
import sys

ROMANOS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV",
           "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI",
           "XXVII", "XXVIII"]
# Títulos dos capítulos com a grafia do livro (no PDF eles estão em maiúsculas, sem acentos).
TITULOS_CAP = [
    "Je ne suis point venu détruire la loi", "Mon royaume n’est pas de ce monde",
    "Il y a plusieurs demeures dans la maison de mon Père",
    "Personne ne peut voir le royaume de Dieu s’il ne naît de nouveau", "Bienheureux les affligés",
    "Le Christ consolateur", "Bienheureux les pauvres d’esprit", "Bienheureux ceux qui ont le cœur pur",
    "Bienheureux ceux qui sont doux et pacifiques", "Bienheureux ceux qui sont miséricordieux",
    "Aimer son prochain comme soi-même", "Aimez vos ennemis",
    "Que votre main gauche ne sache pas ce que donne votre main droite", "Honorez votre père et votre mère",
    "Hors la charité point de salut", "On ne peut servir Dieu et Mammon", "Soyez parfaits",
    "Beaucoup d’appelés et peu d’élus", "La foi transporte les montagnes", "Les ouvriers de la dernière heure",
    "Il y aura de faux christs et de faux prophètes", "Ne séparez pas ce que Dieu a joint", "Morale étrange",
    "Ne mettez pas la lampe sous le boisseau", "Cherchez et vous trouverez",
    "Donnez gratuitement ce que vous avez reçu gratuitement", "Demandez et vous obtiendrez",
    "Recueil de prières spirites",
]
# Títulos de seção que o PDF não traz logo antes do item (tirados do sumário de cada capítulo),
# ou que vêm incompletos. Chave: "capN:primeiro item da seção".
TITULOS_SECAO = {
    "cap1:1": "Moïse.",
    "cap2:1": "Mon royaume n’est pas de ce monde.",
    "cap3:1": "Différents états de l’âme dans l’erraticité.",
    "cap4:1": "Résurrection et réincarnation.",
    "cap5:1": "Justice des afflictions.",
    "cap5:27": "Doit-on mettre un terme aux épreuves de son prochain ?",
    "cap5:28": "Est-il permis d’abréger la vie d’un malade qui souffre sans espoir de guérison ?",
    "cap5:29": "Sacrifice de sa propre vie.",
    "cap5:31": "Profit des souffrances pour autrui.",
    "cap8:20": "Bienheureux ceux qui ont les yeux fermés.",
    "cap10:19": "Est-il permis de reprendre les autres ; d’observer les imperfections d’autrui ; "
                "de divulguer le mal d’autrui ?",
    "cap11:1": "Le plus grand commandement. Faire pour les autres ce que nous voudrions que les autres "
               "fissent pour nous. Parabole des créanciers et des débiteurs.",
    "cap11:15": "Doit-on exposer sa vie pour un malfaiteur ?",
    "cap13:7": "Convier les pauvres et les estropiés. Obliger sans espoir de retour.",
    "cap13:19": "Bienfaits payés par l’ingratitude.",
    "cap13:20": "Bienfaisance exclusive.",
    "cap14:1": "Piété filiale.",
    "cap16:1": "Salut des riches. Se garder de l’avarice.",
    "cap16:7": "Utilité providentielle de la fortune. Epreuves de la richesse et de la misère.",
    "cap16:15": "Transmission de la fortune.",
    "cap20:1": "Les ouvriers de la dernière heure.",
}
FIM_FRASE = re.compile(r"[.!?»:;)…\]]\s*$")


def tem_minuscula(s):
    return any(c.islower() for c in s)


def paginas(texto):
    """Cada página vira uma lista de parágrafos, sem número de página nem cabeçalho corrido."""
    for pag in texto.split("\f"):
        linhas = [l.strip() for l in pag.split("\n")]
        linhas = [l for l in linhas if l]
        saida = []
        for l in linhas:
            if re.fullmatch(r"\d{1,3}", l):
                continue                                    # número da página
            if re.fullmatch(r"_+", l):
                continue
            if not tem_minuscula(l) and not re.match(r"CHAPITRE [IVXL]+ -", l):
                # cabeçalho corrido (CHAPITRE I, INTRODUCTION, título do capítulo em maiúsculas),
                # mas guarda o título logo depois de "CHAPITRE X -"
                if saida and saida[-1].startswith("§CAP"):
                    saida[-1] += "|" + l
                elif l.startswith("INTRODUCTION") or l.startswith("PREFACE"):
                    saida.append("§" + l.split()[0])
                elif re.match(r"[IVX]+\. [A-Z]", l):
                    saida.append("§SEC " + l.split(".")[0])     # seção da introdução (ou grupo de preces)
                continue
            m = re.match(r"CHAPITRE ([IVXL]+) -\s*(.*)", l)
            if m:
                saida.append("§CAP " + m.group(1) + "|" + m.group(2))
                continue
            saida.append(l)
        yield saida


def junta_paginas(texto):
    paras = []
    for pag in paginas(texto):
        for i, l in enumerate(pag):
            if (i == 0 and paras and not paras[-1].startswith("§") and not l.startswith("§")
                    and not FIM_FRASE.search(paras[-1]) and (l[0].islower() or not re.match(r"[\dIVX]+\. ", l))):
                paras[-1] += " " + l                       # parágrafo que continua da página anterior
            else:
                paras.append(l)
    return paras


def limpa(t):
    t = t.replace("'", "’")
    t = re.sub(r"\s+", " ", t).strip()
    return t


def monta(paras):
    dados = {"prefacio": [], "introducao": {}, "capitulos": {}}
    onde = None            # "prefacio" | "introducao" | "capN"
    item = None
    for p in paras:
        if p.startswith("§PREFACE"):
            if dados["capitulos"]:
                break                                       # sumário no fim do livro
            onde, item = "prefacio", None
            continue
        if p.startswith("§INTRODUCTION"):
            if onde in (None, "prefacio"):
                onde, item = "introducao", None
            continue
        if p.startswith("§CAP "):
            rom = p[5:].split("|")[0]
            num = ROMANOS.index(rom) + 1
            if f"cap{num}" in dados["capitulos"]:
                break                                       # sumário no fim do livro
            onde, item = f"cap{num}", None
            titulo = " ".join(x for x in p.split("|")[1:] if x).strip()
            dados["capitulos"][onde] = {"titulo": limpa(titulo), "itens": {}}
            continue
        if p.startswith("§SEC "):
            if onde == "introducao":
                item = p[5:]
                dados["introducao"][item] = []
            continue
        if onde is None:
            continue
        p = limpa(p)
        if onde == "prefacio":
            dados["prefacio"].append(p)
            continue
        if onde == "introducao":
            if p.startswith("Résumé de la doctrine de Socrate"):
                item = "resumo"
                dados["introducao"][item] = []
            elif item:
                dados["introducao"][item].append(p)
            continue
        cap = dados["capitulos"][onde]
        m = re.match(r"(\d{1,2})\. ", p)
        prox = 1 if item is None else int(item) + 1
        if m and int(m.group(1)) == prox:
            item = m.group(1)
            cap["itens"][item] = [p]
        elif m and re.match(r"\d{1,2}\. (PREFACE|PRIERE)\b", p):
            item = str(prox)                       # número errado no PDF (ex.: "74." no lugar de "71.")
            cap["itens"][item] = [f"{prox}. " + p[len(m.group(0)):]]
        elif item:
            cap["itens"][item].append(p)
        else:
            cap.setdefault("abertura", []).append(p)   # resumo do capítulo, antes do item 1
    return dados


def eh_subtitulo(p):
    """Subtítulo do livro (ex.: "Moïse.", "Le joug léger."): curto, sem números e sem lista de temas."""
    return len(p) <= 110 and not re.search(r"\d", p) and not p.startswith("(") and " - " not in p \
        and not p.endswith((":", ";", ","))


def inicios_de_subtema(caminho_pt):
    """Itens que abrem um subtema no texto em português (dados/evangelho.js): {"cap1": {"1", "2", ...}}."""
    js = open(caminho_pt, encoding="utf-8").read()
    pt = json.loads(js[js.index("{"):js.rindex("}") + 1])
    inicios = {}
    for cap in pt["capitulos"]:
        for sec in cap["secoes"]:
            if sec.get("itens"):
                inicios.setdefault(cap["id"], set()).add(str(sec["itens"]).split()[0])
            for bl in sec["blocos"]:
                if bl.get("itens"):
                    inicios.setdefault(cap["id"], set()).add(str(bl["itens"]).split()[0])
    return inicios


def separa_subtitulos(cap, inicios):
    """O subtítulo vem no PDF logo antes do item que ele abre: tira do fim do item anterior
    e põe no começo do item seguinte, marcado com "§". Só vale antes de um item que abre
    subtema (pela divisão em português), para não confundir com frases curtas do texto."""
    nums = sorted(cap["itens"], key=int)
    abertura = cap.pop("abertura", [])
    if abertura and eh_subtitulo(abertura[-1]) and nums:
        cap["itens"][nums[0]].insert(0, "§" + abertura[-1])
    for a, b in zip(nums, nums[1:]):
        paras = cap["itens"][a]
        if b in inicios and len(paras) > 1 and eh_subtitulo(paras[-1]):
            cap["itens"][b].insert(0, "§" + paras.pop())


def titulos_de_secao(dados, inicios):
    """{"capN": {"item": "título em francês"}} para cada item que abre uma seção em português."""
    sem_nota = lambda t: re.sub(r"\d+(?=\.$)", "", t)        # "fermés5." → "fermés."
    titulos = {}
    for cid, cap in dados["capitulos"].items():
        tc = titulos[cid] = {}
        for i in sorted(inicios.get(cid, ()), key=int):
            paras = cap["itens"].get(i) or []
            t = TITULOS_SECAO.get(f"{cid}:{i}") or (paras[0][1:] if paras and paras[0][0] == "§" else None)
            if t:
                tc[i] = t
        # o subtítulo que ficou solto no meio do texto vira subtítulo (ex.: "Moïse.")
        # (se ficou no fim do item anterior ao da seção, sai dali: já é o título da seção)
        conhecidos = set(tc.values())
        for i, paras in cap["itens"].items():
            for k, p in reversed(list(enumerate(paras))):
                if p[0] != "§" and sem_nota(p) in conhecidos:
                    if k == len(paras) - 1 and tc.get(str(int(i) + 1)) == sem_nota(p):
                        paras.pop()
                    else:
                        paras[k] = "§" + sem_nota(p)
    return titulos


def main(entrada, saida, pt):
    texto = open(entrada, encoding="utf-8").read()
    dados = monta(junta_paginas(texto))
    inicios = inicios_de_subtema(pt)
    for cid, cap in dados["capitulos"].items():
        separa_subtitulos(cap, inicios.get(cid, set()))
        cap["titulo"] = TITULOS_CAP[int(cid[3:]) - 1]
    dados["titulos"] = titulos_de_secao(dados, inicios)
    dados = {
        "fonte": "L’Évangile selon le Spiritisme — Allan Kardec, 3e édition (1866), "
                 "texte de l’Union Spirite Française et Francophone.",
        **dados,
    }
    js = ("// Gerado automaticamente a partir do PDF. Não editar à mão: rode ferramentas/frances.py\n"
          "const EVANGILE = " + json.dumps(dados, ensure_ascii=False, indent=1) + ";\n")
    open(saida, "w", encoding="utf-8", newline="\n").write(js)
    caps = dados["capitulos"]
    print(f"prefácio: {len(dados['prefacio'])} parágrafos; introdução: {list(dados['introducao'])}; "
          f"capítulos: {len(caps)}; itens: {sum(len(c['itens']) for c in caps.values())}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else "dados/evangelho.js")
