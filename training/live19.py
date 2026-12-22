"""Online RepCount density model. One prediction per 100 ms, bounded history."""
import torch,json,numpy as np
from torch import nn
from stream19 import Motion,root,frames
def model():
    layers=[]
    for i,d in enumerate([1,2,4,8]):
        layers.extend([nn.ConstantPad1d((2*d,0),0),nn.Conv1d(97 if i==0 else 40,40,3,dilation=d),nn.SiLU(),nn.Dropout(.1)])
    layers.extend([nn.Conv1d(40,1,1),nn.Sigmoid()])
    return nn.Sequential(*layers)

def batch(split,dev):
    rows=[r for r in json.loads((root/'manifest.json').read_text()) if r['split']==split]
    pairs=[np.load((root/r['name']).with_suffix('.npz')) for r in rows]
    n=max(len(a['y']) for a in pairs)
    x=torch.zeros(len(rows),97,n)
    y=torch.zeros(len(rows),n)
    mask=torch.zeros_like(y)
    for i,a in enumerate(pairs):
        k=len(a['y'])
        x[i,:,:k]=torch.from_numpy(a['x'].T)
        y[i,:k]=torch.from_numpy(a['y'])
        mask[i,:k]=1
    return x.to(dev),y.to(dev),mask.to(dev)

def train():
    torch.manual_seed(19)
    dev='cuda' if torch.cuda.is_available() else 'cpu'
    x,y,m=batch('train',dev)
    vx,vy,vm=batch('valid',dev)
    net=model().to(dev)
    opt=torch.optim.AdamW(net.parameters(),lr=.002)
    best=float('inf')
    print(dev,x.shape,vx.shape,flush=True)
    for epoch in range(180):
        net.train()
        for ix in torch.randperm(len(y),device=dev).split(12):
            p=net(x[ix])[:,0]*.25*m[ix]
            err=p-y[ix]
            loss=100*err.square().sum()/m[ix].sum()+.018*err.sum(1).abs().mean()+.002*err.cumsum(1).abs().mean()
            opt.zero_grad()
            loss.backward()
            opt.step()
        net.eval()
        with torch.no_grad():
            pred=(net(vx)[:,0]*.25*vm).sum(1)
            score=(pred-vy.sum(1)).abs().mean().item()
            if score<best:
                best=score
                torch.save(net.state_dict(),root/'counter19.pt')
                if epoch%5==0:print(epoch,score,flush=True)
    print('best validation MAE',best)

class Counter:
    def __init__(self,net):
        self.net=net
        self.motion=Motion()
        self.window=[]
        self.total=0.
    @torch.inference_mode()
    def step(self,img):
        self.window.append(self.motion.step(img))
        self.window=self.window[-31:]
        x=torch.from_numpy(np.stack(self.window).T.copy())[None]
        # A positive density head would otherwise count during a stationary rest.
        if self.window[-1][-1]>.2:
            self.total+=self.net(x)[0,0,-1].item()*.25
        return round(self.total)
if __name__=='__main__':train()
