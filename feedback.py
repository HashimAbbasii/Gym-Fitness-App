"""Single-frame 2D cues for a fixed side view. Thresholds are experimental."""
import numpy as np
import cv2

class Cue:
    def __init__(self,kind):
        self.kind=kind
        self.since=None
        self.previous=None

    def update(self,t,xy,valid,side,angle):
        if self.kind not in ("pushup","curl"):
            return None
        curl=self.kind=="curl"
        ids=np.array((13,11,23) if curl else (11,23,27))+side
        value=angle(*xy[ids]) if valid[ids].all() else None
        if value is None:
            self.since=self.previous=None
            return ("unknown",None,None,"Keep shoulder, hip and "+("elbow" if curl else "ankle")+" visible")
        error=value if curl else 180-value
        if self.previous is None or t-self.previous>.25 or error<30:
            self.since=t
        self.previous=t
        if error>=30 and t-self.since>=.3:
            status="review"
            msg="Check upper arm swing" if curl else "Check shoulder-hip-ankle alignment"
        elif error<20:
            status="aligned"
            msg="Upper arm near torso" if curl else "Body line aligned"
        else:
            status,msg="uncertain","Hold side view for a clearer check"
        return status,int(ids[0 if curl else 1]),value,msg

def draw(frame,cue,coords):
    status,joint,value,msg=cue
    color={"aligned":(100,235,110),"review":(70,70,255)}.get(status,(80,205,255))
    if joint is not None:
        cv2.circle(frame,coords[joint],13,color,4,cv2.LINE_AA)
    text=status.upper()+"   /   "+msg
    if value is not None:
        text+="   %d deg"%round(value)
    cv2.putText(frame,text,(24,len(frame)-18),cv2.FONT_HERSHEY_SIMPLEX,.57,color,2,cv2.LINE_AA)
