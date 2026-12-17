from coach import Counter, angle, OUT
import numpy as np
import cv2, csv

assert angle(np.array([1,0]), np.zeros(2), np.array([0,1])) == 90
assert angle(np.zeros(2), np.zeros(2), np.ones(2)) is None
for seq, expected in [([170,170,60,60,60,170,170,170],1),
                      ([170,160,130,170],0),([170,60,60,60],0),
                      ([170,60,60]+[None]*8+[170,170],0)]:
    c=Counter("squat")
    for i,x in enumerate(seq):
        c.step(i/10,x)
    assert c.count==expected
for name,n in [("test2315",300),("test2021",140)]:
    v=cv2.VideoCapture(str(OUT/(name+".mp4")))
    frames=0
    while v.read()[0]:
        frames+=1
    v.release()
    with (OUT/(name+".csv")).open() as f:
        rows=list(csv.DictReader(f))
    assert frames==len(rows)==n and int(rows[-1]["reps"])==3
    print(name,frames,"frames checked")
