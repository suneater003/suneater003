"""Turns the painted PNGs into small AVIF and WebP files. build.cjs runs this for you. Needs Pillow 11.3 or newer."""
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

# name prefix: (pixels per README pixel, WebP colour quality, WebP transparency quality)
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
# Browsers get the AVIF, which is smaller and closer to the painting. WebP is for the few that cannot read it.
# The smallest pictures gain nothing from AVIF, so they stay WebP only.
AVIF_QUALITY = 48
# The two big light scenes have a lot of see-through brushwork. 42 looks the same there and saves about 20 KB each.
AVIF_LIGHT_SCENE = 42
LIGHT_SCENES = ("hero", "curious")
WEBP_ONLY = ("about", "to-")


def shrink(source: Path, target: Path) -> int:
    """Saves the picture and returns the size of the file most browsers will load."""
    scale, quality, alpha = next((v for k, v in SETTINGS.items() if source.stem.startswith(k)), OTHERS[target.parent.name])
    image = Image.open(source).convert("RGBA")
    size = (round(image.width * scale / DRAWN_AT), round(image.height * scale / DRAWN_AT))
    target.parent.mkdir(parents=True, exist_ok=True)
    image = image.resize(size, Image.LANCZOS)
    image.save(target, "WEBP", quality=quality, alpha_quality=alpha, method=6)
    if not source.stem.startswith(WEBP_ONLY):
        target = target.with_suffix(".avif")
        light_scene = target.parent.name == "pastel" and target.stem in LIGHT_SCENES
        image.save(target, "AVIF", quality=AVIF_LIGHT_SCENE if light_scene else AVIF_QUALITY, speed=5, max_threads=2)
    return target.stat().st_size


if __name__ == "__main__":
    drawn, out = Path(sys.argv[1]), Path(sys.argv[2])
    for theme in sorted(p for p in drawn.iterdir() if p.is_dir()):
        files = sorted(theme.glob("*.png"))
        with ThreadPoolExecutor(4) as pool:
            total = sum(pool.map(lambda f: shrink(f, out / theme.name / (f.stem + ".webp")), files))
        print(theme.name, len(files), "pictures", round(total / 1024), "KB")
