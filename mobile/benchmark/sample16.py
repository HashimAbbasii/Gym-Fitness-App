"""Re-extract a small raw-video cross-check using the app's Lite model."""
import crowd,json
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
clips=[('curl','ExercisePilot/curl_A.mp4',None),('pushup','ExercisePilot/pushup_B.mp4',None),('squat','RepCount/test2315.mp4',3),('situp','RepCount/test2021.mp4',3)]
def extract(row):
    move,name,label=row
    path=crowd.root.parent/name
    data=crowd.track_video(path)
    if not data: raise ValueError(path)
    key='v16_'+move
    (crowd.root/(key+'.multi.json')).write_text(json.dumps(data))
    print(name,len(data['frames']),flush=True)
    return dict(id=move,key=key,label=label)
with ThreadPoolExecutor(2) as pool:
    (crowd.root/'extras16.json').write_text(json.dumps(list(pool.map(extract,clips))))
