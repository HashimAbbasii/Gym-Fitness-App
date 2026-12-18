"""Choose a global aggregation on validation clips and save the blind evaluation."""
from count import *
from real import data

def score(rows,k):
    errors=np.asarray([r[k]-r['label'] for r in rows if r['label'] is not None])
    return len(errors),int(np.sum(errors==0)),round(float(abs(errors).mean()),3)

def validate():
    net=load()
    selected=json.loads((ROOT/'split.json').read_text())['val']
    rows=[]
    for k,n,x in data():
        if k not in selected:continue
        pose=estimates(net,x)
        rgb=estimates(net,np.load(ROOT/(k+'.npy')))
        z=np.r_[rgb,pose]
        rows.append(dict(key=k,label=n,pose=round(float(pose.mean())),rgb=round(float(rgb.mean())),median=round(float(np.median(z))),combined=combine(z)['count']))
    for k in ['pose','rgb','median','combined']:print(k,score(rows,k))
    print([(r['key'],r['label'],r['combined']) for r in rows])

if __name__=='__main__':validate()
