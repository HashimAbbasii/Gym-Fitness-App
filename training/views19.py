"""Estimate view from projected shoulder width relative to torso. Save pose sequences for audit."""
from fetch19 import root
import sys,json,time
sys.path.insert(0,'mobile/benchmark')
import crowd
import numpy as np
from concurrent.futures import ThreadPoolExecutor
def extract(r):
    path=root/r['name']
    out=path.with_suffix('.pose.json')
    if out.exists():return
    if not path.exists():return
    data=crowd.track_video(path)
    if not data:raise ValueError(path)
    out.write_text(json.dumps(data))
    print(path.name,flush=True)
def view(path):
    data=json.loads(path.with_suffix('.pose.json').read_text())
    ratios=[]
    for t,people in data['frames']:
        if not people:continue
        pts=np.array(people[0])[[11,12,23,24]]
        if pts[:,2].min()<.5:continue
        a,b,c,d=pts[:,:2]*[data['w'],data['h']]
        torso=np.linalg.norm((a+b-c-d)/2)
        if torso>.08*min(data['w'],data['h']):ratios.append(np.linalg.norm(a-b)/torso)
    if len(ratios)<10:return 'uncertain'
    v=np.median(ratios)
    return 'narrow' if v<.32 else 'wide' if v>.62 else 'oblique'
if __name__=='__main__':
    with ThreadPoolExecutor(3) as pool:list(pool.map(extract,json.loads((root/'manifest.json').read_text())))
