import unittest
import trainer


class DashboardTests(unittest.TestCase):
    def test_files(self):
        page=(trainer.UI/'index.html').read_text(encoding='utf8')
        for name in ['style.css','app.js']:
            self.assertIn(name,page)
            self.assertTrue((trainer.UI/name).is_file())
        for key in trainer.SAMPLES:
            self.assertIn(key,page)

    @unittest.skipUnless(trainer.DATA.exists(),'Local pilot sessions required')
    def test_samples(self):
        for key,folder in trainer.SAMPLES.items():
            with self.subTest(clip=key):
                result=trainer.session(trainer.DATA/folder/'results'/key)
                self.assertEqual(len(result['frames']),len(result['points']))
                self.assertEqual(int(result['frames'][-1]['reps']),result['quality']['reps'])
                self.assertEqual(result['quality']['exercise'],result['performance']['exercise'])

