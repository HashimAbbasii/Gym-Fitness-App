import numpy as np
import unittest
from recognition import recognize


class RecognitionTests(unittest.TestCase):
    def test_invisible_or_short(self):
        for n in [0, 15, 40]:
            self.assertIsNone(recognize(np.zeros((n,33,3)),640,480)["exercise"])

    def test_static(self):
        poses=np.ones((40,33,3))
        poses[:,:,:2]=.3
        poses[:,23:25,1]=.6
        self.assertIsNone(recognize(poses,640,480)["exercise"])
