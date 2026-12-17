import unittest
from cycles import Counter

class CycleTests(unittest.TestCase):
    def run_sequence(self, values):
        counter=Counter("curl")
        for i,x in enumerate(values):
            counter.step(i/10,x)
        result=counter.summary()
        return counter.count,result["partial"],[c["status"] for c in result["cycles"]]

    def test_partial(self):
        self.assertEqual(self.run_sequence([170]+[90]*6+[175]*4),(0,1,["partial"]))

    def test_gap(self):
        self.assertEqual(self.run_sequence([170]+[40]*5+[None]*8+[170]*5),
                         (0,0,["tracking_gap"]))

    def test_end(self):
        self.assertEqual(self.run_sequence([170]+[40]*6),(0,0,["clip_end"]))

    def test_complete(self):
        self.assertEqual(self.run_sequence([170]+[40]*6+[170]*5),(1,0,["complete"]))

    def test_start_in_middle(self):
        self.assertEqual(self.run_sequence([50]*4+[170]*4),(0,0,[]))

    def test_estimate(self):
        self.assertIsNone(Counter("squat").summary(True)["partial"])
