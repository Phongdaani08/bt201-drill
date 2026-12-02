from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).parent
OUT = ROOT / "docs"
HEAD = """<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#F8F8F8" media="(prefers-color-scheme: light)">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Phum Rak Itim">
<link rel="apple-touch-icon" href="icon.png">
<style>
:root { padding: env(safe-area-inset-top, 0px) 0 env(safe-area-inset-bottom, 0px); }
body { margin: 0; }
</style>
"""


def build_page():
    source = (ROOT / "index.html").read_text(encoding="utf-8")
    head, body = source.split("</style>", 1)
    page = f"{HEAD}{head}</style>\n</head>\n<body>{body}\n</body>\n</html>\n"
    (OUT / "index.html").write_text(page, encoding="utf-8")


def build_icon(size=180):
    image = Image.new("RGB", (size, size), "#000000")
    points = [(0.5, 0.16), (0.8, 0.33), (0.8, 0.67), (0.5, 0.84), (0.2, 0.67), (0.2, 0.33)]
    ImageDraw.Draw(image).polygon([(x * size, y * size) for x, y in points], fill="#FFC000")
    image.save(OUT / "icon.png")


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    build_page()
    build_icon()
