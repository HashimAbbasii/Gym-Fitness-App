import json, crowd
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
def run(row):
    key=row['key']
    out=crowd.root/(key+'.world17.json')
    if row['id']=='bench' or out.exists():return
    clip=crowd.track_video(crowd.root/(key+'.'+row.get('ext','mp4')),world=True)
    if not clip:raise ValueError(key)
    out.write_text(json.dumps(clip))
    print(key,flush=True)
with ThreadPoolExecutor(3) as pool:
    for file in ['mobile/benchmark/gym.json','mobile/benchmark/fresh.json','training/blind.json']:
        list(pool.map(run,json.loads(Path(file).read_text())))
