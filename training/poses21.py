"""Run both pose detectors on the same decoded timestamps and resolution."""
import sys,json,time,os,cv2
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
root=Path('D:/AI_Datasets/CV21')
root.mkdir(exist_ok=True,parents=True)
beta=root.parent/'Beta52'
live=root.parent/'Live19'
read=lambda p:json.loads(Path(p).read_text())
ids='bench back_squat squat pushup curl press seat_press lateral pulldown deadlift pushdown lunge'.split()
rows=[]
for file in [beta/'comparison05.json','mobile/benchmark/gym.json','mobile/benchmark/fresh.json','training/blind.json']:
    for r in read(file):
        if r['id'] not in ids or r.get('label') is None or not r.get('exact',True) or r.get('replay'):continue
        path=beta/(r['key']+'.'+r.get('ext','mp4'))
        if not path.exists():path=path.with_suffix('.gif')
        assert path.exists(),path
        rows.append(dict(key=r['key'],id=r['id'],label=r['label'],source='gym' if 'wger' in str(r.get('url','')) or file!=beta/'comparison05.json' else 'demo',path=str(path)))
for r in read(live/'manifest.json'):
    if r['move'] in ['pushups','push_up']:
        rows.append(dict(key=r['name'][:-4],id='pushup',label=r['count'],source='repcount',path=str(live/r['name'])))
assert len(set(r['key'] for r in rows))==len(rows)
cv2.setNumThreads(1)
def decoded(path):
    cap=cv2.VideoCapture(path)
    fps=cap.get(5)
    assert fps>0,path
    stride=max(1,round(fps/8))
    i=-1
    while cap.grab():
        i+=1
        if i%stride:continue
        ok,img=cap.retrieve()
        if not ok:raise ValueError(path)
        h,w=img.shape[:2]
        yield round(i*1000/fps),cv2.resize(img,(round(w*512/max(w,h)),round(h*512/max(w,h))))
    cap.release()

def extract(row):
    out=root/(row['key']+'.'+backend+'.json')
    if out.exists():return
    frames=[]
    if backend=='full':
        detector=mp.tasks.vision.PoseLandmarker.create_from_options(mp.tasks.vision.PoseLandmarkerOptions(
            base_options=mp.tasks.BaseOptions(model_asset_path='D:/Development/GymAI/pose_landmarker_full.task'),
            running_mode=mp.tasks.vision.RunningMode.VIDEO,num_poses=2))
    for t,img in decoded(row['path']):
        h,w=img.shape[:2]
        start=time.perf_counter()
        if backend=='full':
            result=detector.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(img,cv2.COLOR_BGR2RGB)),t)
            bodies=[[[p.x,p.y,p.visibility,v.x,v.y,v.z] for p,v in zip(body,xyz)] for body,xyz in zip(result.pose_landmarks,result.pose_world_landmarks)]
        else:
            pred=net.predict(img,device=0,verbose=False,imgsz=512,conf=.25,max_det=2)[0]
            bodies=[]
            for person in pred.keypoints.data.cpu().tolist():
                body=[[0,0,0] for _ in range(33)]
                for j,(x,y,c) in zip([0,2,5,7,8,11,12,13,14,15,16,23,24,25,26,27,28],person):
                    body[j]=[x/w,y/h,c]
                bodies.append(body)
        frames.append([t,bodies,round((time.perf_counter()-start)*1000,3)])
    if backend=='full':detector.close()
    assert frames,row
    out.write_text(json.dumps(dict(w=w,h=h,frames=frames)))
    print(row['key'],len(frames),flush=True)
if __name__=='__main__':
    backend=sys.argv[1]
    assert backend in ['full','yolo']
    (root/'clips.json').write_text(json.dumps(rows,indent=2))
    if backend=='full':
        import mediapipe as mp
        with ThreadPoolExecutor(3) as pool:list(pool.map(extract,rows))
    else:
        os.environ['YOLO_CONFIG_DIR']=str(root)
        os.environ['YOLO_AUTOINSTALL']='false'
        sys.path[:0]=[str(root/'lib'),str(root/'deps')]
        from ultralytics import YOLO
        net=YOLO(root/'yolo11n-pose.pt')
        for row in rows:extract(row)
