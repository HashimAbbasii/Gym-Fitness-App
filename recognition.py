"""Single-exercise side-view classifier. Input is pose data only."""
import numpy as np


def recognize(poses, width, height):
    def unknown(reason):
        return {"exercise": None, "reason": reason}

    if len(poses)<20:
        return unknown("clip too short")
    xy=poses[:,:,:2]
    valid=(poses[:,:,2]>.55)&(xy>=0).all(2)&(xy<=1).all(2)
    xy=xy*[width,height]

    def vectors(ids):
        sides=[np.array(ids)+s for s in (0,1)]
        selected=max(sides,key=lambda idx:valid[:,idx].all(1).sum())
        mask=valid[:,selected].all(1)
        if mask.mean()<.55:
            return None
        return xy[mask][:,selected]

    def spread(a):
        return float(np.percentile(a,90)-np.percentile(a,10))

    def excursion(ids):
        pts=vectors(ids)
        if pts is None:
            return None
        u,v=pts[:,0]-pts[:,1],pts[:,2]-pts[:,1]
        norm=np.linalg.norm(u,axis=1)*np.linalg.norm(v,axis=1)
        return spread(np.degrees(np.arccos(np.clip((u*v).sum(1)/np.maximum(norm,1e-6),-1,1))))

    torso=vectors([11,23])
    if torso is None:
        return unknown("show shoulders and hips")
    delta=torso[:,1]-torso[:,0]
    length=np.median(np.linalg.norm(delta,axis=1))
    if length<.08*min(width,height):
        return unknown("move closer")
    tilt=np.degrees(np.arctan2(abs(delta[:,0]),delta[:,1]))
    elbow=excursion([11,13,15])
    knee=excursion([23,25,27])
    hip=excursion([11,23,25])
    travel=spread(torso[:,0,1])/length
    candidates=[]
    if np.median(tilt)>55 and elbow is not None and elbow>38 and travel>.15:
        candidates.append("pushup")
    if np.median(tilt)<40 and elbow is not None and elbow>38 and travel<.32:
        candidates.append("curl")
    if np.median(tilt)<50 and knee is not None and knee>38 and travel>.35:
        candidates.append("squat")
    if spread(tilt)>32 and hip is not None and hip>35 and np.median(tilt)>40:
        candidates.append("situp")
    result={"exercise":candidates[0] if len(candidates)==1 else None,
            "reason":"single match" if len(candidates)==1 else "ambiguous motion or missing joints"}
    for key,value in dict(tilt=np.median(tilt),tilt_span=spread(tilt),elbow=elbow,
                          knee=knee,hip=hip,travel=travel).items():
        result[key]=None if value is None else round(float(value),2)
    return result
