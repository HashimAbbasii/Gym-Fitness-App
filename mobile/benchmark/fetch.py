"""Fetch review clips only. Never ship videos or extracted data in the app."""
from pathlib import Path
import concurrent.futures, json, subprocess
root=Path('D:/AI_Datasets/Beta52')
db=json.loads((root/'mw.json').read_text(encoding='utf8'))
moves=json.loads((root/'moves.json').read_text(encoding='utf8'))
# Negative IDs indicate related variants, not exact exercise matches.
index=dict(press=1329,lateral=1314,front=1316,lunge=857,bridge=354,extension=878,triceps=673,leg=157,
 seatcurl=-65,inclinecurl=10,preacher=9,barcurl=61,kickback=674,skull=720,pushdown=730,seat_tri=671,
 seat_press=1315,seat_raise=1339,scaption=-1446,bar_front=1281,upright=1283,jack=1439,
 db_row=578,bar_row=557,cable_row=594,pulldown=774,straight_pull=-619,pullover=568,goodmorning=459,rdl=448,
 floor_press=1076,bench=1153,incline_press=1319,machine=1087,knee_push=1163,close_push=-726,
 goblet=1518,back_squat=1517,db_squat=-824,chair=-871,overhead=-1336,wall=-874,deadlift=-455,hamstring=463,
 seated_curl=539,kick=-379,kneelift=-1264,tuck=-166,reverse=160,climber=159,knees=-162,vup=-129)
assert set(index)=={m['id'] for m in moves}
def get(row):
    key=row['key']
    out=root/(key+'.mp4')
    if out.exists() and out.stat().st_size>10000:return
    url=row['url']
    if not url.startswith('https://media.musclewiki.com/'):return
    code=subprocess.run(['curl.exe','-fsSL','--max-time','85','--retry','1',url,'-o',str(out)+'.part']).returncode
    if not code:Path(str(out)+'.part').replace(out)
    else:
        sex=key.split('_')[-1]
        for i in dict(skull=[-711,-721],pullover=[-659,-611],incline_press=[-1321,-1280],bench=[-1155]).get(row['id'],[]):
            alt=db[abs(i)]
            new=(alt.get(sex+'_side_exercise_video') or '').split('#')[0]
            if not new.startswith('https://media.musclewiki.com/'):continue
            if subprocess.run(['curl.exe','-fsSL','--max-time','35',new,'-o',str(out)+'.part']).returncode==0:
                Path(str(out)+'.part').replace(out)
                row.update(url=new,source=alt['exercise'],exact=False)
                break
previous={r['key']:r for r in json.loads((root/'sources.json').read_text())} if (root/'sources.json').exists() else {}
rows=[]
for sex in ['male','female']:
    for m in moves:
        i=index[m['id']]
        item=db[abs(i)]
        view=m['view'].lower()
        url=item.get(f'{sex}_{view}_exercise_video') or ''
        rows.append(dict(key=m['id']+'_'+sex,id=m['id'],name=m['name'],source=item['exercise'],exact=i>0,url=url.split('#')[0]))
rows=[previous.get(r['key'],r) if (root/(r['key']+'.mp4')).exists() else r for r in rows]
with concurrent.futures.ThreadPoolExecutor(6) as pool:list(pool.map(get,rows))
print(len(list(root.glob('*_*.mp4'))),'downloaded')

(root/'sources.json').write_text(json.dumps(rows,indent=2))
