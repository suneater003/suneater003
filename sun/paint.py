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
    "red": "#ff2747",
    "orange": "#ff7417",
    "yellow": "#ffc21a",
    "pink": "#ff2f8f",
    "teal": "#14d9d0",
    "violet": "#7a4bff",
}
MAX_PER_PERSON = 3
TITLE = re.compile(r"Paint the sun: (red|orange|yellow|pink|teal|violet)", re.IGNORECASE)
USERNAME = re.compile(r"[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})")

W, H, CX, CY = 1280, 640, 640, 320
INK = "#0b0b14"


class Rejected(Exception):
    """The request can't be painted. The message is shown to the visitor."""


# ---------------------------------------------------------------- the rules

def paint(state, title, username):
    """Return a new state with one more piece painted, or raise Rejected."""
    match = TITLE.fullmatch(title.strip())
    if not match:
        raise Rejected("I couldn't read that colour. Please use one of the paint cans on my profile.")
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


def at(radius, degrees):
    a = math.radians(degrees - 90)
    return CX + radius * math.cos(a), CY + radius * math.sin(a)


def xy(point):
    return f"{n(point[0])} {n(point[1])}"


def petal(r1, r2, angle, spread):
    """A petal pointing away from the centre."""
    mid = (r1 + r2) / 2
    return (f"M{xy(at(r1, angle))}C{xy(at(r1 + (mid - r1) * .5, angle - spread))} {xy(at(mid, angle - spread))} {xy(at(r2, angle))}"
            f"C{xy(at(mid, angle + spread))} {xy(at(r1 + (mid - r1) * .5, angle + spread))} {xy(at(r1, angle))}Z")


def flame(r1, r2, angle, half, lean):
    """A curved ray."""
    a, b, tip = at(r1, angle - half), at(r1, angle + half), at(r2, angle + lean)
    m = (r1 + r2) / 2
    return (f"M{xy(a)}C{xy(at(m, angle - half - lean * .7))} {xy(at(m, angle - half * .2 + lean * .6))} {xy(tip)}"
            f"C{xy(at(m, angle + half * .9 + lean * .5))} {xy(at(m, angle + half * 1.1 - lean * .5))} {xy(b)}Z")


def wedge(r1, a1, a2):
    """A slice of sky, from the rays out past the edge of the picture."""
    far = 900
    return f"M{xy(at(r1, a1))}L{xy(at(far, a1))}L{xy(at(far, a2))}L{xy(at(r1, a2))}A{r1} {r1} 0 0 0 {xy(at(r1, a1))}Z"


def lay_out():
    """Every paintable piece, in the order it gets painted: from the middle outwards."""
    pieces = []
    for i in range(12):
        pieces.append(("inner", petal(80, 156, i * 30, 17), petal(98, 142, i * 30, 8)))
    for i in range(12):
        pieces.append(("outer", petal(106, 208, i * 30 + 15, 16), petal(146, 194, i * 30 + 15, 7)))
    for i in range(24):
        long = i % 2 == 0
        pieces.append(("ray", flame(170, 308 if long else 262, i * 15, 7.4, 6), ""))
    for i in range(16):
        pieces.append(("sky", wedge(150, i * 22.5, (i + 1) * 22.5), ""))
    return pieces


PIECES = lay_out()
DRAW_ORDER = ("sky", "ray", "outer", "inner")


def mix(a, b, t):
    pair = [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in (a, b)]
    return "#" + "".join(f"{round(x + (y - x) * t):02x}" for x, y in zip(*pair))


def draw(state):
    done = state["pieces"]
    total = len(PIECES)
    out = []
    for kind in DRAW_ORDER:
        if kind == "ray":  # stars and glow sit on the sky, behind the sun
            out.append("".join(f'<circle class="star" style="animation-delay:{n(-i * .7)}s" cx="{i * 397 % 1240 + 20}" cy="{i * 211 % 600 + 20}" r="{n(2 + i % 3)}" fill="#fff"/>' for i in range(34)))
            out.append(f'<circle cx="{CX}" cy="{CY}" r="{n(420 + 240 * len(done) / total)}" fill="url(#glow)"/>')
        if kind == "outer":
            out.append(f'<circle cx="{CX}" cy="{CY}" r="188" fill="#12093f" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>')
        for i, (k, shape, detail) in enumerate(PIECES):
            if k != kind:
                continue
            if i < len(done):
                base = COLOURS[done[i]["colour"]]
                fill = mix(base, INK, .30 if i % 2 else .16) if k == "sky" else mix(base, "#ffffff", .18 if i % 2 else 0)
                edge, inner = ("#ffffff", .5) if k != "sky" else (INK, .4)
                out.append(f'<path d="{shape}" fill="{fill}" stroke="{edge}" stroke-width="{3 if k != "sky" else 4}"/>')
                if detail:
                    out.append(f'<path d="{detail}" fill="#fff" fill-opacity="{inner}"/>')
            else:
                fill = {"sky": "#1a1050" if i % 2 else "#22146a", "ray": "#2c1a8c", "outer": "#3a23b0", "inner": "#4a2fd0"}[k]
                line = {"sky": "#4a37b8", "ray": "#ff7ac8", "outer": "#ffc21a", "inner": "#54e6ff"}[k]
                out.append(f'<path d="{shape}" fill="{fill}" stroke="{line}" stroke-width="{2 if k == "sky" else 3.5}"/>')
                if detail:
                    out.append(f'<path d="{detail}" fill="none" stroke="{line}" stroke-opacity=".55" stroke-width="2"/>')
    if len(done) < total:  # the piece the next visitor will paint
        out.append(f'<path class="next" d="{PIECES[len(done)][1]}" fill="#fff" stroke="#fff" stroke-width="5"/>')

    core = "".join(f'<path d="{petal(34, 96, i * 45, 17)}" fill="{"#ffc21a" if i % 2 else "#ff7417"}" stroke="#fff" stroke-width="3"/>' for i in range(8))
    core = f'<circle cx="{CX}" cy="{CY}" r="92" fill="#ff2747" stroke="#fff" stroke-width="4"/>{core}<circle cx="{CX}" cy="{CY}" r="38" fill="#ffe14a" stroke="#fff" stroke-width="4"/>'

    def label(x, y, lines, anchor):
        width = max(len(t) * s * .56 for t, s in lines) + 40
        height = sum(s * 1.35 for _, s in lines) + 22
        left = x if anchor == "start" else x - width
        rows, ty = "", y + 8
        for t, s in lines:
            ty += s * 1.22
            rows += f'<text x="{n(left + 20)}" y="{n(ty)}" font-size="{s}">{t}</text>'
        return f'<path d="M{n(left)} {y}h{n(width)}l-5 {n(height * .3)}l6 {n(height * .35)}l-4 {n(height * .35)}h-{n(width - 5)}l5 -{n(height * .4)}l-6 -{n(height * .3)}Z" fill="#fff"/>{rows}'

    count = f"All {total} pieces painted" if len(done) == total else f"{len(done)} of {total} pieces painted"
    labels = label(30, 536, [(count, 38)], "start")
    if done:
        labels += label(1250, 536, [(f"Last hello: {done[-1]['by']}", 38)], "end")
    alt = f"A sun made of {total} pieces that visitors paint one at a time. {count}."
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="{alt}"><title>{alt}</title>'
        '<defs><clipPath id="card"><rect width="1280" height="640" rx="26"/></clipPath>'
        '<radialGradient id="glow"><stop stop-color="#ffc21a" stop-opacity=".9"/><stop offset=".5" stop-color="#ff2f8f" stop-opacity=".42"/><stop offset="1" stop-color="#ff2f8f" stop-opacity="0"/></radialGradient></defs>'
        '<style>.next{animation:n 1.6s ease-in-out infinite}@keyframes n{0%,100%{fill-opacity:.12}50%{fill-opacity:.85}}'
        '.star{animation:s 4s ease-in-out infinite}@keyframes s{50%{opacity:.15}}'
        '.core{transform-origin:640px 320px;animation:t 40s linear infinite}@keyframes t{to{transform:rotate(360deg)}}'
        "text{font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-weight:700;fill:#0b0b14}"
        '@media(prefers-reduced-motion:reduce){*{animation:none!important}.next{fill-opacity:.5}}</style>'
        f'<g clip-path="url(#card)"><rect width="{W}" height="{H}" fill="{INK}"/>'
        f'{"".join(out)}<g class="core">{core}</g>{labels}</g></svg>\n'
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
