"""Offline density counter. Interpolate pairs of labeled RepCount poses for pretraining."""
import csv,collections,random,json
from pathlib import Path
import numpy as np
import torch
from torch import nn
ROOT=Path('D:/AI_Datasets/Tempo07')
DEVICE='cuda' if torch.cuda.is_available() else 'cpu'

class Counter(nn.Module):
    def __init__(self):
        super().__init__()
        layers=[]
        for i,d in enumerate([1,2,4,8,4,2,1]):
            layers.extend([nn.Conv1d(3 if i==0 else 32,32,5,padding=d*2,dilation=d),nn.SiLU()])
        self.body=nn.Sequential(*layers)
        self.head=nn.Conv1d(32,1,1)
        nn.init.constant_(self.head.bias,-2.7)

    def forward(self,x):
        return nn.functional.softplus(self.head(self.body(x))).squeeze(1)

def templates():
    groups=collections.defaultdict(lambda:[[],[]])
    with open(ROOT/'annotation_pose/train.csv') as f:
        for r in csv.reader(f):
            _,action,phase,name,_=r[0].split('/')
            pose=np.asarray(r[2:],dtype=np.float32).reshape(33,3)[[11,12,13,14,15,16,23,24,25,26,27,28],:2]
            pose-=pose.mean(0)
            groups[name][int(phase[-1])-1].append(pose/max(1,pose.std()))
    return [np.stack([np.median(a,0),np.median(b,0)]) for a,b in groups.values() if a and b]

def features(z):
    # Signed motion on the principal axis, its derivative and absolute speed.
    z=z-z.mean(0)
    u,s,_=np.linalg.svd(z,full_matrices=False)
    signal=u[:,0]*s[0]
    signal=np.clip(signal/max(.01,np.percentile(abs(signal),90)),-1.5,1.5)
    diff=np.diff(signal,prepend=signal[0])
    return np.stack([signal,diff,abs(diff)]).astype('float32')

def augment(pair):
    n=random.randint(1,10) if random.random()>.12 else 0
    length=192
    t=np.arange(length)
    dur=np.random.randint(8, min(38,175//max(n,1))+1,n)
    start=random.randint(0,length-sum(dur))
    phase=np.zeros(length)
    density=np.zeros(length)
    for size in dur:
        phase[start:start+size]=(.5-.5*np.cos(2*np.pi*np.arange(size)/size))*random.uniform(.68,1.1)
        density[start:start+size]=1/size
        start+=size
    if random.random()<.5:phase=1-phase
    a,b=pair.reshape(2,-1)
    z=a+(b-a)*phase[:,None]
    z+=np.random.normal(0,random.uniform(.005,.065),z.shape)
    if not n and random.random()<.5:z[:]=a
    x=features(z)
    if random.random()<.5:x[:2]*=-1
    return x,density

if __name__=='__main__':
    random.seed(7);torch.manual_seed(7);np.random.seed(7)
    torch.set_num_threads(2)
    pairs=templates()
    random.shuffle(pairs)
    print(DEVICE,len(pairs),flush=True)
    model=Counter().to(DEVICE)
    opt=torch.optim.AdamW(model.parameters(),lr=.002)
    best=float('inf')
    def make(ps,k):
        rows=[augment(p) for p in ps for _ in range(k)]
        return [torch.tensor(np.stack(v),device=DEVICE,dtype=torch.float32) for v in zip(*rows)]
    vx,vy=make(pairs[:48],4)
    for epoch in range(40):
        if epoch%5==0:x,y=make(pairs[48:],5)
        for idx in torch.randperm(len(x),device=DEVICE).split(64):
            p=model(x[idx]);target=y[idx]
            loss=((p-target)**2).mean()*500+((p.sum(1)-target.sum(1))**2).mean()
            opt.zero_grad();loss.backward();nn.utils.clip_grad_norm_(model.parameters(),3);opt.step()
        with torch.no_grad():
            err=(model(vx).sum(1)-vy.sum(1)).abs()
            if err.mean().item()<best:
                best=err.mean().item()
                torch.save(model.state_dict(),ROOT/'density.pt')
            print(epoch,round(err.mean().item(),3),round((err<.5).float().mean().item(),3),flush=True)
