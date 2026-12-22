"""Independent sessions and cross-dataset evaluation. Run with --test for final groups."""
from multi18 import *
from scipy.ndimage import gaussian_filter1d
def detrended(x):
    # Remove gradual pans in original 2D streams, which are absent in projections.
    return spectrum(x-gaussian_filter1d(x,20,axis=0))
def gym():
    for r in json.loads((root/'gym18.json').read_text()):
        times,poses=zip(*r['samples'])
        x=np.array(poses,float).reshape(len(times),-1)
        for v in x.T:
            ok=np.isfinite(v)
            v[:]=np.interp(times,np.array(times)[ok],v[ok]) if ok.sum()>len(v)*.35 else 0
        yield r['key'],r['id'],r['label'],r['base'],detrended(resize(times,x,0,times[-1]))

def original(ids):
    for i in ids:
        for key,move,count,t,x,start,end in iterate(i,2):
            yield key,move,count,10,detrended(resize(t,x,start,end))

def predict(model,rows):
    x,y=tensors(rows,'cpu')
    with torch.no_grad():
        dist=model(x).softmax(1)
    prob,p=dist.max(1)
    return [(key,m,n,b,int(a)+1,round(float(c),4)) for (key,m,n,b,_),a,c in zip(rows,p,prob)]

def combine(row):
    # Ignore rounding disagreements and large harmonic jumps. Restrict
    # recovery to sets where at least three cycles were tracked directly.
    key,m,n,base,pred,prob=row
    return pred if base>=3 and 2<=pred-base<=4 and pred<=2*base else base

def metrics(a,k):
    return sum(r[k]==r[2] for r in a),round(sum(abs(r[k]-r[2]) for r in a)/len(a),3)
if __name__=='__main__':
    model=network()
    model.load_state_dict(torch.load(root/'phase18.pt',map_location='cpu',weights_only=True))
    model.eval()
    test='--test' in sys.argv
    ids=range(17,21) if test else range(14,17)
    g=predict(model,[r for r in gym() if r[0].startswith('blind')==test])
    a=predict(model,list(original(ids)))
    for name,s in [('MMFit',a),('other counts',[r for r in a if r[2]!=10]),('Wger',g)]:
        print(name,len(s),metrics(s,3),metrics(s,4))
    for angle in [-60,0,60]:
        s=predict(model,generate(ids,[angle]))
        print(angle,len(s),metrics(s,4))
    g=[(*r,combine(r)) for r in g]
    print('Combined gym',metrics(g,6))
    print(*g,sep='\n')
    (root/('test18.json' if test else 'dev18.json')).write_text(json.dumps(dict(mmfit=a,gym=g)))
