"""Render every lecture PDF page to docs/slides/<subject>/pNN.jpg for the in-app slide viewer."""
import sys
from pathlib import Path

import pymupdf

DOWNLOADS = Path.home() / "Downloads"
BT201 = DOWNLOADS / "BT201"
SOURCES = {
    "s1": DOWNLOADS / "BT201 บทนำไวรัส.pdf",
    "s2": DOWNLOADS / "ไวรัสสัตว์.pdf",
    "s3": DOWNLOADS / "แบคทีเรียเฟจ.pdf",
    "s4": BT201 / "(7)Virus diagnose.pdf",
    "s5": BT201 / "(10)Viral Infections .pdf",
    "s6": BT201 / "(11)Classification and morphology 2569.pdf",
    "s7": BT201 / "(12)significance of fungi.pdf",
    "s8": BT201 / "(13)Medical important fungi 2569.pdf",
    "s9": BT201 / "(1)BT201 บทนำภูมิคุ้มกันวิทยา.pdf",
    "s10": BT201 / "(3)แอนติเจนและแอนติบอดี.pdf",
    "s11": BT201 / "(2)ภูมิคุ้มกันโดยกำเนิดและปรับได้.pdf",
    "s12": BT201 / "(4)ภูมิคุ้มกันต่อเชื้อโรค.pdf",
    "s13": BT201 / "(5)Immunoassays.pdf",
}
WIDTH = 1200
QUALITY = 68
OUT = Path(__file__).resolve().parent.parent / "docs" / "slides"


def render(subject, pdf_path):
    target = OUT / subject
    target.mkdir(parents=True, exist_ok=True)
    doc = pymupdf.open(pdf_path)
    for number, page in enumerate(doc, start=1):
        zoom = WIDTH / page.rect.width
        pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False)
        pix.save(target / f"p{number:02d}.jpg", jpg_quality=QUALITY)
    return len(doc)


def main():
    counts = {}
    for subject, pdf_path in SOURCES.items():
        if not pdf_path.exists():
            sys.exit(f"missing source PDF: {pdf_path}")
        counts[subject] = render(subject, pdf_path)
    print(counts)


if __name__ == "__main__":
    main()
