"""Turns the painted PNGs into small WebP files. build.cjs runs this for you. Needs Pillow."""
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

# name prefix: (pixels per README pixel, colour quality, transparency quality)
# Below 72, soft edges have too few transparency steps and show rings. On the dark page only the glows need that.
SETTINGS = {
    "hero": (1.25, 42, 72),
    "curious": (1.2, 40, 73),
    "path": (1.2, 42, 73),
    "hunt": (1.3, 42, 73),
    "about": (1.8, 60, 55),
    "to-": (2, 70, 55),
}
OTHERS = {"cosmic": (1.3, 42, 45), "pastel": (1.3, 42, 72)}
DRAWN_AT = 2


def shrink(source: Path, target: Path) -> int:
    scale, quality, alpha = next((v for k, v in SETTINGS.items() if source.stem.startswith(k)), OTHERS[target.parent.name])
    image = Image.open(source).convert("RGBA")
    size = (round(image.width * scale / DRAWN_AT), round(image.height * scale / DRAWN_AT))
    target.parent.mkdir(parents=True, exist_ok=True)
    image.resize(size, Image.LANCZOS).save(target, "WEBP", quality=quality, alpha_quality=alpha, method=6)
    return target.stat().st_size


if __name__ == "__main__":
    drawn, out = Path(sys.argv[1]), Path(sys.argv[2])
    for theme in sorted(p for p in drawn.iterdir() if p.is_dir()):
        files = sorted(theme.glob("*.png"))
        with ThreadPoolExecutor(4) as pool:
            total = sum(pool.map(lambda f: shrink(f, out / theme.name / (f.stem + ".webp")), files))
        print(theme.name, len(files), "pictures", round(total / 1024), "KB")
