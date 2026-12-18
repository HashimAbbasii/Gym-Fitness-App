"""Offline rep counter for one trimmed set. No filename or duration labels are inputs."""
from pathlib import Path
import argparse,json
import numpy as np
import torch
from density import Counter,ROOT,DEVICE
from real import DATA,extract
from video import pixels

def load():
    net=Counter().to(DEVICE)
    net.load_state_dict(torch.load(ROOT/'counter.pt',map_location=DEVICE,weights_only=True))
    return net.eval()

@torch.inference_mode()
def estimates(net,views):
    a=torch.as_tensor(views,device=DEVICE,dtype=torch.float32)
    mirror=a*torch.tensor([-1.,-1.,1.],device=DEVICE)[None,:,None]
    return ((net(a)+net(mirror)).sum(1)/2).cpu().numpy()

def count(net,video,pose=None):
    image=estimates(net,pixels(video))
    predictions=list(image)
    if pose is not None:
        predictions.extend(estimates(net,extract(pose)))
    return combine(predictions)

def combine(predictions):
    values=np.array(predictions)
    if not np.isfinite(values).all():raise ValueError('Invalid features')
    raw=values.mean() if len(values)==2 else np.quantile(values,.75)
    return {'count':int(round(raw)),'estimate':round(float(raw),3),
            'review':bool(np.ptp(values)>1.5),'views':np.round(values,2).tolist()}

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('video',type=Path)
    p.add_argument('--pose',type=Path,help='Optional MediaPipe .multi.json track')
    args=p.parse_args()
    print(json.dumps(count(load(),args.video,args.pose)))
