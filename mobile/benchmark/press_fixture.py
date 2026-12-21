"""Prepare a local gym81 rear camera fixture with a still tail to prevent looping."""
import cv2
from pathlib import Path
cap=cv2.VideoCapture('D:/AI_Datasets/Beta52/gym81.mp4')
fps=round(cap.get(5)/2)
assert fps>0
with Path('D:/Development/TempoMobile/bench.y4m').open('wb') as f:
    f.write(f'YUV4MPEG2 W640 H360 F{fps}:1 Ip A1:1 C420jpeg\n'.encode())
    i=0
    while cap.grab():
        i+=1
        if i%2:continue
        ok,frame=cap.retrieve()
        assert ok
        data=cv2.cvtColor(cv2.resize(frame,(640,360)),cv2.COLOR_BGR2YUV_I420)
        f.write(b'FRAME\n')
        f.write(data)
    for _ in range(fps*7):
        f.write(b'FRAME\n')
        f.write(data)
cap.release()
