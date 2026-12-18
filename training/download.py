from pathlib import Path
import json,subprocess,concurrent.futures as cf,time,hashlib
root=Path('D:/AI_Datasets/Tempo07')
repo='lmms-lab-eval/repcounta-lance'
def api(path):
 return json.loads(subprocess.check_output(['curl.exe','-fsSL','--retry','3','https://huggingface.co/api/datasets/'+repo+path]))
index=root/'index.json'
if not index.exists():index.write_text(json.dumps(api('/tree/main/data?recursive=true')))
files=[r for r in json.loads(index.read_text()) if r['type']=='file']
def fetch(row):
 dst=root/row['path']
 dst.parent.mkdir(parents=True,exist_ok=True)
 if dst.exists() and dst.stat().st_size==row['size']:return
 part=dst.with_suffix('.part')
 url='https://huggingface.co/datasets/'+repo+'/resolve/main/'+row['path']+'?download=true'
 subprocess.run(['curl.exe','-fsSL','--retry','4','--speed-limit','1024','--speed-time','60','-C','-',url,'-o',str(part)],check=True)
 if part.stat().st_size!=row['size']:raise ValueError((part,part.stat().st_size))
 if 'lfs' in row:
  with part.open('rb') as f:
   if hashlib.file_digest(f,'sha256').hexdigest()!=row['lfs']['oid']:raise ValueError(part)
 part.replace(dst)
 print(dst,flush=True)
with cf.ThreadPoolExecutor(6) as pool:list(pool.map(fetch,files))
