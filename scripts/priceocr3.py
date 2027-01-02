#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""priceocr3.py — قارئ أسعار صفحة السلة المشتركة (SHEIN) من سكرين شوت.

الطريقة: قناع لوني للأسعار الحمراء/السوداء → تقسيم لأسطر → تقسيم لأحرف →
تطبيع بحسب حجم الخط (كبير للأرقام الصحيحة، صغير للعشريات) → تمييز بـNCC على قوالب من نفس الخط.
أي رقم غير مؤكد → السعر None (مايتنشرش).
"""
import os, json, numpy as np
from PIL import Image, ImageFilter
import priceocr as P

HERE = os.path.dirname(os.path.abspath(__file__))
BANK = os.path.join(HERE, "digit_bank.json")
SIZES = {"big": (32, 24), "small": (19, 14)}
X_LO, X_HI = 600, 822


def _norm_img(bmp, H, W):
    im = Image.fromarray((bmp * 255).astype('uint8'))
    w, h = im.size
    if h == 0:
        return None
    nw = max(1, int(round(w * H / h)))
    im = im.resize((nw, H), Image.LANCZOS)
    if nw > W:
        im = im.resize((W, H), Image.LANCZOS)
        nw = W
    c = Image.new('L', (W, H), 0)
    c.paste(im, ((W - nw) // 2, 0))
    return c


def _blur(img, r=1.2):
    return np.array(img.filter(ImageFilter.GaussianBlur(r)), dtype=np.float32)


def _ncc(a, b):
    a = a - a.mean(); b = b - b.mean()
    na = np.sqrt((a * a).sum()); nb = np.sqrt((b * b).sum())
    return 0.0 if na < 1e-6 or nb < 1e-6 else float((a * b).sum() / (na * nb))


def load_bank(path=BANK):
    raw = json.load(open(path))
    return {cls: {d: [np.array(x, dtype=np.float32).reshape(SIZES[cls]) for x in v]
                  for d, v in m.items()} for cls, m in raw.items()}


def build_bank(labeled, extra=None):
    """labeled: list of (bmp, digit). يبني بنكين (كبير/صغير) وكل بنك فيه نسخ من الحجمين."""
    raw = {"big": {}, "small": {}}
    for bmp, d in labeled:
        raw["big" if bmp.shape[0] >= 26 else "small"].setdefault(d, []).append(bmp)
    if extra:
        for bmp, d in extra:
            raw["big" if bmp.shape[0] >= 26 else "small"].setdefault(d, []).append(bmp)
    bank = {}
    for cls, (H, W) in SIZES.items():
        bank[cls] = {}
        for d in set(raw["big"]) | set(raw["small"]):
            imgs = [_blur(_norm_img(s, H, W)) for s in raw["big"].get(d, [])]
            imgs += [_blur(_norm_img(s, H, W)) for s in raw["small"].get(d, [])]
            bank[cls][d] = [i for i in imgs if i is not None]
    return bank


def save_bank(bank, path=BANK):
    out = {cls: {d: [a.flatten().tolist() for a in v] for d, v in m.items()}
           for cls, m in bank.items()}
    json.dump(out, open(path, 'w'))


def classify(bank, bmp, min_ncc=0.80, min_margin=0.06):
    cls = "big" if bmp.shape[0] >= 26 else "small"
    H, W = SIZES[cls]
    q = _blur(_norm_img(bmp, H, W))
    sc = {d: max(_ncc(q, s) for s in v) for d, v in bank[cls].items() if v}
    order = sorted(sc.items(), key=lambda x: -x[1])
    if len(order) < 2:
        return None, order[0] if order else ("?", 0), ("?", 0)
    best, second = order[0], order[1]
    ok = best[1] >= min_ncc and (best[1] - second[1]) >= min_margin
    return (best[0] if ok else None), best, second


def _read_band_zoom(path, band_y0, band_y1, bank, scale=3, min_ncc=0.80, min_margin=0.06):
    """إعادة قراية سطر واحد من كروب مكبّر (زوم) لو القراية العادية مش متأكدة."""
    im = Image.open(path).convert('RGB')
    crop = im.crop((X_LO, max(0, band_y0 - 6), X_HI, band_y1 + 6))
    crop = crop.resize((crop.width * scale, crop.height * scale), Image.LANCZOS)
    a = np.array(crop).astype(int)
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    red = (r > 150) & (g < 90) & (b < 90)
    dark = (r < 70) & (g < 70) & (b < 70)
    m = red | dark
    gs = P._groups(m)
    if len(gs) < 5:
        return None, "few-groups"
    dot = None
    for i in range(2, len(gs) - 1):
        if gs[i][1] - gs[i][0] <= 7 * scale:
            dot = i; break
    if dot is None:
        return None, "no-dot"
    ints, decs = [], []
    for i, (s, e) in enumerate(gs):
        if i == 0 or i == dot:
            continue
        sub = m[:, s:e]
        ys = np.nonzero(sub.sum(1) > 0)[0]
        if len(ys) == 0:
            return None, "empty"
        bmp = sub[ys.min():ys.max() + 1, :]
        # نرجّع الحجم للأصل قبل التطبيع
        h = max(1, int(round(bmp.shape[0] / scale)))
        im2 = Image.fromarray((bmp * 255).astype('uint8')).resize(
            (max(1, int(round(bmp.shape[1] / scale))), h), Image.LANCZOS)
        bmp2 = (np.array(im2) > 110).astype(np.uint8)
        ch, bb, ss = classify(bank, bmp2, min_ncc, min_margin)
        if ch is None:
            return None, "uncertain(%s %.2f/%s %.2f)" % (bb[0], bb[1], ss[0], ss[1])
        (ints if i < dot else decs).append(ch)
    if not ints or len(decs) != 2:
        return None, "shape"
    return float("".join(ints) + "." + "".join(decs)), "zoom"


def read(path, bank=None, want=None):
    """يرجّع قائمة بترتيب الشاشة: {y, price, conf} — price=None معناها مش متأكد."""
    bank = bank or load_bank()
    bands = P.extract(path, x_lo=X_LO, x_hi=X_HI)
    if want:
        bands = bands[:want]
    out = []
    for band in bands:
        ints, decs, conf, bad = [], [], 1.0, None
        for c in band["chars"]:
            if c["i"] == band["dot"]:
                continue
            ch, b, s = classify(bank, c["bmp"])
            if ch is None:
                bad = (b[0], round(b[1], 2), s[0], round(s[1], 2))
                break
            conf = min(conf, b[1])
            (ints if c["i"] < band["dot"] else decs).append(ch)
        if bad or not ints or len(decs) != 2:
            v2, why = _read_band_zoom(path, band["y"], band["y1"], bank)
            if v2 is not None:
                out.append({"y": band["y"], "price": v2, "conf": 0.0, "via": "zoom"})
                continue
            out.append({"y": band["y"], "price": None, "why": "unreadable",
                        "near": bad, "zoom": why})
        else:
            out.append({"y": band["y"], "price": float("".join(ints) + "." + "".join(decs)),
                        "conf": round(conf, 3)})
    return out


def bootstrap():
    """يبني البنك من الكارت المعروف + قالب 6 من سعر الشطب."""
    truth = ["30.00", "89.25", "98.88", "110.00", "59.22", "29.04"]
    labeled = []
    for band, val in zip(P.extract('/downloads/cur_cart.png'), truth):
        digs = [c for c in val if c.isdigit()]
        chars = [c for c in band["chars"] if c["i"] != band["dot"]]
        for c, d in zip(chars, digs):
            labeled.append((c["bmp"], d))
    # 6 من سعر الشطب 63.00
    im = Image.open('/downloads/cur_cart.png').convert('RGB')
    a = np.array(im).astype(int)
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    grey = (np.abs(r - 140) < 32) & (np.abs(g - 141) < 32) & (np.abs(b - 145) < 32)
    seg = grey[1642:1662, 595:700].copy()
    ncols = (seg.sum(0) > 0).sum()
    for i, v in enumerate(seg.sum(1) / max(1, ncols)):
        if v > 0.85:
            seg[i, :] = 0
    sub = seg[:, 20:32]
    ys = np.nonzero(sub.sum(1) > 0)[0]
    extra = [(sub[ys.min():ys.max() + 1, :], "6")]
    bank = build_bank(labeled, extra)
    save_bank(bank)
    return bank


if __name__ == "__main__":
    import sys
    bank = load_bank() if os.path.exists(BANK) else bootstrap()
    for f in sys.argv[1:]:
        print(f, [(x["price"], x.get("conf"), x.get("near")) for x in read(f, bank)])
