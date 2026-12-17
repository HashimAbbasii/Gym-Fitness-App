import csv, cv2, json, numpy as np
from pathlib import Path
import coach
root=Path("D:/AI_Datasets/ExercisePilot")
coach.OUT=root/"results"
results=[]
for path in [root/name for name in ("curl_A.mp4","curl_B.mp4","pushup_A.mp4")]:
    kind=path.stem.split("_")[0]
    v=cv2.VideoCapture(str(path))
    print(path.name,v.get(7),v.get(5),flush=True)
    frames=[]
    for n in range(int(v.get(7))):
        ok,img=v.read()
        if not ok: break
        if n%max(1,round(v.get(5)/4))==0:
            frames.append(cv2.resize(img,(112,84)))
    v.release()
    frames=frames[:240]
    while len(frames)%10: frames.append(np.zeros_like(frames[0]))
    cv2.imwrite(str(path.with_suffix(".jpg")),np.vstack([np.hstack(frames[i:i+10]) for i in range(0,len(frames),10)]))
    results.append(coach.analyze(path,kind,True))
    (coach.OUT/"counts.json").write_text(json.dumps(results,indent=2))

