"""Verify the selected archive members and the evaluation split without a network request."""
import csv,json,hashlib,zipfile,zlib
import numpy as np
from mmfit18 import root
entries={r.filename.split('/')[-1]:r for r in zipfile.ZipFile(root/'end').infolist()}
sets=frames=reps=0
keys=set()
for i in range(21):
    w=f'w{i:02d}'
    for suffix in ['labels.csv','pose_2d.npy','pose_3d.npy']:
        path=root/(w+'_'+suffix)
        assert entries[path.name].CRC==zlib.crc32(path.read_bytes()),path
    a,b=[np.load(root/(w+f'_pose_{dim}d.npy'),mmap_mode='r') for dim in [2,3]]
    t=a[0,:,0]
    assert np.array_equal(t,b[0,:,0]) and np.all(np.diff(t)>=0),w
    frames+=len(t)
    for j,row in enumerate(csv.reader((root/(w+'_labels.csv')).open())):
        start,end,n=map(int,row[:3])
        assert start<end and 1<=n<=24 and np.count_nonzero((t>=start)&(t<=end))>=2
        reps+=n
        sets+=1
        keys.add(f'{w}-{j}')
print(sets,frames,reps)
assert sets==616
gym=[]
for split,ids in [('dev',range(14,17)),('test',range(17,21))]:
    results=json.loads((root/(split+'18.json')).read_text())
    scored=results['mmfit']
    assert {r[0] for r in scored}=={k for k in keys if int(k[1:3]) in ids}
    assert len(scored)==len({r[0] for r in scored})
    gym+=results['gym']
assert len({r[0] for r in gym})==len(gym)==39
for k in [3,4,6]:
    print(k,sum(r[2]==r[k] for r in gym),sum(abs(r[2]-r[k]) for r in gym))
print('checkpoint',hashlib.sha256((root/'phase18.pt').read_bytes()).hexdigest())
