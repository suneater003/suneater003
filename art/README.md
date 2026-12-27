# How the Sun Eater is painted

The pictures in the [profile README](../README.md) are drawn by the code in this folder. No image editor or image generator is involved. Every ribbon, cloud and scrap of paper is made from thousands of small brush strokes, placed by a fixed random seed, so the same code always paints the same picture.

| File | What it holds |
|---|---|
| [`themes.js`](themes.js) | The two palettes |
| [`brushes.js`](brushes.js) | Brushes: silk ribbons, dry strokes, sky, clouds, mountains, the sun, torn paper and lettering |
| [`eater.js`](eater.js) | The Sun Eater, from crest to tail tip, with an open or closed mouth and three moods |
| [`scenes.js`](scenes.js) | One function for each picture, with its size |
| [`index.html`](index.html) | Shows the pictures in a browser |
| [`build.cjs`](build.cjs), [`shrink.py`](shrink.py) | Paint every picture and save small AVIF and WebP files in [`assets/sun-eater`](../assets/sun-eater) |

## Look at the pictures

Open `index.html` in a browser. Add options to the address to see less at once:

```
index.html?theme=cosmic
index.html?theme=pastel&only=hero,argus
```

## Repaint them

You need Node.js with `puppeteer-core` or `puppeteer`, Python with Pillow 11.3 or newer, and Edge or Chrome. If the browser isn't found, set `BROWSER_PATH` to its program file.

```bash
node art/build.cjs                    # every picture, both palettes
node art/build.cjs cosmic             # only this palette
node art/build.cjs cosmic hero,argus  # only these pictures
```

## The palettes

| Palette | Where it's used | Colours |
|---|---|---|
| `cosmic` (Cosmic Fusion) | The README in dark mode | Midnight navy, electric blue, indigo and violet, lit by coral, magenta and amber, with teal and ivory |
| `pastel` (Soft Pastel) | The README in light mode | Baby pink, lavender, soft blue, peach, butter yellow, sage and ivory |

Scenes only use colour names such as `coral` or `teal`, never a fixed value. That keeps the character and the paintings the same in both themes. GitHub picks the version that matches the visitor's light or dark setting.

## The Sun Eater

| Picture | Pose |
|---|---|
| `hero` | Holding the sun in its mouth, with six small suns along its tail, one for each project |
| `rest` | Asleep on its own coiled tail, which curls up and inward beside it, with dinner still glowing in one cheek |
| `hunt` | Small, and chasing the next bright thing, with four suns already glowing inside it |
| `curious` | Rising from behind the mountains, looking up at the next sun |

Every pose is put together from the same parts: a smooth crescent head with a hooked upper lip, a cream eye under a heavy blue lid, long leaf-shaped plumes with thin gold edges, a slim neck, and one long body that ends in a curl.

The body is one brush, `ribbon()`, used everywhere: it is also the eyelids in Argus, the waves in Aura, the tangle in Clarify, the roots in NeuroForge and the six strands beside the tools.

`strands` stands beside six groups of text that are 58 pixels apart on the GitHub profile page. It is painted with 64 pixels between strands and shown 344 pixels wide instead of 380, which brings them level. If a group of tools is added or removed, change the spacing in `scenes.js` to match.

## Credits

- [Archivo](https://github.com/Omnibus-Type/Archivo), under the [SIL Open Font License](fonts/OFL.txt), for the torn letters of the name
- [Caveat Brush](https://github.com/google/fonts/tree/main/ofl/caveatbrush), under the [SIL Open Font License](fonts/CaveatBrush-OFL.txt), for the brush lettering
- The GitHub mark comes from [Simple Icons](https://simpleicons.org). The GitHub and LinkedIn marks belong to their owners and are used only to label links.
