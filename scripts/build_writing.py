#!/usr/bin/env python3
"""Build writing/index.html from articles.json so every article is listed in plain HTML."""
import json, html, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
data = json.load(open(os.path.join(ROOT, "articles.json"), encoding="utf-8"))
shell = open(os.path.join(ROOT, "case-studies", "index.html"), encoding="utf-8").read()
e = lambda s: html.escape(s or "", quote=True)
url = "https://samawasthi97.com/writing/"
title = "Writing on AI security, identity and cloud | Sam Awasthi"
desc = "Articles by Sam Awasthi on AI security, identity, data protection, cloud and go-to-market, plus essays on people and storytelling."

def item(a):
    meta = " · ".join(x for x in [", ".join(a.get("g") or []), a.get("d")] if x)
    s = (a.get("s") or "").strip()
    if s and s[-1] not in ".!?…":
        s = s.rsplit(" ", 1)[0] + "…" if len(s) > 180 else s
    out = '<h3><a href="%s" rel="me noopener" target="_blank">%s</a></h3>' % (e(a["u"] if a["u"].startswith("https://") else "#"), e(a["t"]))
    if meta: out += '<p class="m">%s</p>' % e(meta)
    if s: out += "<p>%s</p>" % e(s)
    return out

groups = [("Security, AI and infrastructure (LinkedIn)", data.get("linkedin", [])),
          ("People, mind and storytelling (Medium)", data.get("medium", []))]
main = "<h1>Writing</h1><p>Everything I have published, in one place.</p>" + "".join(
    "<h2>%s</h2>%s" % (e(h), "".join(item(a) for a in items)) for h, items in groups if items)

ld = {"@context": "https://schema.org", "@graph": [
    {"@type": "CollectionPage", "name": "Writing", "url": url, "author": {"@id": "https://samawasthi97.com/#person"}},
    {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://samawasthi97.com/"},
        {"@type": "ListItem", "position": 2, "name": "Writing", "item": url}]}]}

page = shell
page = re.sub(r"<title>.*?</title>", lambda m: "<title>%s</title>" % e(title), page)
for attr in ('name="description"', 'property="og:description"'):
    page = re.sub(r'(<meta %s content=")[^"]*' % attr, lambda m: m.group(1) + e(desc), page)
page = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + e(title), page)
page = re.sub(r'(<meta property="og:type" content=")[^"]*', lambda m: m.group(1) + "website", page)
page = page.replace("/share/case-studies.png", "/share/writing.png")
page = page.replace('href="https://samawasthi97.com/case-studies/"', 'href="%s"' % url)
page = page.replace('<meta property="og:url" content="https://samawasthi97.com/case-studies/">', '<meta property="og:url" content="%s">' % url)
page = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">%s</script>' % json.dumps(ld).replace("</", "<\\/"), page, flags=re.S)
cta = page[page.index('<p style="margin-top:36px">'):page.index("</main>")]
page = page[:page.index('<main class="w">') + 16] + main + cta + page[page.index("</main>"):]
os.makedirs(os.path.join(ROOT, "writing"), exist_ok=True)
open(os.path.join(ROOT, "writing", "index.html"), "w", encoding="utf-8").write(page)
import subprocess, sys
subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "update_csp.py")], check=True)
print("writing page:", sum(len(i) for _, i in groups), "articles")
