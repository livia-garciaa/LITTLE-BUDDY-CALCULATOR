"""Atualiza as imagens locais e produz um HTML independente na pasta dist."""

from pathlib import Path
from base64 import b64encode
import json
import re

ROOT = Path(__file__).resolve().parents[1]
MIME = {".webp": "image/webp", ".mp3": "audio/mpeg", ".png": "image/png"}


def incorporar(arquivo):
    dados = b64encode(arquivo.read_bytes()).decode()
    return f"data:{MIME[arquivo.suffix]};base64,{dados}"


arquivos = {
    p.name: incorporar(p)
    for p in sorted((ROOT / "assets").rglob("*"))
    if p.suffix in MIME and p.name not in {"fauna-beija-flor.mp3", "mizu.mp3"}
}
imagens = {k: v for k, v in arquivos.items() if k.endswith(".webp") or k.startswith("fauna-")}
(ROOT / "gerado").mkdir(exist_ok=True)
(ROOT / "gerado/imagens.js").write_text(
    "// Gerado automaticamente por ferramentas/gerar.py\nconst embeddedWorlds = "
    + json.dumps(imagens)
    + ";\n",
    encoding="utf-8",
)

html = (ROOT / "index.html").read_text(encoding="utf-8")
html = re.sub(r"<!-- inicio-local -->.*?<!-- fim-local -->", "", html, flags=re.S)
# O HTML independente não precisa buscar a paisagem em um arquivo externo.
html = re.sub(r'<link rel="preload" as="image" href="assets/images/Nubi.webp[^"]*"[^>]*>', "", html)
html = re.sub(
    r'src="assets/images/Nubi.webp(?:\?[^"]+)?"',
    lambda _: 'src="' + arquivos["Nubi.webp"] + '"',
    html,
)
css = (ROOT / "css/style.css").read_text(encoding="utf-8")
html = re.sub(
    r'<link[^>]+href="css/style.css(?:\?[^"]+)?"[^>]*>', lambda _: f"<style>{css}</style>", html
)


def incluir_script(match):
    nome = match[1].split("?", 1)[0]
    if nome == "js/recursos.js":
        codigo = "const arquivos=" + json.dumps(arquivos) + ";const asset=nome=>arquivos[nome];"
    else:
        codigo = (ROOT / nome).read_text(encoding="utf-8")
    return "<script>\n" + codigo.replace("</script", "<\\/script") + "\n</script>"


html = re.sub(r'<script src="([^"]+)"></script>', incluir_script, html)
avisos = "\n".join(
    (ROOT / nome).read_text(encoding="utf-8")
    for nome in ("LICENSE.txt", "vendor/LICENSE-three.txt", "CREDITOS-AUDIO.md")
)
(ROOT / "dist").mkdir(exist_ok=True)
(ROOT / "dist/Little-Buddy.html").write_text("<!--\n" + avisos + "\n-->\n" + html, encoding="utf-8")
