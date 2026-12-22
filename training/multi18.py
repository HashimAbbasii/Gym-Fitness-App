"""Set-level temporal frequency classifier. Each source set belongs to exactly one split."""
import csv,json,sys
from pathlib import Path
import numpy as np
import torch
from torch import nn
root=Path('D:/AI_Datasets/MMFit')
angles=[-75,-45,-20,0,20,45,75,90]
def iterate(i,dim=3):
    name=f'w{i:02d}'
    a=np.load(root/f'{name}_pose_{dim}d.npy',mmap_mode='r')
    t=a[0,:,0]
    for j,(start,end,count,move) in enumerate(csv.reader((root/f'{name}_labels.csv').open())):
        start,end,count=map(int,[start,end,count])
        ix=(t>=start)&(t<=end)
        x=a[:,ix,1:].transpose(1,2,0)
        yield f'{name}-{j}',move,count,t[ix],x,start,end

def resize(t,x,start,end):
    x=x.reshape(len(t),-1)
    out=np.linspace(start,end,256,endpoint=False)
    return np.array([np.interp(out,t,v) for v in x.T]).T.reshape(256,-1,2)

def project(x,angle):
    a=np.deg2rad(angle)
    return np.stack([x[:,:,0]*np.cos(a)+x[:,:,1]*np.sin(a),-x[:,:,2]],-1)

def spectrum(x):
    # Aggregate joint energy in quarter-cycle bins, with and without common motion.
    channels=[]
    for d in [x,x-x.mean(1,keepdims=True)]:
        d=d.reshape(256,-1)
        d=np.nan_to_num(d-np.nanmedian(d,axis=0))
        d=np.clip(d,-3*np.std(d,0),3*np.std(d,0))
        d-=d.mean(0)
        for window in [np.ones(256),np.hanning(256)]:
            p=np.abs(np.fft.rfft(d*window[:,None],1024,axis=0))**2
            p=p.sum(1)
            p/=max(1e-9,p[3:].max())
            b=np.arange(1,25)*4
            for k in [1,2,.5]:
                ix=(b*k).astype(int)
                for delta in [-1,0,1]:
                    channels.append(np.sqrt(p[ix+delta]))
    return np.array(channels,dtype=np.float32)

def generate(ids,views):
    data=[]
    for i in ids:
        for key,move,count,t,x,start,end in iterate(i):
            if len(t)<2:raise ValueError(key)
            for angle in views:
                y=resize(t,project(x,angle),start,end)
                data.append((key,move,count,angle,spectrum(y)))
    return data

def network():
    return nn.Sequential(nn.Conv1d(36,32,1),nn.SiLU(),nn.Dropout(.15),
        nn.Conv1d(32,16,1),nn.SiLU(),nn.Conv1d(16,1,1),nn.Flatten(1))

def tensors(rows,device):
    return torch.tensor(np.stack([r[-1] for r in rows]),device=device),torch.tensor([r[2]-1 for r in rows],device=device)

def score(model,rows,device):
    model.eval()
    x,y=tensors(rows,device)
    with torch.no_grad():p=model(x).argmax(1)
    return float((p==y).float().mean()),float((p-y).abs().float().mean())

def train():
    torch.manual_seed(18)
    dev='cuda' if torch.cuda.is_available() else 'cpu'
    train=generate(range(14),angles)
    valid=generate(range(14,17),[-60,0,60])
    print(dev,len(train),len(valid),flush=True)
    model=network().to(dev)
    opt=torch.optim.AdamW(model.parameters(),lr=.004)
    x,y=tensors(train,dev)
    best=(-1,-100)
    for epoch in range(60):
        model.train()
        for ix in torch.randperm(len(x),device=dev).split(128):
            loss=nn.functional.cross_entropy(model(x[ix]),y[ix])
            opt.zero_grad()
            loss.backward()
            opt.step()
        exact,mae=score(model,valid,dev)
        if (exact,-mae)>best:
            best=(exact,-mae)
            torch.save(model.state_dict(),root/'phase18.pt')
            print(epoch,exact,mae,flush=True)

if __name__=='__main__':train()
