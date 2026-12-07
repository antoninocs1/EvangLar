import pdfplumber, collections, json, sys
def line_text(chars):
    chars=sorted(chars,key=lambda c:c['x0'])
    out=[];prev=None
    for c in chars:
        t=c['text']
        if prev is not None and t!=' ' and out and out[-1]!=' ':
            gap=c['x0']-prev['x1']
            if gap> c['size']*0.11: out.append(' ')
        if c['size']<7 and t.strip():
            t='⟨'+t+'⟩'
        out.append(t); prev=c
    s=''.join(out)
    s=s.replace('⟩⟨','')
    return ' '.join(s.split())
pdf=pdfplumber.open(sys.argv[1])
res=[]
for pi,p in enumerate(pdf.pages):
    for l in p.extract_text_lines(return_chars=True, x_tolerance=1.5):
        cs=l['chars']
        size=collections.Counter(round(c['size'],1) for c in cs if c['text'].strip()).most_common(1)
        if not size: continue
        fn=collections.Counter(c['fontname'] for c in cs).most_common(1)[0][0]
        res.append(dict(p=pi+1,size=size[0][0],font=fn,x0=round(l['x0'],1),x1=round(l['x1'],1),top=round(l['top'],1),t=line_text(cs)))
json.dump(res,open(sys.argv[2],'w'),ensure_ascii=False)
print(len(res))
print(collections.Counter(r['font'] for r in res))
