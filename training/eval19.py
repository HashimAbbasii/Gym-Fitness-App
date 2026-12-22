from run19 import *
from pathlib import Path
from collections import Counter as Counts
import hashlib
net=load()
rows=json.loads((root/'manifest.json').read_text())
assert len(set(hashlib.sha256((root/r['name']).read_bytes()).digest() for r in rows))==len(rows)
rng=np.random.default_rng(19)
for noise in (0,2,5):
    c=Counter(net)
    for _ in range(300):c.step(rng.normal(100,noise,(120,160,3)).astype('uint8'))
    assert round(c.total)==0,(noise,c.total)
print('Idle checks passed',flush=True)
timings=[]
def replay(path):
    c=Counter(net)
    trace=[]
    for frame,img in frames(path):
        start=time.perf_counter()
        n=c.step(img)
        timings.append((time.perf_counter()-start)*1000)
        if n>len(trace):trace.append(frame)
    return trace

def stats(items):
    errors=[abs(len(r['events'])-r['count']) for r in items]
    return (len(items),errors.count(0),sum(e<=1 for e in errors),round(np.mean(errors),3))
results=[]
for split in ['valid','test','wger']:
    subset=[]
    if split=='wger':
        for r in json.loads(Path('training/blind.json').read_text()):
            if r['label']==None or r['id']=='bench':continue
            path=root.parent/'Beta52'/(r['key']+'.'+r.get('ext','mp4'))
            assert path.exists(),path
            subset.append(dict(name=path.name,move=r['id'],count=r['label'],events=replay(path),split=split))
    else:
        for r in rows:
            if r['split']==split:
                events=replay(root/r['name'])
                assert events==sorted(events)
                subset.append(dict(**r,events=events))
    results.extend(subset)
    print(split,stats(subset),flush=True)
    (root/'scores.json').write_text(json.dumps(results))
print('step ms median,p95',np.percentile(timings,[50,95]),flush=True)
