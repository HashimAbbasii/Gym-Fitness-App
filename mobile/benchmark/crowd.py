"""Sample public clips at approximately 8 fps with up to two people. Store pose data outside Git."""
from pathlib import Path
import json,cv2,numpy as np,mediapipe as mp,sys
from concurrent.futures import ThreadPoolExecutor
root=Path('D:/AI_Datasets/Beta52')
model='D:/Development/GymAI/pose_landmarker_lite.task'
cv2.setNumThreads(1)
def extract(row):
    name=row['key']
    out=root/(name+'.multi.json')
    path=root/(name+'.'+row.get('ext','mp4'))
    if not path.exists() or out.exists():return
    clip=track_video(path)
    if clip:
        out.write_text(json.dumps(clip))
        print(name,len(clip['frames']),flush=True)

def track_video(path,world=False):
    cap=cv2.VideoCapture(str(path))
    fps=cap.get(5)
    if fps<=0:return
    stride=max(1,round(fps/8))
    frames=[]
    opt=mp.tasks.vision.PoseLandmarkerOptions(base_options=mp.tasks.BaseOptions(model_asset_path=model),
        running_mode=mp.tasks.vision.RunningMode.VIDEO,num_poses=2)
    with mp.tasks.vision.PoseLandmarker.create_from_options(opt) as detector:
        n=0
        while cap.grab():
            n+=1
            if (n-1)%stride:continue
            ok,frame=cap.retrieve()
            if not ok:break
            h,w=frame.shape[:2]
            t=round((n-1)*1000/fps)
            small=cv2.resize(frame,(round(w*512/max(w,h)),round(h*512/max(w,h))))
            im=mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(small,cv2.COLOR_BGR2RGB))
            result=detector.detect_for_video(im,t)
            pose=result.pose_landmarks
            pts=[[[round(p.x,4),round(p.y,4),round(p.visibility,3)] for p in person] for person in pose]
            if world:
                for person,xyz in zip(pts,result.pose_world_landmarks):
                    for p,v in zip(person,xyz):p.extend(round(k,5) for k in (v.x,v.y,v.z))
            frames.append([t,pts])
    cap.release()
    if frames:return dict(w=w,h=h,frames=frames)

if __name__=='__main__':
    index=Path(sys.argv[1]) if len(sys.argv)>1 else root/'gym.json'
    rows=json.loads(index.read_text())
    with ThreadPoolExecutor(3) as pool:list(pool.map(extract,rows))
