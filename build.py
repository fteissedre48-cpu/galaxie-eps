#!/usr/bin/env python3
"""Reconstruit Galaxie_EPS_SC.html depuis src/ (équivalent de build.ps1, pour Linux/Mac/cloud).
Utilisation : python3 build.py
"""
import base64, json, os, re, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")
MIMES = {".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
         ".svg": "image/svg+xml", ".gif": "image/gif", ".woff2": "font/woff2", ".woff": "font/woff"}

def read_src(rel):
    p = os.path.join(SRC, rel)
    if not os.path.isfile(p):
        sys.exit(f"Fichier introuvable : src/{rel}")
    with open(p, encoding="utf-8-sig", newline="") as f:
        return f.read()

def expand(text, depth=0):
    if depth > 10:
        sys.exit("Inclusions trop imbriquées")
    return re.sub(r"(?m)^<!--@include ([^>\r\n]+)-->\r?\n",
                  lambda m: expand(read_src(m.group(1).strip()), depth + 1), text)

def js_string(s):
    # même forme que ConvertTo-Json -Compress de PowerShell 5.1
    out = json.dumps(s, ensure_ascii=False)
    for c, r in (("<", "\\u003c"), (">", "\\u003e"), ("&", "\\u0026"), ("'", "\\u0027")):
        out = out.replace(c, r)
    return out

def asset(m):
    rel = m.group(1)
    p = os.path.join(SRC, "assets", rel)
    if not os.path.isfile(p):
        sys.exit(f"Image introuvable : src/assets/{rel}")
    mime = MIMES.get(os.path.splitext(p)[1].lower())
    if not mime:
        sys.exit(f"Type de fichier non géré : {rel}")
    with open(p, "rb") as f:
        return f"data:{mime};base64," + base64.b64encode(f.read()).decode()

def build_page(page, out):
    html = expand(read_src(page))
    html = re.sub(r'"@css:([A-Za-z0-9_./-]+)"', lambda m: js_string(read_src("css/" + m.group(1))), html)
    html = re.sub(r'"@raw:([A-Za-z0-9_./-]+)"', lambda m: js_string(read_src(m.group(1))), html)
    html = re.sub(r"@asset:([A-Za-z0-9_./-]+)", asset, html)
    dest = os.path.join(ROOT, out)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open(dest, "w", encoding="utf-8", newline="") as f:
        f.write(html)
    print(f"Fichier reconstruit : {out} ({os.path.getsize(dest) // 1024} Ko)")

if __name__ == "__main__":
    build_page("index.html", sys.argv[1] if len(sys.argv) > 1 else "Galaxie_EPS_SC.html")
    build_page("telephone/index.html", "telephone/index.html")
    with open(os.path.join(ROOT, "telephone/sw.js"), "w", encoding="utf-8", newline="") as f:
        f.write(read_src("telephone/sw.js"))
