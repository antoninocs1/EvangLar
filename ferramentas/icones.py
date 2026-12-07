"""Gera os ícones PNG do PWA (mesmo desenho de assets/evanglar.svg). Requer Pillow.
Uso: python ferramentas/icones.py assets/icons"""
import sys, os
from PIL import Image, ImageDraw

def curva(p0, p1, p2, p3, n=24):
    pts = []
    for i in range(n + 1):
        t = i / n
        x = (1-t)**3*p0[0] + 3*(1-t)**2*t*p1[0] + 3*(1-t)*t**2*p2[0] + t**3*p3[0]
        y = (1-t)**3*p0[1] + 3*(1-t)**2*t*p1[1] + 3*(1-t)*t**2*p2[1] + t**3*p3[1]
        pts.append((x, y))
    return pts

def desenha(tam, margem=0.0, cantos=True):
    S = 4  # supersampling
    W = tam * S
    img = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    verde = (79, 107, 58, 255)
    if cantos:
        d.rounded_rectangle((0, 0, W - 1, W - 1), radius=int(W * .22), fill=verde)
    else:
        d.rectangle((0, 0, W, W), fill=verde)
    esc = (1 - 2 * margem) * W / 100
    off = margem * W
    P = lambda x, y: (off + x * esc, off + y * esc)
    luz = (246, 231, 176, 255)
    for a, b in [((50, 14), (50, 24)), ((30, 20), (35, 28)), ((70, 20), (65, 28))]:
        d.line([P(*a), P(*b)], fill=luz, width=int(4 * esc))
        for c in (a, b):
            r = 2 * esc; x, y = P(*c); d.ellipse((x - r, y - r, x + r, y + r), fill=luz)
    esq = curva((50, 40), (41, 34), (29, 33), (18, 35)) + [(18, 72)] + curva((18, 72), (29, 70), (41, 71), (50, 77))
    dir_ = curva((50, 40), (59, 34), (71, 33), (82, 35)) + [(82, 72)] + curva((82, 72), (71, 70), (59, 71), (50, 77))
    d.polygon([P(*p) for p in esq], fill=(255, 253, 248, 255))
    d.polygon([P(*p) for p in dir_], fill=(241, 234, 217, 255))
    d.line([P(50, 40), P(50, 77)], fill=verde, width=int(2.5 * esc))
    return img.resize((tam, tam), Image.LANCZOS)

out = sys.argv[1] if len(sys.argv) > 1 else "assets/icons"
os.makedirs(out, exist_ok=True)
desenha(192).save(os.path.join(out, "icon-192.png"))
desenha(512).save(os.path.join(out, "icon-512.png"))
desenha(512, margem=0.12, cantos=False).save(os.path.join(out, "icon-maskable-512.png"))
desenha(180, cantos=False).save(os.path.join(out, "apple-touch-icon.png"))
print("ícones gerados em", out)
