import unittest, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from collect import parse


class Test(unittest.TestCase):
    def test_archive(self):
        r = list(
            parse(
                "<main><table><tr><td>A / B</td><td>12</td><td>ARC</td><td>2017-08</td></tr></table></main>",
                True,
            )
        )[0]
        self.assertEqual((r["start"], r["end"]), ("", "2017-08"))
