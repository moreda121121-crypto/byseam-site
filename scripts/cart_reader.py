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


def _tap_text(needles, tries=8):
    import xml.etree.ElementTree as ET
    for _ in range(tries):
        sh("shell", "uiautomator", "dump", "/sdcard/ui.xml")
        xml = sh("shell", "cat", "/sdcard/ui.xml")
        try:
            root = ET.fromstring(xml)
        except Exception:
            root = None
        if root is not None:
            for n in root.iter("node"):
                hay = ((n.get("text") or "") + " " + (n.get("content-desc") or "")).lower()
                if any(k in hay for k in needles):
                    b = re.findall(r"-?\d+", n.get("bounds") or "")
                    if len(b) == 4:
                        x1, y1, x2, y2 = map(int, b)
                        print("tap %r" % hay.strip()[:30], flush=True)
                        sh("shell", "input", "tap", str((x1 + x2) // 2), str((y1 + y2) // 2))
                        time.sleep(2)
                        return True
        time.sleep(2)
    return False


def _nodes():
    import xml.etree.ElementTree as ET
    sh("shell", "uiautomator", "dump", "/sdcard/ui.xml")
    xml = sh("shell", "cat", "/sdcard/ui.xml")
    out = []
    try:
        root = ET.fromstring(xml)
    except Exception:
        return out
    for n in root.iter("node"):
        b = re.findall(r"-?\d+", n.get("bounds") or "")
        if len(b) != 4:
            continue
        x1, y1, x2, y2 = map(int, b)
        out.append(((n.get("text") or "").strip(), (n.get("content-desc") or "").strip(),
                    (x1 + x2) // 2, (y1 + y2) // 2))
    return out


def _tap(needles, exact=False, tries=3, wait=2.0):
    for _ in range(tries):
        for text, desc, cx, cy in _nodes():
            hay = (text + " " + desc).lower().strip()
            if not hay:
                continue
            for nd in needles:
                nd = nd.lower()
                if (hay == nd) if exact else (nd in hay):
                    print("tap %r at %s,%s" % (hay[:34], cx, cy), flush=True)
                    sh("shell", "input", "tap", str(cx), str(cy))
                    time.sleep(wait)
                    return True
        time.sleep(1.5)
    return False


def _swipe_up_screen():
    sh("shell", "input", "swipe", "540", "1700", "540", "900", "300")
    time.sleep(1.5)


def prepare_app():
    """يقفل ديالوج التحديث ويحوّل المتجر للإمارات — جيتهاب آيبيه أمريكي فالتطبيق بيفتح US."""
    # ديالوج ANR بتاع الـlauncher + ديالوج التحديث — لازم يتقفلوا قبل أي حاجة
    for _ in range(8):
        texts = " ".join((t + " " + d).lower() for t, d, _, _ in _nodes())
        if "isn't responding" in texts or "not responding" in texts:
            _tap(["wait"], exact=True, tries=1, wait=2.5)
            continue
        if _tap(["ignore this version"], tries=1, wait=2.5):
            continue
        if _tap(["not now", "no thanks"], tries=1, wait=2):
            continue
        break
    shot("/tmp/shots/prep_start.png")
    if _tap(["me"], exact=True, tries=3, wait=3):
        shot("/tmp/shots/prep_me.png")
    _tap(["settings"], tries=3, wait=3)
    shot("/tmp/shots/prep_settings.png")
    got = False
    for _ in range(4):
        if _tap(["country/region", "country / region", "country & region", "region"], tries=1, wait=3):
            got = True
            break
        _swipe_up_screen()
    shot("/tmp/shots/prep_country.png")
    if got:
        for _ in range(8):
            if _tap(["united arab emirates", "uae", "الإمارات"], tries=1, wait=3):
                break
            _swipe_up_screen()
        shot("/tmp/shots/prep_uae.png")
        _tap(["confirm", "ok", "save", "done", "apply", "yes"], tries=1, wait=3)
    shot("/tmp/shots/prep_done.png")


def chrome_ready():
    """يتخطى شاشة الترحيب بتاعة كروم — من غيرها اللينك بيتقفل في FirstRunActivity."""
    sh("shell", "am", "set-debug-app", "--persistent", "com.android.chrome")
    sh("shell", "echo '_ --disable-fre --no-default-browser-check --no-first-run' > /data/local/tmp/chrome-command-line")
    sh("shell", "chmod 644 /data/local/tmp/chrome-command-line")


def open_cart(url):
    """يشغّل SHEIN، وبعدين يفتح لينك السلة — الصفحة بتحوّل للتطبيق لو التطبيق شغال."""
    chrome_ready()
    for _ in range(3):
        sh("shell", "am", "start", "-n", PKG + "/com.zzkko.bussiness.login.ui.MainTabsActivity")
        time.sleep(6)
        if PKG in sh("shell", "dumpsys window | grep -m1 mCurrentFocus"):
            break
        sh("shell", "monkey", "-p", PKG, "-c", "android.intent.category.LAUNCHER", "1")
        time.sleep(5)
    prepare_app()
    shot("/tmp/shots/app_launch.png")
    print("focus_app:", sh("shell", "dumpsys window | grep -m1 mCurrentFocus").strip()[:130], flush=True)
    sh("shell", "am", "start", "-a", "android.intent.action.VIEW", "-d", url)
    time.sleep(6)
    shot("/tmp/shots/after_open.png")
    _tap_text(["use without an account", "accept & continue", "no thanks", "not now"])
    for i in range(7):
        f = sh("shell", "dumpsys window | grep -m1 mCurrentFocus")
        print("focus%d:" % i, f.strip()[:130], flush=True)
        if PKG in f:
            break
        _tap_text(["open", "allow", "continue"], tries=2)
        time.sleep(4)
    shot("/tmp/shots/after_wait.png")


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
