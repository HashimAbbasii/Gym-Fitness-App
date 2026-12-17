from pathlib import Path

VOICE=Path("D:/Development/GymAI/voice")


class Voice:
    def __init__(self):
        self.last=-10
        self.state=None
        self.since=0
        self.milestone=0

    def choose(self,t,exercise,state,count):
        if state!=self.state:
            self.state,self.since=state,t
        if t-self.last<5:
            return None
        if state=="unknown" and t-self.since>=1:
            key="lost"
        elif state=="review" and t-self.since>=.35:
            key=exercise
        elif state=="aligned" and count//5>self.milestone:
            self.milestone=count//5
            key="five"
        else:
            return None
        self.last=t
        return key

    def play(self,key):
        import winsound
        winsound.PlaySound(str(VOICE/(key+".wav")),
                           winsound.SND_FILENAME|winsound.SND_ASYNC|winsound.SND_NODEFAULT)
