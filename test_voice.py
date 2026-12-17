from voice import Voice,VOICE
import unittest,wave


class VoiceTests(unittest.TestCase):
    def test_cooldown(self):
        v=Voice()
        self.assertIsNone(v.choose(0,"curl","unknown",0))
        self.assertEqual(v.choose(1,"curl","unknown",0),"lost")
        self.assertIsNone(v.choose(2,"curl","aligned",5))
        self.assertEqual(v.choose(6,"curl","aligned",5),"five")
        self.assertIsNone(v.choose(12,"curl","aligned",5))
        self.assertIsNone(v.choose(13,"curl","review",5))
        self.assertEqual(v.choose(14,"curl","review",5),"curl")

    @unittest.skipUnless(VOICE.exists(),"Run build_voice.ps1 first")
    def test_audio(self):
        for cue in ("pushup","curl","five","lost"):
            with wave.open(str(VOICE/(cue+".wav"))) as f:
                self.assertGreater(f.getnframes(),f.getframerate()*.3)
                self.assertTrue(any(f.readframes(f.getnframes())))
