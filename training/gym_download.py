from pathlib import Path
import subprocess,json,concurrent.futures as cf
d=Path('D:/AI_Datasets/Beta52')
def get(row):
    path=d/(row['key']+'.mp4')
    temp=path.with_suffix('.mp4.part')
    if path.exists() and path.stat().st_size==row['size']:return
    assert row['url'].startswith('https://wger.de/media/exercise-video/')
    if not temp.exists() or temp.stat().st_size<row['size']:
        subprocess.run(['curl.exe','-fsSL','-C','-','--retry','3','--speed-time','120','--speed-limit','512',row['url'],'-o',str(temp)],check=True)
    if temp.stat().st_size!=row['size']:raise ValueError(path)
    temp.replace(path)
    print(row['key'],flush=True)
rows=json.loads(Path(__file__).with_name('blind.json').read_text())
with cf.ThreadPoolExecutor(5) as pool:list(pool.map(get,sorted(rows,key=lambda r:r['size'])))
