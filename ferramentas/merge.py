# Junta linhas do pdftotext (texto confiável) com metadados de fonte do pdfplumber
import json, re, sys
from xml.etree import ElementTree as ET
src=open(sys.argv[1],encoding='utf-8').read()
src=re.sub(r'<!DOCTYPE[^>]*>','',src).replace('xmlns="http://www.w3.org/1999/xhtml"','')
root=ET.fromstring(src)
pl=json.load(open(sys.argv[2]))
bypage={}
for r in pl: bypage.setdefault(r['p'],[]).append(r)
out=[]
for pi,page in enumerate(root.iter('page')):
    pn=pi+1
    cands=bypage.get(pn,[])
    lines=[]
    for line in page.iter('line'):
        ws=[[w.text or '',float(w.get('xMin')),float(w.get('yMin')),float(w.get('xMax')),float(w.get('yMax')),False] for w in line.iter('word')]
        if ws: lines.append(ws)
    # chamadas de nota soltas (sobrescrito isolado dentro do corpo do texto)
    keep=[]
    for ws in lines:
        if len(ws)==1 and re.fullmatch(r'\d{1,2}',ws[0][0]) and ws[0][4]-ws[0][2]<7 and ws[0][1]>60:
            w=ws[0]
            tgt=[o for o in lines if o is not ws and len(o)>1 and 0<=o[0][2]-w[2]<9 and o[0][1]<w[1]<o[-1][3]+5]
            if tgt:
                w[5]=True; tgt[0].append(w); tgt[0].sort(key=lambda z:z[1]); continue
        keep.append(ws)
    for ws in keep:
        hmax=max(w[4]-w[2] for w in ws if not w[5])
        base=max(w[4] for w in ws if (w[4]-w[2])>0.8*hmax)
        s='';prev=None
        for t,x0,y0,x1,y1,forced in ws:
            h=y1-y0
            sup = forced or (len(ws)>1 and h<0.75*hmax and (base-y1)>1.2)
            if sup and re.fullmatch(r'\d{1,2}',t):
                s=s.rstrip()+'⟨'+t+'⟩'; prev=x1; continue
            if prev is not None:
                gap=x0-prev
                if gap>1.0 and not re.fullmatch(r'[,.;:!?)\]]+',t): s+=' '
                elif gap>2.2: s+=' '
            s+=t; prev=x1
        x0=min(w[1] for w in ws if not w[5]); x1=max(w[3] for w in ws); top=min(w[2] for w in ws if not w[5]); bot=max(w[4] for w in ws)
        best=None;bd=99
        for c in cands:
            d=abs(c['top']-top)
            if d<bd and c['x0']<x1 and c['x1']>x0: bd=d;best=c
        size,font=(best['size'],best['font']) if best and bd<=4 else (None,None)
        out.append(dict(p=pn,x0=round(x0,1),x1=round(x1,1),top=round(top,1),bot=round(bot,1),size=size,font=font,t=s))
out.sort(key=lambda r:(r['p'],r['top'],r['x0']))
json.dump(out,open(sys.argv[3],'w'),ensure_ascii=False)
print(len(out))
