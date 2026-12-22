"""Select RepCountA videos by cycle annotations, fetch individual MP4 byte ranges."""
from pathlib import Path
import json,struct,subprocess,csv,re,concurrent.futures as cf,cv2,hashlib
root=Path('D:/AI_Datasets/Live19')
meta=root.parent/'Tempo07'
root.mkdir(exist_ok=True,parents=True)
files=[x for x in json.loads((meta/'index.json').read_text()) if x['size']>10000000]
def download(i,start,size,path):
    url='https://huggingface.co/datasets/lmms-lab-eval/repcounta-lance/resolve/main/'+files[i]['path']
    tmp=path.with_suffix('.tmp')
    subprocess.run(['curl.exe','-fsSL','--max-time','90','--retry','3','--retry-all-errors','-r',f'{start}-{start+size-1}',url,'-o',str(tmp)],check=True)
    if tmp.stat().st_size!=size:raise ValueError(path)
    tmp.replace(path)
def index(i):
    tail=root/f'tail{i}'
    if not tail.exists():download(i,files[i]['size']-260000,260000,tail)
    b=tail.read_bytes()
    assert b.endswith(b'LANC')
    names=re.findall(rb'[a-zA-Z0-9_]+\.mp4',b.replace(b'HHHH',b'    '))
    names=[v.decode().lstrip('H') for v in names]
    n=len(names)
    k=b.rindex(b'mp4HHH')+3
    while b[k]==72:k+=1
    sizes=struct.unpack_from(f'<{n}Q',b,k)
    k+=8*n
    while b[k]==72:k+=1
    rows=list(csv.reader(open(meta/'annotation'/(['test','video_train','video_train','valid'][i]+'.csv'))))[1:]
    ann={r[2]:r for r in rows}
    for j,name in enumerate(names):
        start,size=struct.unpack_from('<QQ',b,k+j*16)
        assert size==sizes[j] and start+size<files[i]['size'] and name in ann,(i,name,size)
        r=ann[name]
        if r[3] not in ('5','8','12','15'):continue
        marks=[int(float(v)) for v in r[4:] if v]
        if len(marks)!=2*int(r[3]):continue
        yield dict(name=name,split=['test','train','train','valid'][i],move=r[1],count=int(r[3]),marks=marks,shard=i,start=start,size=size)
def fetch(r):
    path=root/r['name']
    if not path.exists() or path.stat().st_size!=r['size']:download(r['shard'],r['start'],r['size'],path)
    cap=cv2.VideoCapture(str(path))
    assert cap.read()[0] and cap.get(7)>0,path
    cap.release()
    print(path.name,flush=True)
if __name__=='__main__':
    allrows=[r for i in range(4) for r in index(i)]
    selected=[]
    for split in ['train','valid','test']:
        for count in [5,8,12,15]:
            rows=[r for r in allrows if r['split']==split and r['count']==count and r['move'] not in ('others','battle_rope','pommelhorse')]
            rows.sort(key=lambda r:r['size'])
            selected+=rows[:12 if split=='train' else 5]
    print(len(selected),sum(r['size'] for r in selected),flush=True)
    (root/'manifest.json').write_text(json.dumps(selected))
    with cf.ThreadPoolExecutor(6) as pool:list(pool.map(fetch,selected))
