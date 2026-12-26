"""Paints one piece of the sun on the profile page.

A visitor opens an issue titled "Paint the sun: teal". The workflow in
.github/workflows/paint-the-sun.yml passes the title and the visitor's
username to this script, which colours the next piece and redraws sun.svg.

Everything a visitor sends is checked against a fixed list or a strict
pattern before it is used. Nothing they type is ever drawn or run.
"""
import json
import math
import os
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
COLOURS = {
    "red": "#e5383b",
    "orange": "#f2600c",
    "yellow": "#eda200",
    "pink": "#e8488a",
    "teal": "#12a594",
    "violet": "#7c5cff",
}
MAX_PER_PERSON = 3
TITLE = re.compile(r"Paint the sun: (red|orange|yellow|pink|teal|violet)", re.IGNORECASE)
USERNAME = re.compile(r"[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})")

W, H, CX, CY = 640, 760, 320, 300
SUN = COLOURS["orange"]


class Rejected(Exception):
    """The request can't be painted. The message is shown to the visitor."""


# ---------------------------------------------------------------- the rules

def paint(state, title, username):
    """Return a new state with one more piece painted, or raise Rejected."""
    match = TITLE.fullmatch(title.strip())
    if not match:
        raise Rejected("I couldn't read that colour. Please use one of the colour links on my profile.")
    if not USERNAME.fullmatch(username):
        raise Rejected("I couldn't read your username, so nothing was painted.")

    pieces = list(state["pieces"])
    suns = state["finished_suns"]
    if len(pieces) >= len(PIECES):  # the last sun is complete, so start a new one
        pieces, suns = [], suns + 1

    if sum(p["by"].lower() == username.lower() for p in pieces) >= MAX_PER_PERSON:
        raise Rejected(f"You've already painted {MAX_PER_PERSON} pieces of this sun. Thank you! The rest is for other people.")

    pieces.append({"colour": match[1].lower(), "by": username})
    return {"finished_suns": suns, "pieces": pieces}


# -------------------------------------------------------------- the drawing

def n(value):
    return f"{value:.1f}".rstrip("0").rstrip(".")


def lay_out():
    """Every paintable dot, in the order it gets painted: the disc from the middle outwards, then twelve rays."""
    gap = 47
    disc = [((x - 3.5) * gap, (y - 3.5) * gap) for y in range(8) for x in range(8)]
    disc = [d for d in disc if math.hypot(*d) < 4.2 * gap]
    disc.sort(key=lambda d: (round(math.hypot(*d)), math.atan2(d[0], -d[1]) % math.tau))
    rays = [(262 * math.sin(math.tau * i / 12), -262 * math.cos(math.tau * i / 12)) for i in range(12)]
    return [(CX + x, CY + y) for x, y in disc + rays]


PIECES = lay_out()


def draw(state):
    """No background, and only colours that stay readable on GitHub's light and dark pages."""
    done = state["pieces"]
    total = len(PIECES)
    dots = []
    for i, (x, y) in enumerate(PIECES):
        if i < len(done):
            dots.append(f'<circle cx="{n(x)}" cy="{n(y)}" r="20" fill="{COLOURS[done[i]["colour"]]}"/>')
        elif i == len(done):  # the dot the next visitor will paint
            dots.append(f'<circle class="next" cx="{n(x)}" cy="{n(y)}" r="18" fill="{SUN}" fill-opacity=".25" stroke="{SUN}" stroke-width="4"/>')
        else:
            dots.append(f'<circle cx="{n(x)}" cy="{n(y)}" r="7" fill="{SUN}" fill-opacity=".6"/>')
    for i in range(12):  # small dots that finish each ray
        a = math.tau * i / 12
        dots.append(f'<circle cx="{n(CX + 294 * math.sin(a))}" cy="{n(CY - 294 * math.cos(a))}" r="4" fill="{SUN}"/>')

    count = f"All {total} dots painted" if len(done) == total else f"{len(done)} of {total} dots painted"
    lines = [(count, 40)]
    if done:
        last = f"Last hello: {done[-1]['by']}"
        lines.append((last, min(34, (W - 20) / (len(last) * .58))))
    text = "".join(f'<text x="{CX}" y="{654 + i * 50}" font-size="{n(size)}">{line}</text>' for i, (line, size) in enumerate(lines))
    alt = f"A sun made of {total} dots that visitors paint one at a time. {count}."
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="{alt}"><title>{alt}</title>'
        '<style>.next{animation:n 1.6s ease-in-out infinite}@keyframes n{0%,100%{fill-opacity:.1}50%{fill-opacity:.9}}'
        f"text{{font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;font-weight:700;text-anchor:middle;fill:{SUN}}}"
        '@media(prefers-reduced-motion:reduce){.next{animation:none}}</style>'
        f'{"".join(dots)}{text}</svg>\n'
    )


# --------------------------------------------------------------- the runner

def main():
    state_file, picture = HERE / "state.json", HERE / "sun.svg"
    state = json.loads(state_file.read_text(encoding="utf-8"))
    if "--redraw" in sys.argv:
        picture.write_text(draw(state), encoding="utf-8", newline="\n")
        return 0
    try:
        state = paint(state, os.environ.get("ISSUE_TITLE", ""), os.environ.get("ISSUE_AUTHOR", ""))
    except Rejected as reason:
        print(reason)
        return 3
    state_file.write_text(json.dumps(state, indent=1) + "\n", encoding="utf-8", newline="\n")
    picture.write_text(draw(state), encoding="utf-8", newline="\n")
    left = len(PIECES) - len(state["pieces"])
    print(f"Done! You painted piece {len(state['pieces'])} of {len(PIECES)} {state['pieces'][-1]['colour']}. "
          + (f"{left} to go." if left else "That was the last one. You finished the sun!")
          + " It can take about five minutes to show up on my profile.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
