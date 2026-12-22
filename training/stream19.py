"""Causal image and motion similarity. No duration, reference, or future frames at inference."""
import numpy as np,cv2,json
from collections import deque
from fetch19 import root
cv2.setNumThreads(1)
def frames(path):
    cap=cv2.VideoCapture(str(path))
    fps=cap.get(5)
    assert fps>0
    n=step=0
    try:
        while cap.grab():
            if n>=step*fps/10:
                ok,img=cap.retrieve()
                if not ok:raise ValueError(path)
                yield n,img
                step+=1
            n+=1
    finally:cap.release()

class Motion:
    def __init__(self):
        self.prev=None
        self.history=deque(maxlen=32)
    def step(self,img):
        small=cv2.cvtColor(cv2.resize(img,(64,48),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype('f')/255
        small=cv2.GaussianBlur(small,(3,3),0)
        x=small.ravel()
        if self.prev is None:self.prev=x
        dx=x-self.prev
        self.prev=x
        # Compare only against past samples. Fixed padding for unobserved lags.
        dif=np.zeros((32,3),'f')
        norm=np.linalg.norm(dx)
        if self.history:
            y,m,s=zip(*reversed(self.history))
            dif[:len(y),0]=np.mean(np.abs(x-np.array(y)),axis=1)
            dif[:len(y),1]=np.sum(dx*np.array(m),axis=1)/(norm*np.array(s)+1e-5)
            dif[:len(y),2]=1
        self.history.append((x,dx,norm))
        dif[:,0]/=max(.002,dif[:,0].max())
        return np.r_[dif.ravel(),np.float32(np.log1p(norm))].astype('f')

def cache(row):
    path=root/row['name']
    out=path.with_suffix('.npz')
    if out.exists() or not path.exists():return
    motion=Motion()
    idx,x=zip(*[(n,motion.step(img)) for n,img in frames(path)])
    marks=np.array(row['marks']).reshape(-1,2)
    if not np.all(marks[:,1]>marks[:,0]):raise ValueError(path)
    # Distribute one unit of mass over each labelled interval.
    a=np.array(idx)[:,None]
    b=np.r_[idx[1:],idx[-1]+(idx[-1]-idx[-2])][:,None]
    y=(np.maximum(0,np.minimum(b,marks[:,1])-np.maximum(a,marks[:,0]))/(marks[:,1]-marks[:,0])).sum(1)
    if abs(y.sum()-row['count'])>.2:raise ValueError((path,y.sum()))
    np.savez(out,x=x,y=y.astype('f'))
    print(path.name,flush=True)
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(3) as pool:list(pool.map(cache,json.loads((root/'manifest.json').read_text())))
