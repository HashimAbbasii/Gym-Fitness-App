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


from performance import trend


class TrendTests(unittest.TestCase):
    def setUp(self):
        self.q=dict(estimated=False,angle_coverage=1,tracking_gaps=0,partial=0)
        self.rows=[dict(review=False,metrics=dict(speed_deg_s=s,span_deg=70))
                   for s in [100,101,99,80,75]]

    def test_sustained(self):
        self.assertEqual(trend(self.q,self.rows)["status"],"possible_fatigue")
        self.rows[-1]["metrics"]["speed_deg_s"]=99
        self.assertEqual(trend(self.q,self.rows)["status"],"no_sustained_slowdown")

    def test_abstain(self):
        self.assertEqual(trend(self.q,self.rows,True)["status"],"unknown")
        self.assertEqual(trend(self.q,self.rows[:4])["status"],"unknown")
        self.rows[-1]["metrics"]["span_deg"]=30
        self.assertEqual(trend(self.q,self.rows)["reason"],"range_changed")
        self.q["estimated"]=True
        self.assertEqual(trend(self.q,self.rows)["reason"],"tracking")
