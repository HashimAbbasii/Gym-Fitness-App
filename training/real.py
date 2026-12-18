"""Fine-tune from complete real pose tracks. The blind manifest is never opened here."""
import json,random
from pathlib import Path
import numpy as np
import torch
from density import Counter,ROOT,DEVICE,features
from scipy.ndimage import gaussian_filter1d
DATA=ROOT.parent/'Beta52'
BENCH=Path(__file__).resolve().parents[1]/'mobile'/'benchmark'

def extract(path,stabilize=False):
    clip=path if isinstance(path,dict) else json.loads(path.read_text())
    last=None
    samples=[]
    for t,p in clip['frames']:
        if p and np.ndim(p)==2:p=[p]
        def score(p):
            x,y,_=p[11]
            scale=max(np.linalg.norm(np.subtract(p[i][:2],p[i+12][:2])) for i in (11,12))
            return scale/(1+abs(x-.5)+(0 if last is None else 2*abs(x-last)))
        if p:
            chosen=max(p,key=score)
            last=chosen[11][0]
            samples.append(chosen)
        else:samples.append(np.zeros((33,3)))
    x=np.array(samples,dtype=float)
    x[:,:,0]*=clip['w']/clip['h']
    t=np.array([a for a,b in clip['frames']])
    ts=np.arange(0,t[-1]+1,125)
    def interp(z,mask):
        if mask.sum()<3:return np.zeros(len(ts))
        return np.interp(ts,t[mask],z[mask])
    def feat(z):
        z=np.stack(z,1)
        z=gaussian_filter1d(z,.8,axis=0)
        if stabilize:
            z-=gaussian_filter1d(z,6,axis=0)
        return features(z)
    def signal(a,b):
        delta=x[:,a,:2]-x[:,b,:2]
        return np.linalg.norm(delta,axis=1),np.minimum(x[:,a,2],x[:,b,2])>.45
    coords=[];distances=[];angles=[]
    for side in (0,1):
        for a,b in [(15,11),(13,11),(25,23),(27,23),(11,23)]:
            dist,v=signal(a+side,b+side)
            distances.append(interp(dist,v))
            for j in (0,1):
                coords.append(interp(x[:,a+side,j]-x[:,b+side,j],v))
        for a,b,c in [(11,13,15),(23,11,13),(11,23,25),(23,25,27)]:
            u,ok=signal(a+side,b+side)
            v,good=signal(c+side,b+side)
            w,_=signal(a+side,c+side)
            angles.append(interp(np.clip((u*u+v*v-w*w)/(2*u*v+1e-7),-1,1),ok&good))
    center=[interp(x[:,i,1],x[:,i,2]>.45) for i in [11,12,23,24]]
    return np.stack([feat(z) for z in [coords,distances,angles,coords+center,coords[:4]+coords[10:14]]])

def predict(model,x):
    x=torch.as_tensor(x,dtype=torch.float32,device=DEVICE)
    signs=torch.tensor([-1.,-1.,1.],device=DEVICE)[None,:,None]
    return model(torch.cat([x,x*signs])).sum(1).mean()

def data():
    rows=json.loads((DATA/'comparison05.json').read_text())
    groups=[]
    for r in rows:
        if r['label'] is not None:
            label={'hamstring_male':4,'hamstring_female':3,'knees_pt2':3}.get(r['key'],r['label'])
            groups.append((r['key'],label,extract(DATA/(r['key']+'.json'))))
    for f in ['gym.json','fresh.json']:
        for r in json.loads((BENCH/f).read_text()):
            if r['label'] is not None:groups.append((r['key'],r['label'],extract(DATA/(r['key']+'.multi.json'))))
    return groups

if __name__=='__main__':
    torch.manual_seed(51);random.seed(51);torch.set_num_threads(2)
    model=Counter().to(DEVICE)
    model.load_state_dict(torch.load(ROOT/'density.pt',map_location=DEVICE,weights_only=True))
    groups=data()
    random.shuffle(groups)
    train,val=groups[15:],groups[:15]
    print('train',len(train),'validation',len(val),flush=True)
    (ROOT/'split.json').write_text(json.dumps(dict(train=[i for i,_,_ in train],val=[i for i,_,_ in val])))
    opt=torch.optim.AdamW(model.parameters(),lr=.0003)
    best=1e6
    for epoch in range(26):
        with torch.no_grad():
            errors=np.array([predict(model,x).item()-n for _,n,x in val])
            mae=abs(errors).mean()
            print(epoch,round(mae,3),sum(abs(errors)<.5),flush=True)
            if mae<best:
                best=mae
                torch.save(model.state_dict(),ROOT/'counter.pt')
        if epoch==25:break
        random.shuffle(train)
        opt.zero_grad()
        for i,(_,n,x) in enumerate(train):
            error=predict(model,x)-n
            (torch.nn.functional.smooth_l1_loss(error,torch.zeros_like(error))/12).backward()
            if (i+1)%12==0 or i==len(train)-1:
                torch.nn.utils.clip_grad_norm_(model.parameters(),2)
                opt.step();opt.zero_grad()
