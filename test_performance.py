import unittest
from performance import measure


class SpeedTests(unittest.TestCase):
    def test_speed(self):
        rows=[dict(seconds=i/10,signal=str(x)) for i,x in enumerate([150,130,110,90,80,90,110,130,150])]
        self.assertEqual(measure(rows)["speed_deg_s"],125)
        rows[2]["signal"]=""
        self.assertIsNone(measure(rows))

    def test_no_turn(self):
        self.assertIsNone(measure([dict(seconds=i/10,signal="120") for i in range(8)]))
