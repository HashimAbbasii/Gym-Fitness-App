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
 # Limit the request size and retain complete ranges on interrupted connections.
 while not part.exists() or part.stat().st_size<row['size']:
  start=part.stat().st_size if part.exists() else 0
  end=min(start+8*1024**2,row['size'])-1
  chunk=part.with_suffix('.chunk')
  subprocess.run(['curl.exe','-fsSL','--retry','4','--max-time','240','-r',f'{start}-{end}',url,'-o',str(chunk)],check=True)
  if chunk.stat().st_size!=end-start+1:raise ValueError(chunk)
  with part.open('ab') as out:out.write(chunk.read_bytes())
  chunk.unlink()
 if part.stat().st_size!=row['size']:raise ValueError((part,part.stat().st_size))
 if 'lfs' in row:
  with part.open('rb') as f:
   if hashlib.file_digest(f,'sha256').hexdigest()!=row['lfs']['oid']:raise ValueError(part)
 part.replace(dst)
 print(dst,flush=True)
with cf.ThreadPoolExecutor(6) as pool:list(pool.map(fetch,files))
