"""Prepare a local gym81 rear camera fixture with a still tail to prevent looping."""
import cv2,sys,json
from pathlib import Path
key=sys.argv[1] if len(sys.argv)>1 else 'gym81'
names={'gym81':'Bench press','gym113':'Seated shoulder press','gym146':'Barbell back squat','gym225':'Barbell curl','blind134':'Bicep curl','fresh121':'Front raise'}
assert key in names
cap=cv2.VideoCapture('D:/AI_Datasets/Beta52/'+key+'.mp4')
w,h=(640,360) if cap.get(3)>cap.get(4) else (360,640)
out=Path('D:/Development/TempoMobile')/('bench' if key=='gym81' else key)
fps=round(cap.get(5)/2)
assert fps>0
out.with_suffix('.json').write_text(json.dumps(dict(name=names[key],w=w,h=h,end=cap.get(7)/2/fps)))
with out.with_suffix('.y4m').open('wb') as f:
    f.write(f'YUV4MPEG2 W{w} H{h} F{fps}:1 Ip A1:1 C420jpeg\n'.encode())
    i=0
    while cap.grab():
        i+=1
        if i%2:continue
        ok,frame=cap.retrieve()
        assert ok
        data=cv2.cvtColor(cv2.resize(frame,(w,h)),cv2.COLOR_BGR2YUV_I420)
        f.write(b'FRAME\n')
        f.write(data)
    for _ in range(fps*7):
        f.write(b'FRAME\n')
        f.write(data)
cap.release()
