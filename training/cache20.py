"""Cache 10 Hz video-model evidence alongside timestamps, independently of reference counts."""
from run19 import *
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
cv2.setNumThreads(1)
net=load()
out=root/'fusion'
out.mkdir(exist_ok=True)
def cache(path):
    dst=out/(path.stem+'.json')
    if dst.exists():return
    cap=cv2.VideoCapture(str(path))
    fps=cap.get(5)
    cap.release()
    assert fps>0,path
    if path.with_suffix('.npz').exists():
        x=np.load(path.with_suffix('.npz'))['x']
        times=np.ceil(np.arange(len(x))*fps/10)*1000/fps
    else:
        motion=Motion()
        times,x=zip(*[(n*1000/fps,motion.step(img)) for n,img in frames(path)])
        x=np.stack(x)
    with torch.inference_mode():
        y=net(torch.tensor(x.T.copy())[None])[0,0].numpy()*.25
    y[x[:,-1]<=.2]=0
    dst.write_text(json.dumps(list(zip(times,y.astype(float)))))
    print(path.name,flush=True)
paths=[root/r['name'] for r in json.loads((root/'manifest.json').read_text())]
if (root/'extra20.json').exists():paths.extend(root/r['name'] for r in json.loads((root/'extra20.json').read_text()))
paths.extend(root.parent/'Beta52'/(r['key']+'.'+r.get('ext','mp4')) for r in json.loads((root.parent/'MMFit/gym18.json').read_text()))
with ThreadPoolExecutor(3) as pool:list(pool.map(cache,paths))
