import json,subprocess,concurrent.futures
from pathlib import Path
root=Path('D:/AI_Datasets/Beta52')
read=lambda file:json.loads((root/file).read_text(encoding='utf8'))
names={x['name']:x['exercise'] for x in read('names.json')['results']}
mapping={'bench':'Bench Press','incline_press':'Incline Bench Press - Dumbbell','skull':'Skullcrusher Dumbbells','pullover':'Cross-Bench Dumbbell Pullovers','straight_pull':'Straight-Arm Pulldown (Cable)','db_row':'Bent Over Dumbbell Rows (Two Arms)','seat_press':'Shoulder Press, Dumbbells','barcurl':'Biceps Curls With Barbell','lateral':'Lateral Raises','kickback':'Tricep Dumbbell Kickback','preacher':'Preacher Curls','rdl':'Romanian Deadlift','back_squat':'Squats','cable_row':'Seated Cable Row','pushdown':'Triceps Extensions on Cable With Bar','pulldown':'Lat Pull Down (Straight Back)'}
rows=read('sources.json')[:104]
for id,name in mapping.items():
    entry=next(x for x in read('wger.json')['results'] if x['exercise']==names[name])
    rows.append(dict(id=id,key=id+'_wger',name=next(x['name'] for x in rows if x['id']==id),source=name,url=entry['video'],exact=True))
def download(row):
    out=root/(row['key']+'.mp4')
    if out.exists():return
    if row['url'].startswith('https://wger.de/media/'):
        if not subprocess.run(['curl.exe','-fsSL','--max-time','360',row['url'],'-o',str(out)+'.retry']).returncode:
            Path(str(out)+'.retry').replace(out)
with concurrent.futures.ThreadPoolExecutor(5) as pool:list(pool.map(download,rows[104:]))
(root/'sources.json').write_text(json.dumps(rows,indent=2))
