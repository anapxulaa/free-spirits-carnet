"""Junta index.html + css/ + js/ en un solo archivo autocontenido.
Uso:  python3 build.py   →  crea carnet-de-paciente.html
"""
import re, pathlib
root = pathlib.Path(__file__).parent
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "css/styles.css").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="css/styles.css" />', "<style>\n" + css + "</style>")
def inline(m):
    js = (root / m.group(1)).read_text(encoding="utf-8").replace("</script", "<\\/script")
    return "<script>\n" + js + "</script>"
html = re.sub(r'<script defer src="(js/[\w-]+\.js)"></script>', inline, html)
# Los scripts inline no aceptan defer: se mueven al final del <body>.
scripts = re.findall(r"    <script>\n.*?</script>\n", html, flags=re.S)
for s in scripts: html = html.replace(s, "", 1)
html = html.replace("  </body>", "".join(scripts) + "  </body>")
(root / "carnet-de-paciente.html").write_text(html, encoding="utf-8")
print("Listo: carnet-de-paciente.html")
