#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""bootstrap_aurora.py — يثبت SHEIN من Aurora Store على الإيموليتور مرة واحدة.

بيشتغل بـadb + uiautomator (بدون مكتبات خارجية). بيطبع كل شاشة في اللوج
عشان لو واجهة Aurora اتغيرت يبان مكان التعديل.
"""
import re, subprocess, sys, time
import xml.etree.ElementTree as ET

PKG_AURORA = "com.aurora.store"
PKG_SHEIN = "com.zzkko"


def sh(*a, timeout=120, binary=False):
    r = subprocess.run(["adb", *a], capture_output=True, timeout=timeout)
    return r.stdout if binary else r.stdout.decode("utf-8", "replace")


def els():
    sh("shell", "uiautomator", "dump", "/sdcard/ui.xml")
    out = sh("shell", "cat", "/sdcard/ui.xml").stdout if False else sh("shell", "cat", "/sdcard/ui.xml")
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
        res.append({"text": (n.get("text") or "").strip(),
                    "desc": (n.get("content-desc") or "").strip(),
                    "cx": (x1 + x2) // 2, "cy": (y1 + y2) // 2})
    return res


def show(tag=""):
    items = els()
    print("[%s] %d nodes: %s" % (tag, len(items),
          " | ".join((i["text"] or i["desc"])[:24] for i in items if i["text"] or i["desc"])[:600]), flush=True)
    return items


def tap_text(needles, tries=20, wait=2.0):
    """يدوّر على عنصر نصه فيه أي من needles ويضغطه."""
    for _ in range(tries):
        for e in els():
            hay = (e["text"] + " " + e["desc"]).lower()
            for n in needles:
                if n.lower() in hay:
                    print("tap %r at %s,%s" % (hay[:30], e["cx"], e["cy"]), flush=True)
                    sh("shell", "input", "tap", str(e["cx"]), str(e["cy"]))
                    time.sleep(wait)
                    return True
        time.sleep(1.5)
    return False


def installed(pkg):
    return pkg in sh("shell", "pm", "list", "packages").stdout if False else pkg in sh("shell", "pm", "list", "packages")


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
        show("aurora-start")
        # جلسة مجهولة
        tap_text(["anonymous", "مجهول", "continue", "next", "allow"], tries=8)
        show("after-session")
        # بحث
        tap_text(["search", "بحث"], tries=8)
        sh("shell", "input", "text", "SHEIN")
        sh("shell", "input", "keyevent", "66")
        time.sleep(6)
        show("search")
        tap_text(["SHEIN-Shopping Online", "SHEIN"], tries=10)
        time.sleep(6)
        show("app-page")
        tap_text(["install", "تثبيت"], tries=12, wait=3)
        for i in range(60):
            if installed(PKG_SHEIN):
                print("SHEIN installed after %ds" % (i * 3), flush=True)
                break
            time.sleep(3)
        else:
            print("::error::SHEIN did not install", flush=True)
            show("fail")
            sys.exit(1)

    # تحقق: مسار الحزمة + بصمة الشهادة
    path = sh("shell", "pm", "path", PKG_SHEIN).strip()
    print("package_path:", path, flush=True)
    apk = path.split(":")[-1].strip()
    sh("pull", apk, "/tmp/shein-installed.apk")
    print(sh("shell", "dumpsys", "package", PKG_SHEIN, "|", "grep", "-A2", "signatures"), flush=True)


if __name__ == "__main__":
    main()
