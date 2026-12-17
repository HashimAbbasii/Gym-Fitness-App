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
    rows=[]
    for name,target in labels.items():
        path=root/name
        v=cv2.VideoCapture(str(path))
        poses=np.load(path.with_suffix(".npy"))
        assert len(poses)==int(v.get(cv2.CAP_PROP_FRAME_COUNT))
        decision=recognize(poses,v.get(3),v.get(4))
        v.release()
        rows.append(dict(clip=name,expected=target,**decision))
        print(rows[-1])
    (root/"evaluation.json").write_text(json.dumps(rows,indent=2))
