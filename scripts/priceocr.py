#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""priceocr.py — يقرا أسعار صفحة السلة المشتركة من سكرين شوت عبر قوالب أرقام مبنية من نفس الخط."""
from PIL import Image
import numpy as np, json, os, sys

TPL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "digit_templates.json")

def _mask(a, x_lo, x_hi):
    r,g,b = a[:,:,0], a[:,:,1], a[:,:,2]
    red  = (r>150)&(g<90)&(b<90)
    dark = (r<70)&(g<70)&(b<70)
    return (red|dark)[:, x_lo:x_hi]

def _groups(seg):
    cols = seg.sum(0); out=[]; inb=False
    for x,v in enumerate(cols):
        if v>0 and not inb: s=x; inb=True
        elif v==0 and inb: out.append((s,x)); inb=False
    if inb: out.append((s,len(cols)))
    return out

def _norm(bmp, H=32, W=24):
    im = Image.fromarray((bmp*255).astype('uint8'))
    w,h = im.size
    if h==0: return None
    nw = max(1, int(round(w*H/h)))
    im = im.resize((nw,H), Image.LANCZOS)
    canvas = Image.new('L',(W,H),0)
    if nw>W:
        im = im.resize((W,H), Image.LANCZOS); nw=W
    canvas.paste(im,((W-nw)//2,0))
    return (np.array(canvas)>110).astype(np.uint8)

def extract(path, x_lo=600, x_hi=822, y_min=0, y_max=99999):
    """يرجّع قائمة أسطر السعر، كل سطر: قائمة bitmaps مرتبة + موضع النقطة."""
    im = Image.open(path).convert('RGB'); a = np.array(im).astype(int)
    m = _mask(a, x_lo, x_hi); rows = m.sum(1)
    bands=[]; inb=False
    for y,v in enumerate(rows):
        if v>3 and not inb: s=y; inb=True
        elif v<=3 and inb:
            if y-s>=14: bands.append((s,y))
            inb=False
    if inb: bands.append((s,len(rows)))
    out=[]
    for (y0,y1) in bands:
        if not (y_min <= y0 <= y_max): continue
        gs = _groups(m[y0:y1])
        if len(gs) < 5: continue
        if x_lo+gs[0][0] < x_lo+55: continue
        if (x_lo+gs[-1][1]) - (x_lo+gs[0][0]) < 45: continue
        dot=None
        for i in range(2,len(gs)-1):
            if gs[i][1]-gs[i][0] <= 7: dot=i; break
        if dot is None: continue
        chars=[]
        for i,(s,e) in enumerate(gs):
            if i==0: continue
            sub = m[y0:y1, s:e]
            ys = np.nonzero(sub.sum(1)>0)[0]
            if len(ys)==0: continue
            bmp = sub[ys.min():ys.max()+1,:]
            chars.append({"i":i,"w":e-s,"h":int(ys.max()-ys.min()+1),
                          "bmp":_norm(bmp),"cx":x_lo+(s+e)//2})
        out.append({"y":y0,"y1":y1,"dot":dot,"chars":chars})
    return out

def load_tpl(path=TPL_PATH):
    with open(path) as f: raw=json.load(f)
    return {k: np.array(v,dtype=np.uint8).reshape(32,24) for k,v in raw.items()}

def classify(tpl, bmp, max_dist=95):
    best=None
    for k,t in tpl.items():
        d = int(np.abs(t.astype(np.int16)-bmp.astype(np.int16)).sum())
        if best is None or d<best[1]: best=(k,d)
    if best is None or best[1]>max_dist: return None,best[1] if best else -1
    return best[0],best[1]

def read(path, tpl=None, debug=False):
    tpl = tpl or load_tpl()
    lines=[]
    for band in extract(path):
        ints=[]; decs=[]; ok=True; worst=0
        for c in band["chars"]:
            if c["i"]==band["dot"]: continue
            ch,d = classify(tpl,c["bmp"])
            worst=max(worst,d)
            if ch is None: ok=False; break
            (ints if c["i"]<band["dot"] else decs).append(ch)
        if not ok or not ints or len(decs)!=2:
            lines.append({"y":band["y"],"price":None,"why":"unreadable","dist":worst}); continue
        v = float("".join(ints)+"."+"".join(decs))
        lines.append({"y":band["y"],"price":v,"dist":worst,"int":"".join(ints),"dec":"".join(decs)})
    return lines

if __name__=='__main__':
    for l in read(sys.argv[1], debug=True): print(l)
