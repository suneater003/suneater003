"""Run with: python -m unittest discover sun"""
import json
import sys
import unittest
import xml.dom.minidom
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import paint as p

EMPTY = {"finished_suns": 0, "pieces": []}


def painted(count, by="visitor-{}"):
    return {"finished_suns": 0, "pieces": [{"colour": "red", "by": by.format(i)} for i in range(count)]}


class Painting(unittest.TestCase):
    def test_every_can_works(self):
        for colour in p.COLOURS:
            self.assertEqual(p.paint(EMPTY, f"Paint the sun: {colour}", "octocat")["pieces"], [{"colour": colour, "by": "octocat"}])

    def test_capitals_and_spaces_are_fine(self):
        self.assertEqual(p.paint(EMPTY, "  paint the sun: TEAL ", "octocat")["pieces"][0]["colour"], "teal")

    def test_the_old_state_is_left_alone(self):
        p.paint(EMPTY, "Paint the sun: red", "octocat")
        self.assertEqual(EMPTY["pieces"], [])

    def test_three_pieces_each(self):
        state = EMPTY
        for _ in range(p.MAX_PER_PERSON):
            state = p.paint(state, "Paint the sun: red", "Octocat")
        with self.assertRaises(p.Rejected):
            p.paint(state, "Paint the sun: red", "octocat")
        self.assertEqual(len(p.paint(state, "Paint the sun: red", "someone-else")["pieces"]), 4)

    def test_a_full_sun_starts_again(self):
        state = p.paint(painted(len(p.PIECES)), "Paint the sun: pink", "octocat")
        self.assertEqual((state["finished_suns"], len(state["pieces"])), (1, 1))


class BreakingIn(unittest.TestCase):
    def test_bad_titles_are_refused(self):
        for title in ("", "Paint the sun:", "Paint the sun: black", "Paint the sun: red; rm -rf /", "Paint the sun: $(whoami)",
                      "Paint the sun: red\nPaint the sun: teal", "Paint the sun: <script>", "x" * 100000):
            with self.subTest(title=title[:40]), self.assertRaises(p.Rejected):
                p.paint(EMPTY, title, "octocat")

    def test_bad_usernames_are_refused(self):
        for name in ("", "-a", "a b", "<svg onload=x>", "a" * 40, 'x"/>', "../../etc", "name\n"):
            with self.subTest(name=name), self.assertRaises(p.Rejected):
                p.paint(EMPTY, "Paint the sun: red", name)


class Drawing(unittest.TestCase):
    def test_the_picture_is_valid_at_every_stage(self):
        for count in range(len(p.PIECES) + 1):
            xml.dom.minidom.parseString(p.draw(painted(count)))

    def test_every_piece_changes_the_picture(self):
        pictures = {p.draw(painted(count, by="same")) for count in range(len(p.PIECES) + 1)}
        self.assertEqual(len(pictures), len(p.PIECES) + 1)

    def test_saved_picture_matches_saved_state(self):
        here = Path(__file__).parent
        self.assertEqual((here / "sun.svg").read_text(encoding="utf-8"), p.draw(json.loads((here / "state.json").read_text(encoding="utf-8"))))


if __name__ == "__main__":
    unittest.main()
