from coach import cv2,np,angle
from feedback import Cue
from pathlib import Path
import csv
d=Path('D:/AI_Datasets/ExercisePilot/results')
cue=Cue('curl')
p=np.zeros((33,2))
p[13]=[1,0]
p[23]=[0,1]
valid=np.ones(33,bool)
for i in range(5):
    result=cue.update(i/10,p,valid,0,angle)
assert result[0]=='review'
valid[13]=False
assert cue.update(.5,p,valid,0,angle)[0]=='unknown'
valid[13]=True
assert cue.update(.6,p,valid,0,angle)[0]=='uncertain'
for stem in ['curl_A','curl_B','pushup_A']:
    with (d/(stem+'.csv')).open() as f:
        rows=list(csv.DictReader(f))
    video=cv2.VideoCapture(str(d/(stem+'.mp4')))
    n=0
    for row in rows:
        ok,img=video.read()
        assert ok
        if stem=='curl_B' and row['feedback']=='review' and not (d/'review.jpg').exists():
            cv2.imwrite(str(d/'review.jpg'),cv2.resize(img,(400,img.shape[0]//2)))
        n+=1
    assert not video.read()[0]
    print(stem,n,rows[-1]['reps'],rows[-1]['motions'])
