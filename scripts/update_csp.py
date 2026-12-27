#!/usr/bin/env python3
"""Write a Content-Security-Policy into every page, allowing only the inline scripts that are in that page.
Run after editing any inline <script>. The security workflow also runs it on every push that changes a page."""
import base64, glob, hashlib, os, re
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAGES = ["index.html", "404.html", "resume/index.html"] + glob.glob("case-studies/**/index.html", recursive=True) + glob.glob("writing/index.html")
GUARD = "<script>if(top!==self){try{top.location=self.location.href}catch(e){document.documentElement.style.display='none'}}</script>"

def csp(page):
    hashes = []
    for attrs, body in re.findall(r"<script\b([^>]*)>(.*?)</script\b[^>]*>", page, re.S | re.I):
        if "src=" in attrs or "application/ld+json" in attrs:
            continue
        h = "'sha256-%s'" % base64.b64encode(hashlib.sha256(body.encode("utf-8")).digest()).decode()
        if h not in hashes:
            hashes.append(h)
    return "; ".join([
        "default-src 'self'",
        "script-src 'self' https://www.googletagmanager.com " + " ".join(hashes),
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: https:",
        "font-src 'self'",
        "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
        "frame-src 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self' mailto:",
        "upgrade-insecure-requests"])

for f in PAGES:
    if not os.path.exists(f):
        continue
    s = open(f, encoding="utf-8", newline="").read()
    s = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>|<meta name="referrer"[^>]*>', "", s)
    s = s.replace(GUARD, "")
    m = re.search(r'<meta charset=[^>]*>', s)
    s = s[:m.end()] + GUARD + s[m.end():]
    tags = '<meta http-equiv="Content-Security-Policy" content="%s"><meta name="referrer" content="strict-origin-when-cross-origin">' % csp(s)
    s = s[:m.end()] + tags + s[m.end():]
    open(f, "w", encoding="utf-8", newline="").write(s)
    print("csp:", f)
