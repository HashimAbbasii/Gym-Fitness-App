"""Review clips in temporal order without displaying model predictions."""
import cv2, numpy as np,json
from pathlib import Path
root=Path('D:/AI_Datasets/Beta52')
cv2.setNumThreads(1)
rows=json.loads((root/'sources.json').read_text())
for part in range(13):
    strips=[]
    for row in rows[part*8:part*8+8]:
        key=row['key']
        cap=cv2.VideoCapture(str(root/(key+'.mp4')))
        count=int(cap.get(7))
        ids=set(np.linspace(0,count-1,21,dtype=int))
        strip=np.zeros((72,1320,3),np.uint8)
        cv2.putText(strip,key.rsplit('_',1)[0],(3,30),0,.44,(200,250,220),1,cv2.LINE_AA)
        cv2.putText(strip,key.rsplit('_',1)[1],(3,50),0,.38,(180,170,180))
        i=0
        for n in range(count):
            if not cap.grab():break
            if n in ids:
                ok,im=cap.retrieve()
                if not ok:break
                strip[:70,100+i*58:157+i*58]=cv2.resize(im,(57,70),interpolation=cv2.INTER_AREA)
                i+=1
        cap.release()
        strips.append(strip)
    cv2.imwrite(str(root/f'strip{part}.jpg'),np.vstack(strips))
    print(part,flush=True)
