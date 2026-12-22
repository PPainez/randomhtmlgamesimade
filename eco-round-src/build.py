# Builds ../eco-round.html: one file with the scripts, catalog and font built in.
# Skin pictures are not in the file. They load from Steam when you're online,
# and the drawings in art.js take over when you're not.
# Run: python3 eco-round-src/build.py
import base64, pathlib, re
src = pathlib.Path(__file__).resolve().parent
html = (src / "index.html").read_text(encoding="utf-8")
for mark, name in (("DATA", "data.js"), ("PHOTOS", "photos.js"), ("ART", "art.js"), ("APP", "app.js")):
    assert f"/*{mark}*/" in html, mark
    html = html.replace(f"/*{mark}*/", (src / name).read_text(encoding="utf-8").replace("</script", "<\\/script"))
font = base64.b64encode((src / "fonts" / "saira.woff2").read_bytes()).decode()
face = f"@font-face{{font-family:Saira;font-weight:100 900;font-stretch:50% 125%;font-display:swap;src:url(data:font/woff2;base64,{font}) format('woff2')}}"
html, n = re.subn(r'<link rel="preconnect".*?\n<link rel="stylesheet" href="https://fonts[^>]*>\n', lambda m: f"<style>{face}</style>\n", html, flags=re.S)
assert n == 1, "font links not found"
(src.parent / "eco-round.html").write_text(html, encoding="utf-8")
print("eco-round.html", len(html), "characters")
