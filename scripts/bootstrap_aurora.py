#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""bootstrap_aurora.py — يثبت SHEIN من Aurora Store على الإيموليتور مرة واحدة.

بيشتغل بـadb + uiautomator (بدون مكتبات خارجية). بيطبع كل شاشة في اللوج
ويصوّرها في /tmp/shots عشان لو واجهة Aurora اتغيرت يبان مكان التعديل.
"""
import os
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

PKG_AURORA = "com.aurora.store"
PKG_SHEIN = "com.zzkko"
SHOTS = "/tmp/shots"
os.makedirs(SHOTS, exist_ok=True)

_shot_n = [0]


def sh(*a, timeout=180):
    r = subprocess.run(["adb", *a], capture_output=True, timeout=timeout)
    return r.stdout.decode("utf-8", "replace")


def shot(tag):
    _shot_n[0] += 1
    path = "%s/%02d-%s.png" % (SHOTS, _shot_n[0], re.sub(r"[^a-z0-9-]+", "_", tag.lower())[:30])
    try:
        with open(path, "wb") as f:
            f.write(subprocess.run(["adb", "exec-out", "screencap", "-p"],
                                   capture_output=True, timeout=60).stdout)
    except Exception as e:
        print("shot failed: %r" % (e,), flush=True)


def nodes():
    sh("shell", "uiautomator", "dump", "/sdcard/ui.xml")
    out = sh("shell", "cat", "/sdcard/ui.xml")
    try:
        root = ET.fromstring(out)
    except Exception:
        return []
    res = []
    for n in root.iter("node"):
        b = re.findall(r"-?\d+", n.get("bounds") or "")
        if len(b) != 4:
            continue
        x1, y1, x2, y2 = map(int, b)
        res.append({
            "text": (n.get("text") or "").strip(),
            "desc": (n.get("content-desc") or "").strip(),
            "cls": n.get("class") or "",
            "checkable": n.get("checkable") == "true",
            "checked": n.get("checked") == "true",
            "cx": (x1 + x2) // 2, "cy": (y1 + y2) // 2, "y1": y1,
        })
    return res


def screen(tag=""):
    items = nodes()
    txt = " | ".join((i["text"] or i["desc"])[:28] for i in items if i["text"] or i["desc"])
    print("[%s] %d nodes: %s" % (tag, len(items), txt[:700]), flush=True)
    shot(tag)
    return items, txt.lower()


def tap(e, wait=2.0):
    print("  tap %r at %s,%s" % ((e["text"] or e["desc"])[:40], e["cx"], e["cy"]), flush=True)
    sh("shell", "input", "tap", str(e["cx"]), str(e["cy"]))
    time.sleep(wait)


def find(items, needles, exact=False):
    for e in items:
        hay = (e["text"] + " " + e["desc"]).lower().strip()
        if not hay:
            continue
        for n in needles:
            n = n.lower()
            if (hay == n) if exact else (n in hay):
                return e
    return None


def tap_needle(items, needles, exact=False, wait=2.0):
    e = find(items, needles, exact)
    if e:
        tap(e, wait)
        return True
    return False


def installed(pkg):
    return ("package:" + pkg) in sh("shell", "pm", "list", "packages")


def main():
    print("waiting for device…", flush=True)
    sh("wait-for-device")
    for _ in range(60):
        if sh("shell", "getprop", "sys.boot_completed").strip() == "1":
            break
        time.sleep(2)

    if installed(PKG_SHEIN):
        print("SHEIN already installed — nothing to do", flush=True)
    else:
        print("launching Aurora", flush=True)
        sh("shell", "monkey", "-p", PKG_AURORA, "-c", "android.intent.category.LAUNCHER", "1")
        time.sleep(8)

        # ---------- المرحلة 1: الأونبوردنج + الأذونات ----------
        for step in range(14):
            items, txt = screen("onboard-%d" % step)
            if "allow from this source" in txt:
                # صفحة إعدادات أندرويد: نشغّل التوجل ونرجع
                e = find(items, ["allow from this source"])
                tap(e, 2.0)
                sh("shell", "input", "keyevent", "4")  # back
                time.sleep(2.5)
                continue
            if "finish" in txt and find(items, ["finish"], exact=True):
                tap_needle(items, ["finish"], exact=True, wait=3)
                break
            if find(items, ["installer permission", "external storage", "background downloads",
                            "notifications", "app links"]):
                e = find(items, ["grant"])
                if e:
                    tap(e, 3.5)
                    continue
            if tap_needle(items, ["next"], exact=True, wait=2.5):
                continue
            if tap_needle(items, ["continue"], exact=True, wait=2.5):
                continue
            if tap_needle(items, ["skip"], exact=True, wait=2.5):
                continue
            print("  onboarding: no known control, stopping loop", flush=True)
            break

        time.sleep(3)
        items, txt = screen("post-onboard")

        # ---------- المرحلة 2: جلسة مجهولة ----------
        if find(items, ["anonymous", "مجهول", "session"]):
            tap_needle(items, ["anonymous", "مجهول"], wait=3)
            items, txt = screen("session-pick")
            tap_needle(items, ["continue", "next", "ok", "done"], wait=4)
        items, txt = screen("session-done")
        if find(items, ["accept", "agree", "موافق"]):
            tap_needle(items, ["accept", "agree"], wait=3)

        # ---------- المرحلة 3: صفحة SHEIN ----------
        print("opening market://details?id=%s" % PKG_SHEIN, flush=True)
        out = sh("shell", "am", "start", "-a", "android.intent.action.VIEW",
                 "-d", "market://details?id=%s" % PKG_SHEIN)
        print(out.strip()[:300], flush=True)
        time.sleep(8)
        items, txt = screen("app-page")
        if not find(items, ["shein"]):
            # خطة بديلة: بحث من داخل Aurora
            print("market intent did not land, trying search", flush=True)
            tap_needle(items, ["search"], wait=3)
            sh("shell", "input", "text", "SHEIN")
            sh("shell", "input", "keyevent", "66")
            time.sleep(7)
            items, txt = screen("search")
            tap_needle(items, ["shein"], wait=6)
            items, txt = screen("app-page-2")

        # ---------- المرحلة 4: التثبيت ----------
        installed_at = None
        for i in range(90):
            if installed(PKG_SHEIN):
                installed_at = i * 3
                break
            items, txt = screen("install-%d" % i) if i % 5 == 0 else (nodes(), "")
            if not txt:
                items = nodes()
            if find(items, ["install"], exact=True) or find(items, ["install"]):
                tap_needle(items, ["install"], wait=4)
            elif find(items, ["accept", "allow"]):
                tap_needle(items, ["accept", "allow"], wait=3)
            elif find(items, ["open", "cancel"]):
                pass
            time.sleep(3)

        if installed_at is None and installed(PKG_SHEIN):
            installed_at = 0
        if installed_at is None:
            items, txt = screen("fail")
            print("::error::SHEIN did not install", flush=True)
            sys.exit(1)
        print("SHEIN installed (checked after ~%ds)" % installed_at, flush=True)

    # ---------- تحقق: مسار الحزمة + بصمة الشهادة ----------
    path = sh("shell", "pm", "path", PKG_SHEIN).strip()
    print("package_path:", path, flush=True)
    apk = [l.split(":", 1)[1].strip() for l in path.splitlines() if l.startswith("package:")]
    if apk:
        sh("pull", apk[0], "/tmp/shein-installed.apk")
        print("pulled:", apk[0], flush=True)
    print(sh("shell", "dumpsys", "package", PKG_SHEIN).split("signatures", 1)[-1][:400], flush=True)


if __name__ == "__main__":
    main()
