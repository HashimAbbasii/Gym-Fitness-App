"""Streaming CLI. Supply a local video path or explicitly pass --camera for a webcam."""
from live19 import *
import cv2,time,sys
def load():
    torch.set_num_threads(1)
    net=model()
    net.load_state_dict(torch.load(root/'counter19.pt',map_location='cpu',weights_only=True))
    return net.eval()
def camera():
    cap=cv2.VideoCapture(0)
    try:
        if not cap.isOpened():raise RuntimeError('Camera unavailable')
        start=next_frame=time.monotonic()
        while True:
            ok,image=cap.read()
            if not ok:break
            now=time.monotonic()
            if now>=next_frame:
                yield now-start,image
                next_frame=max(now,next_frame+.1)
    finally:cap.release()
if __name__=='__main__':
    counter=Counter(load())
    source=camera() if sys.argv[1]=='--camera' else frames(sys.argv[1])
    last=0
    for position,img in source:
        count=counter.step(img)
        if count!=last:print(position,'reps',count,flush=True)
        last=count
    print('Estimated total',last)
