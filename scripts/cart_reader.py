#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""cart_reader.py — يقرا سلة SHEIN المشتركة على إيموليتور أندرويد عبر adb وينشر الأسعار.

الاستخدام:
  python3 cart_reader.py --url "https://onelink.shein.com/..." [--post]

المتطلبات على الرانر: adb، pillow، numpy. التطبيق لازم يكون متسطّب (com.zzkko).
المفاتيح: PRICE_KEY في البيئة.
"""
import argparse, json, os, re, subprocess, sys, time
import urllib.request, urllib.error

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import priceocr as P
import priceocr3 as R

PKG = "com.zzkko"
BASE = "https://byseam-extract.morida12112000.workers.dev"
BANK = os.path.join(HERE, "digit_bank.json")


def sh(*args, timeout=120, binary=False):
    r = subprocess.run(["adb", *args], capture_output=True, timeout=timeout)
    return r.stdout if binary else r.stdout.decode("utf-8", "replace")


def wait_boot(limit=300):
    t = time.time()
    sh("wait-for-device")
    while time.time() - t < limit:
        out = sh("shell", "getprop", "sys.boot_completed").strip()
        if out == "1":
            return round(time.time() - t, 1)
        time.sleep(2)
    raise SystemExit("emulator did not boot")


def shot(path):
    with open(path, "wb") as f:
        f.write(sh("exec-out", "screencap", "-p", binary=True))


def open_cart(url):
    """يفتح لينك السلة جوه تطبيق SHEIN نفسه — كروم بيتخانق معانا لو خد اللينك."""
    sh("shell", "pm", "set-app-links", "--package", PKG, "2", "all")
    sh("shell", "am", "start", "-a", "android.intent.action.VIEW", "-d", url, "-p", PKG)
    time.sleep(3)
    focus = sh("shell", "dumpsys window | grep -m1 mCurrentFocus")
    print("focus:", focus.strip()[:140], flush=True)
    if PKG not in focus:
        print("SHEIN not foreground — enabling app link selection", flush=True)
        sh("shell", "pm", "set-app-links-user-selection", "--user", "0", "--package", PKG, "true", "onelink.shein.com")
        sh("shell", "am", "start", "-a", "android.intent.action.VIEW", "-d", url)
        time.sleep(3)
        focus = sh("shell", "dumpsys window | grep -m1 mCurrentFocus")
        print("focus2:", focus.strip()[:140], flush=True)


def swipe_up(px=900, ms=500):
    sh("shell", "input", "swipe", "540", "1900", "540", str(1900 - px), str(ms))
    time.sleep(1.2)


def read_screen(path, bank):
    return [x["price"] for x in R.read(path, bank, want=None)]


def merge(prev, cur):
    for k in range(min(len(prev), len(cur)), 0, -1):
        if prev[-k:] == cur[:k]:
            return prev + cur[k:], k
    return prev, 0


def read_cart(url, want, bank, max_scrolls=14, out_dir="/tmp/shots"):
    os.makedirs(out_dir, exist_ok=True)
    t0 = time.time()
    open_cart(url)
    vals, shots = [], []
    deadline = t0 + 30
    while time.time() < deadline:
        p = os.path.join(out_dir, "s0.png")
        shot(p); shots.append(p)
        try:
            vals = read_screen(p, bank)
        except Exception:
            vals = []
        if vals:
            break
        time.sleep(0.5)
    scrolls = stalls = 0
    while len(vals) < want and scrolls < max_scrolls and time.time() - t0 < 180:
        scrolls += 1
        cur = []
        for _ in range(3):
            swipe_up()
            p = os.path.join(out_dir, "s%d.png" % len(shots))
            shot(p); shots.append(p)
            try:
                cur = read_screen(p, bank)
            except Exception:
                cur = []
            if cur and cur != vals[-len(cur):]:
                break
        merged, k = merge(vals, cur)
        if len(merged) > len(vals):
            vals = merged; stalls = 0
        else:
            stalls += 1
            if stalls >= 3:
                break
    return vals[:want], round(time.time() - t0, 1), shots


def fetch_queue(key):
    req = urllib.request.Request(BASE + "/api/app-queue?limit=50",
                                 headers={"x-app-price-key": key, "user-agent": "byseam-ci/1.0"})
    with urllib.request.urlopen(req, timeout=40) as x:
        return json.loads(x.read() or b"{}")


def post_price(key, body):
    req = urllib.request.Request(BASE + "/api/app-price", data=json.dumps(body).encode(),
                                 headers={"x-app-price-key": key, "user-agent": "byseam-ci/1.0",
                                          "content-type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=40) as x:
            return x.status, json.loads(x.read() or b"{}")
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read() or b"{}")
        except Exception:
            return e.code, {}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", required=True)
    ap.add_argument("--post", action="store_true")
    ap.add_argument("--want", type=int, default=0, help="عدد السطور (0 = من الـqueue)")
    args = ap.parse_args()

    key = os.environ.get("PRICE_KEY", "").strip()
    items = []
    if key:
        try:
            q = fetch_queue(key)
            for c in q.get("carts") or []:
                if args.url.split("?")[0].split("/")[-1] in (c.get("cart") or ""):
                    items = sorted(c.get("items") or [], key=lambda x: x.get("pos") or 0)
                    break
        except Exception as e:
            print("queue error:", e, flush=True)

    want = args.want or len(items) or 20
    bank = R.load_bank(BANK)

    t = time.time()
    boot = wait_boot()
    print("boot_s", boot, flush=True)
    vals, rt, shots = read_cart(args.url, want, bank)
    print(json.dumps({"read_s": rt, "want": want, "n": len(vals), "prices": vals,
                      "total_s": round(time.time() - t, 1)}, ensure_ascii=False), flush=True)

    if not args.post or not key:
        return
    if not items:
        print("NO_QUEUE_ITEMS — مفيش نشر", flush=True); return
    if len(vals) != len(items):
        print("MISMATCH want=%d got=%d — مفيش نشر" % (len(items), len(vals)), flush=True); return
    for it, price in zip(items, vals):
        if price is None:
            print("skip unreadable", it.get("sku"), flush=True); continue
        code, r = post_price(key, {"sku": str(it["sku"]), "size": it.get("size") or "",
                                   "price": round(float(price), 2), "currency": "AED",
                                   "source": "app-emulator", "title": (it.get("title") or "")[:180]})
        print("POST", it["sku"], it.get("size"), price, code, r.get("ok"), flush=True)


if __name__ == "__main__":
    main()
