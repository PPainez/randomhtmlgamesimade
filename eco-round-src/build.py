# Builds ../eco-round.html: one offline file with the scripts and fonts built in.
# Run: python3 eco-round-src/build.py
import base64, pathlib, re
src = pathlib.Path(__file__).resolve().parent
html = (src / "index.html").read_text(encoding="utf-8")
for mark, name in (("DATA", "data.js"), ("ART", "art.js"), ("APP", "app.js")):
    html = html.replace(f"/*{mark}*/", (src / name).read_text(encoding="utf-8").replace("</script", "<\\/script"))
b64 = lambda f: base64.b64encode((src / "fonts" / f).read_bytes()).decode()
faces = "".join(
    f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b64(f)}) format('woff2')}}\n"
    for fam, w, f in (("Saira", "100 900", "saira.woff2"), ("Saira Stencil One", "400", "saira-stencil-one.woff2")))
html, n = re.subn(r'<link rel="preconnect".*?\n<link rel="stylesheet" href="https://fonts[^>]*>\n', lambda m: f"<style>\n{faces}</style>\n", html, flags=re.S)
assert n == 1, "font links not found"
(src.parent / "eco-round.html").write_text(html, encoding="utf-8")
print("eco-round.html", len(html), "characters")
