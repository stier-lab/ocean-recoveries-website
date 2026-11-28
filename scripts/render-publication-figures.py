"""Render verified figure regions from the local published PDFs; no data are redrawn."""

import hashlib
import json
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public/images/results"
MANIFEST = ROOT / "assets/published-figures/manifest.json"
FIGURES = [
    {
        "id": "vega-2026-healing",
        "source": "Vega et al. (Biology Letters) 2026.pdf",
        "page": 4,
        "figure": "Figure 2",
        "doi": "10.1098/rsbl.2026.0177",
        "full": [68, 35, 530, 384],
        "preview": [68, 35, 530, 384],
        "credit": "Vega et al. (2026), Biology Letters. Copyright 2026 The Authors. CC BY 4.0.",
        "reuse": "https://creativecommons.org/licenses/by/4.0/",
    },
    {
        "id": "rennick-2022-kelp",
        "source": "Rennick Difiore et al. (Ecology) 2022.pdf",
        "page": 8,
        "figure": "Figure 4; preview shows panel a",
        "doi": "10.1002/ecy.3673",
        "full": [88, 40, 505, 253],
        "preview": [88, 40, 299, 253],
        "credit": "Rennick et al. (2022), Ecology 103:e3673. Copyright 2022 The Ecological Society of America.",
        "reuse": "https://authors.wiley.com/author-resources/Journal-Authors/licensing-open-access/licensing/licensing-info-faqs.html",
    },
    {
        "id": "stier-osenberg-2025-density",
        "source": "Stier and Osenberg (Ecology Letters) 2025.pdf",
        "page": 8,
        "figure": "Figure 1; preview shows panel A",
        "doi": "10.1111/ele.70262",
        "full": [44, 32, 546, 579],
        "preview": [44, 32, 298, 566],
        "credit": "Stier and Osenberg (2025), Ecology Letters 28:e70262. Copyright 2025 John Wiley & Sons Ltd.",
        "reuse": "https://authors.wiley.com/author-resources/Journal-Authors/licensing-open-access/licensing/licensing-info-faqs.html",
    },
]


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    records = []
    for figure in FIGURES:
        source = ROOT / "publications/Lab Publications" / figure["source"]
        record = {
            **figure,
            "source_sha256": hashlib.sha256(source.read_bytes()).hexdigest(),
            "render_scale": 3,
            "outputs": {},
        }
        with pymupdf.open(source) as document:
            page = document[figure["page"] - 1]
            for variant in ("preview", "full"):
                filename = f'{figure["id"]}-{variant}.png'
                pixmap = page.get_pixmap(
                    matrix=pymupdf.Matrix(3, 3),
                    clip=pymupdf.Rect(figure[variant]),
                    alpha=False,
                )
                path = OUTPUT / filename
                pixmap.save(path)
                record["outputs"][variant] = {
                    "path": path.relative_to(ROOT).as_posix(),
                    "width": pixmap.width,
                    "height": pixmap.height,
                    "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
                }
        records.append(record)
        print(f'Rendered {figure["id"]}')
    MANIFEST.write_text(json.dumps(records, indent=2) + "\n")


if __name__ == "__main__":
    main()
