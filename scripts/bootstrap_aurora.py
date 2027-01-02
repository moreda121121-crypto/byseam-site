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
            "clickable": n.get("clickable") == "true",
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


def back(n=1):
    for _ in range(n):
        sh("shell", "input", "keyevent", "4")
        time.sleep(1.6)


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


def onboarding():
    """شاشات الترحيب والأذونات — بتتنفذ مرة واحدة بس (الأولى)."""
    for step in range(10):
        items, txt = screen("onboard-%d" % step)
        if "allow from this source" in txt:
            tap(find(items, ["allow from this source"]), 2.0)
            back(1)
            time.sleep(2.0)
            continue
        if find(items, ["finish"], exact=True):
            tap_needle(items, ["finish"], exact=True, wait=3)
            return
        if find(items, ["installer permission", "external storage", "background downloads",
                        "notifications", "app links"]):
            if tap_needle(items, ["grant"], wait=3.5):
                continue
        if tap_needle(items, ["next"], exact=True, wait=2.5):
            continue
        if tap_needle(items, ["continue"], exact=True, wait=2.5):
            continue
        if tap_needle(items, ["skip"], exact=True, wait=2.5):
            continue
        return


def spoof_device():
    """يفتح Settings → Spoof device ويختار بروفايل تاني. بيرجع True لو نجح."""
    print("spoof: opening settings", flush=True)
    back(2)
    items, txt = screen("home")
    if not tap_needle(items, ["settings"], wait=3.5):
        print("spoof: no settings entry", flush=True)
        return False
    items, txt = screen("settings")
    for i in range(7):
        if find(items, ["spoof", "device"]):
            break
        sh("shell", "input", "swipe", "540", "1900", "540", "800", "300")
        time.sleep(2)
        items, txt = screen("settings-scroll-%d" % i)
    e = find(items, ["spoof"])
    if not e:
        print("spoof: no spoof section found", flush=True)
        return False
    tap(e, 3.5)
    items, txt = screen("spoof-list")
    e = find(items, ["pixel 6", "pixel 7", "pixel 5", "pixel"])
    if not e:
        cands = [i for i in items if len(i["text"]) > 3 and not i["text"].lower().startswith("spoof")]
        e = cands[2] if len(cands) > 2 else None
    if not e:
        print("spoof: no device to pick", flush=True)
        return False
    tap(e, 3.0)
    items, txt = screen("spoof-picked")
    if find(items, ["apply", "save", "ok", "done", "set"]):
        tap_needle(items, ["apply", "save", "ok", "done", "set"], wait=3)
    back(2)
    items, txt = screen("after-spoof")
    print("spoof: done", flush=True)
    return True


def anonymous_session():
    """يحاول يعمل جلسة مجهولة، ويجرّب spoof مرة واحدة لو اترفض."""
    for attempt in range(2):
        items, txt = screen("login-%d" % attempt)
        if "access denied" in txt:
            if attempt == 0 and spoof_device():
                items, txt = screen("login-after-spoof")
            else:
                return False
        if not find(items, ["anonymous"]):
            print("login: no anonymous button", flush=True)
            return False
        tap_needle(items, ["anonymous"], wait=6)
        items, txt = screen("anon-%d" % attempt)
        if "access denied" in txt:
            print("anon: access denied", flush=True)
            continue
        return True
    return False


def open_app_page():
    print("opening market://details?id=%s" % PKG_SHEIN, flush=True)
    out = sh("shell", "am", "start", "-a", "android.intent.action.VIEW",
             "-d", "market://details?id=%s" % PKG_SHEIN)
    print(out.strip()[:300], flush=True)
    time.sleep(6)
    items, txt = screen("intent")
    # شيت "Continue to Aurora Store?" بتاع أندرويد
    if find(items, ["open"], exact=True):
        tap_needle(items, ["open"], exact=True, wait=8)
    else:
        time.sleep(3)
    items, txt = screen("app-page")
    return items, txt


def install_shein():
    for i in range(80):
        if installed(PKG_SHEIN):
            return i * 3
        items = nodes()
        e = find(items, ["install"], exact=True) or find(items, ["install"])
        if e:
            tap(e, 4)
        elif find(items, ["open"], exact=True):
            # الصفحة اتفتحت على التطبيق المتثبت؟ مش متوقع هنا.
            pass
        elif find(items, ["accept", "allow", "continue"], exact=True):
            tap_needle(items, ["accept", "allow", "continue"], exact=True, wait=3)
        time.sleep(3)
        if i % 10 == 0:
            screen("install-%d" % i)
    return None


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
        items, txt = screen("start")
        if "finish" in txt or "installer permission" in txt or "allow from this source" in txt:
            onboarding()

        if not anonymous_session():
            items, txt = screen("session-failed")
            print("::error::Aurora anonymous session refused (access denied)", flush=True)
            sys.exit(2)

        open_app_page()
        at = install_shein()
        if at is None and not installed(PKG_SHEIN):
            items, txt = screen("fail")
            print("::error::SHEIN did not install", flush=True)
            sys.exit(1)
        print("SHEIN installed (checked after ~%ss)" % (at,), flush=True)

    path = sh("shell", "pm", "path", PKG_SHEIN).strip()
    print("package_path:", path, flush=True)
    apk = [l.split(":", 1)[1].strip() for l in path.splitlines() if l.startswith("package:")]
    if apk:
        sh("pull", apk[0], "/tmp/shein-installed.apk")
        print("pulled:", apk[0], flush=True)
    print(sh("shell", "dumpsys", "package", PKG_SHEIN).split("signatures", 1)[-1][:400], flush=True)


if __name__ == "__main__":
    main()
