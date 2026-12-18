"""Cache low-resolution appearance trajectories for offline video evaluation."""
import cv2,json
import numpy as np
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from density import features,ROOT
from real import DATA,BENCH
cv2.setNumThreads(1)
def pixels(path):
    cap=cv2.VideoCapture(str(path))
    fps=cap.get(cv2.CAP_PROP_FPS)
    if not fps:raise ValueError(path)
    frames=[]
    idx=0
    while cap.grab():
        if idx>=len(frames)*fps/8:
            ok,im=cap.retrieve()
            if not ok:break
            frames.append(cv2.cvtColor(cv2.resize(im,(48,32),interpolation=cv2.INTER_LINEAR),cv2.COLOR_BGR2GRAY))
        idx+=1
    cap.release()
    if len(frames)<6:raise ValueError('Video too short')
    a=np.array(frames,dtype=np.float32)/255
    from scipy.ndimage import gaussian_filter
    a=gaussian_filter(a,(.6,1,1))
    return np.stack([features(v.reshape(len(v),-1)) for v in (a,a[:,:,10:38])])

def cache(r):
    out=ROOT/(r['key']+'.npy')
    if out.exists():return
    path=DATA/(r['key']+'.'+r.get('ext','mp4'))
    if not path.exists():return
    np.save(out,pixels(path))
    print(r['key'],flush=True)
if __name__=='__main__':
    rows=[r for r in json.loads((DATA/'comparison05.json').read_text()) if r['label'] is not None]
    for f in [BENCH/'gym.json',BENCH/'fresh.json',Path(__file__).with_name('blind.json')]:
        rows.extend(json.loads(f.read_text()))
    with ThreadPoolExecutor(2) as pool:list(pool.map(cache,rows))
