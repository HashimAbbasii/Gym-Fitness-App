import unittest
import numpy as np
import torch
from count import load,estimates,combine,ROOT
from density import features

class CounterTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.model=load()
    def test_constant(self):
        quiet=features(np.zeros((80,6)))[None]
        self.assertLess(float(estimates(self.model,quiet)[0]),.5)
    def test_reversal(self):
        signal=np.cos(np.arange(128)*2*np.pi/20)
        sample=features(signal[:,None])[None]
        first=estimates(self.model,sample)
        flipped=estimates(self.model,sample*np.array([[[-1],[-1],[1]]]))
        self.assertTrue(np.allclose(first,flipped,atol=1e-4))
    def test_review(self):
        self.assertTrue(combine([1,1,4])['review'])
        with self.assertRaises(ValueError):combine([np.nan])
    def test_split(self):
        import json
        from pathlib import Path
        split=json.loads((ROOT/'split.json').read_text())
        clips=json.loads(Path(__file__).with_name('blind.json').read_text())
        self.assertFalse(set(split['train'])&set(split['val']))
        self.assertTrue(set(split['train']+split['val']).isdisjoint(r['key'] for r in clips))
if __name__=='__main__':unittest.main()
