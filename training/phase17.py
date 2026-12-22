"""Causal phase estimator for oblique projections. No gym clips in training."""
import json
from pathlib import Path
import numpy as np
import torch
from torch import nn

torch.manual_seed(17)
np.random.seed(17)
root=Path('D:/AI_Datasets/Beta52')
signals=[]
for r in json.loads((root/'comparison05.json').read_text()):
    if not r.get('exact') or r.get('replay') or r['id']=='bench':continue
    obj=json.loads((root/(r['key']+'.json')).read_text())
    # Sample high-motion joint trajectories as clean examples of exercise timing.
    frames=[(t,p) for t,p in obj['frames'] if p and len(p)>=29]
    if len(frames)<12:continue
    ts,ps=zip(*frames)
    xy=np.array(ps)[:,11:29,:2]
    xy-=xy[:,12:14].mean(1,keepdims=True)
    x=xy.reshape(len(ts),-1)
    y=x[:,x.std(0).argmax()]
    a,b=np.percentile(y,[5,95])
    if b-a<.05:continue
    signals.append(np.interp(np.arange(0,ts[-1],100),ts,np.clip((y-a)/(b-a),0,1)))
print(len(signals),'library trajectories',flush=True)
assert len(signals)>20
dev='cuda' if torch.cuda.is_available() else 'cpu'
net=nn.Sequential(nn.Conv1d(1,12,5),nn.SiLU(),nn.Conv1d(12,12,3,dilation=2),
    nn.SiLU(),nn.Conv1d(12,1,3,dilation=2),nn.Sigmoid()).to(dev)
opt=torch.optim.AdamW(net.parameters(),lr=.004)
N=4096
Y=np.zeros((N,64),np.float32)
for i in range(N):
    if i%2:
        s=signals[np.random.randint(len(signals))]
        j=np.random.randint(len(s))
        Y[i]=np.pad(s[j:j+64],(0,max(0,64-len(s)+j)),mode='edge')
    else:
        Y[i]=.5+.5*np.cos(np.arange(64)*6.283/np.random.uniform(10,42)+np.random.rand()*6.28)
    if np.random.rand()<.5:Y[i]=1-Y[i]
Y=torch.tensor(Y[:,None],device=dev)
print(dev,flush=True)
for step in range(1200):
    y=Y[torch.randint(N,(128,),device=dev)]
    rand=lambda:torch.rand(128,1,1,device=dev)
    # Simulate compressed excursion, view-dependent bias and occasional pose spikes.
    x=(y-.5)*(.85+rand()*1.35)+.5+(rand()-.5)*.95
    x+=torch.randn_like(x)*rand()*.13
    x=torch.where(torch.rand_like(x)<.045,torch.rand_like(x)*3-1,x)
    z=net(x.clamp(-1,2))
    loss=(z-y[:,:,11:-1]).square().mean()
    opt.zero_grad()
    loss.backward()
    opt.step()
    if step%300==299:print(step,loss.item(),flush=True)
params=[p.detach().cpu().numpy().round(6).astype(float).round(6).tolist() for p in net.parameters()]
Path('mobile/web/phaseWeights.mjs').write_text('export default '+json.dumps(params,separators=(',',':'))+';\n')
