"""Run recognition against manually reviewed public clips, without training."""
from pathlib import Path
import json
import cv2
import numpy as np
from recognition import recognize

root=Path("D:/AI_Datasets/Recognition")
labels={"a.mov":"squat","b.mov":"squat","c.mp4":None,"d.mp4":"pushup",
        "e.mp4":"pushup","f.mp4":"curl"}

if __name__=="__main__":
    import coach, shutil
    coach.OUT=root/"results"
    coach.OUT.mkdir(exist_ok=True)
    rows=[]
    for name,target in labels.items():
        path=root/name
        v=cv2.VideoCapture(str(path))
        cache=path.with_suffix(".npy")
        if not cache.exists() or cache.stat().st_mtime < path.stat().st_mtime:
            coach.extract(path,cache)
        poses=np.load(cache)
        assert len(poses)==int(v.get(cv2.CAP_PROP_FRAME_COUNT))
        decision=recognize(poses,v.get(3),v.get(4))
        v.release()
        rows.append(dict(clip=name,expected=target,**decision))
        shutil.copy2(cache,coach.OUT/cache.name)
        output=coach.analyze(path,None,True)
        assert output["exercise"]==decision["exercise"]
        rows[-1]["detected_reps"]=output.get("reps")
        print(name,decision["exercise"],output.get("reps"))
    (root/"evaluation.json").write_text(json.dumps(rows,indent=2))
