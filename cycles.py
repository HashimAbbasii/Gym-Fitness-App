"""Track observable cycles separately from missing data and truncated clips."""
class Counter:
    limits = {"squat":(110,155), "situp":(75,115),
              "pushup":(105,150), "curl":(65,145)}

    def __init__(self, exercise):
        self.low, self.high = self.limits[exercise]
        self.phase, self.value = "WAIT", None
        self.last = None
        self.events, self.cycles = [], []
        self.begin = None
        self.gaps = self.partial = self.count = 0

    def finish(self, status, t):
        if self.begin is None:
            return
        self.cycles.append(dict(status=status, start=round(self.begin,3),
                                end=round(t,3), duration=round(t-self.begin,3),
                                minimum=round(self.minimum,3)))
        self.begin = None

    def step(self,t,x):
        if self.last is not None and t-self.last > .45:
            self.finish("tracking_gap", self.last)
            self.gaps += 1
            self.phase,self.value,self.last = "WAIT",None,None
        if x is None:
            return
        self.last = t
        self.value = x if self.value is None else .5*(x+self.value)
        # Require a visible excursion away from extension before recording an attempt.
        if self.phase == "OPEN" and self.begin is None and self.value <= (self.high+self.low)/2:
            self.begin,self.minimum = t,self.value
        if self.begin is not None:
            self.minimum = min(self.minimum,self.value)
        if self.value >= self.high:
            if self.phase == "BENT" and t-self.start >= .15:
                self.count += 1
                self.events.append(round(t,2))
                self.finish("complete",t)
            elif self.begin is not None:
                if self.phase == "OPEN" and t-self.begin >= .3:
                    self.partial += 1
                    self.finish("partial",t)
                else:
                    self.finish("brief",t)
            self.phase = "OPEN"
        elif self.value <= self.low and self.phase == "OPEN":
            self.phase,self.start = "BENT",t

    def summary(self, fallback=False):
        self.finish("clip_end",self.last)
        return dict(estimated=fallback, partial=None if fallback else self.partial,
                    tracking_gaps=self.gaps, cycles=self.cycles)
