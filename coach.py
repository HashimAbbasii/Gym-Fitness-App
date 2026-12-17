"""Offline single-person exercise prototype. Run python coach.py or pass --exercise and --video."""
import argparse, csv, json, math
from pathlib import Path
import cv2
from recognition import recognize
from cycles import Counter
from performance import report as performance_report
from feedback import Cue, draw
import mediapipe as mp
import numpy as np

DATA = Path("D:/AI_Datasets/RepCount")
OUT = DATA / "results"
MODEL = "D:/Development/GymAI/pose_landmarker_lite.task"
JOINTS = dict(elbow=(11,13,15), hip=(11,23,25), knee=(23,25,27))
EDGES = [(11,12),(23,24)] + [(a+i,b+i) for i in (0,1) for a,b in
         [(11,13),(13,15),(11,23),(23,25),(25,27),(27,31)]]

def angle(a,b,c):
    x,y = a-b,c-b
    scale = np.linalg.norm(x)*np.linalg.norm(y)
    if scale < 1e-5:
        return None
    return round(math.degrees(math.acos(np.clip(x@y/scale,-1,1))),1)

def extract(path, cache):
    v = cv2.VideoCapture(str(path))
    fps = v.get(cv2.CAP_PROP_FPS)
    if not v.isOpened() or fps <= 0:
        raise ValueError(path)
    opt = mp.tasks.vision.PoseLandmarkerOptions(
        base_options=mp.tasks.BaseOptions(model_asset_path=MODEL),
        running_mode=mp.tasks.vision.RunningMode.VIDEO,
        min_pose_detection_confidence=.4, min_tracking_confidence=.4)
    poses = []
    with mp.tasks.vision.PoseLandmarker.create_from_options(opt) as detector:
        while True:
            ok,frame = v.read()
            if not ok:
                break
            im = mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(frame,cv2.COLOR_BGR2RGB))
            result = detector.detect_for_video(im,round(1000*len(poses)/fps))
            poses.append([[p.x,p.y,p.visibility] for p in result.pose_landmarks[0]]
                         if result.pose_landmarks else np.zeros((33,3)))
    if not poses or len(poses)<v.get(cv2.CAP_PROP_FRAME_COUNT)-1:
        raise ValueError("Incomplete video")
    v.release()
    np.save(cache,np.array(poses))
    return np.array(poses)

def analyze(path,exercise,reuse=False):
    OUT.mkdir(exist_ok=True,parents=True)
    base=OUT/path.stem
    cache=base.with_suffix(".npy")
    poses=np.load(cache) if reuse and cache.exists() and cache.stat().st_mtime>path.stat().st_mtime else extract(path,cache)
    v=cv2.VideoCapture(str(path))
    fps=v.get(cv2.CAP_PROP_FPS)
    w,h=[int(v.get(k)) for k in (cv2.CAP_PROP_FRAME_WIDTH,cv2.CAP_PROP_FRAME_HEIGHT)]
    if not exercise:
        decision=recognize(poses,w,h)
        if not decision["exercise"]:
            v.release()
            return dict(video=path.name,**decision,action="Specify --exercise or record a clearer side view")
        exercise=decision["exercise"]
    counter=Counter(exercise)
    cue=Cue(exercise)
    extra=80
    motion=Counter(exercise)
    motion.low,motion.high=(110,140)
    reviews=0
    key={"squat":"knee","situp":"hip","curl":"elbow","pushup":"elbow"}[exercise]
    reliable=(poses[:,:,2]>.45)&(poses[:,:,:2]>=0).all(2)&(poses[:,:,:2]<=1).all(2)
    side=max((0,1),key=lambda i: (
        reliable[:,np.array(JOINTS[key])+i].all(1).mean(),
        np.mean(poses[:,np.array(JOINTS[key])+i,2])))
    fallback=False
    if exercise=="squat" and reliable[:,np.array(JOINTS[key])+side].all(1).mean()<.5:
        visible=reliable[:,11:13].all(1)
        if visible.mean()>.4:
            top,bottom=np.percentile(poses[visible,11:13,1].mean(1),[10,90])
            if bottom-top>.18:
                fallback=True
                counter.low,counter.high=.3,.7
    signal_frames=0
    width=800
    height=round(h*width/w/2)*2
    writer=cv2.VideoWriter(str(base.with_suffix(".mp4")),cv2.VideoWriter_fourcc(*"mp4v"),fps,(width,height+100+extra))
    if not writer.isOpened():
        raise RuntimeError("MP4 encoder unavailable")
    values=[]
    with base.with_suffix(".csv").open("w",newline="") as f:
        out=csv.writer(f)
        out.writerow(["seconds","side",*JOINTS,"phase","reps","signal","source","feedback","cue_angle","message","motions"])
        for n,p in enumerate(poses):
            ok,frame=v.read()
            if not ok:
                raise ValueError("Frame decode failed")
            xy=p[:,:2]*[w,h]
            valid=(p[:,2]>.45)&(p[:,:2]>=0).all(1)&(p[:,:2]<=1).all(1)
            angles={}
            for name,indices in JOINTS.items():
                ids=np.array(indices)+side
                angles[name]=angle(*xy[ids]) if valid[ids].all() else None
            x=angles[key]
            t=n/fps
            signal=x
            source=key
            if fallback:
                source="shoulder_height"
                signal=round(float((bottom-p[11:13,1].mean())/(bottom-top)),3) if visible[n] else None
            signal_frames+=int(signal is not None)
            counter.step(t,signal)
            state=counter.phase if signal is not None else "LOST"
            if fallback:
                state={"OPEN":"UP","BENT":"DOWN"}.get(state,state)
            if x is not None:
                values.append(x)
            feedback=cue.update(t,xy,valid,side,angle)
            if feedback:
                motion.step(t,x)
                reviews+=int(feedback[0]=='review')
            out.writerow([round(t,3),("left","right")[side],*angles.values(),state,counter.count,signal,source]+([feedback[0],feedback[2],feedback[3],motion.count] if feedback else ['']*4))
            canvas=cv2.resize(frame,(width,height))
            coords=np.rint(p[:,:2]*[width,height]).astype(np.int32)
            for a,b in EDGES:
                if valid[a] and valid[b] and (not fallback or max(a,b)<23 or valid[25+side]):
                    cv2.line(canvas,coords[a],coords[b],(80,245,178),4,cv2.LINE_AA)
            for i in range(11,33):
                if valid[i] and (not fallback or i<23 or valid[25+side]):
                    cv2.circle(canvas,coords[i],6,(30,45,50),-1)
                    cv2.circle(canvas,coords[i],4,(255,255,255),-1)
            canvas=cv2.copyMakeBorder(canvas,0,100+extra,0,0,cv2.BORDER_CONSTANT,value=(32,24,17))
            def label(s,pos,color=(245,245,245),size=.68):
                cv2.putText(canvas,s,pos,cv2.FONT_HERSHEY_SIMPLEX,size,color,2,cv2.LINE_AA)
            mint=(125,245,176)
            label(exercise.upper()+"   /   "+state+("   /   SHOULDER EST." if fallback else ""),(24,height+35),mint)
            label("REPS   %02d"%counter.count,(610,height+62),mint,1)
            label("    ".join(k.upper()+" "+(str(round(z))+" deg" if z is not None else "--") for k,z in angles.items()),(24,height+76),size=.56)
            if feedback:
                draw(canvas,feedback,coords)
                label("MOVES %02d"%motion.count,(610,height+112),size=.52)
            if fallback:
                note="Estimate only  /  Keep knees and ankles in frame"
            elif x is None:
                note="Tracking lost  /  Show the full "+key+" movement"
            else:
                note=f"Partial cycles  {counter.partial}     /     Tracking gaps  {counter.gaps}"
            label(note,(24,height+112),size=.51)
            writer.write(canvas)
            if n==len(poses)//2:
                cv2.imwrite(str(base.with_suffix(".jpg")),canvas)
    writer.release()
    v.release()
    quality=counter.summary(fallback)
    quality.update(angle_coverage=round(len(values)/len(poses),4),
                   signal_coverage=round(signal_frames/len(poses),4),
                   exercise=exercise,source=source,reps=counter.count,review_frames=reviews)
    base.with_suffix(".quality.json").write_text(json.dumps(quality,indent=2))
    performance_report(base,quality)
    return dict(video=path.name,exercise=exercise,reps=counter.count,events=counter.events,
                motions=motion.count if exercise in ("curl","pushup") else None,review_frames=reviews,signal=source,signal_frames=signal_frames,angle_frames=len(values),frames=len(poses),angle_range=[min(values),max(values)] if values else [])

if __name__=="__main__":
    cli=argparse.ArgumentParser()
    cli.add_argument("--video",type=Path)
    cli.add_argument("--exercise",choices=["squat","situp","pushup","curl"])
    cli.add_argument("--reuse",action="store_true")
    args=cli.parse_args()
    if args.video:
        print(analyze(args.video,args.exercise,args.reuse))
    else:
        reports=[]
        for filename,kind in [("test2315.mp4","squat"),("test2021.mp4","situp")]:
            report=analyze(DATA/filename,kind,args.reuse)
            with (DATA/"test.csv").open() as f:
                report["expected"]=next(int(row["count"]) for row in csv.DictReader(f) if row["name"]==filename)
            reports.append(report)
            print(report)
        (OUT/"evaluation.json").write_text(json.dumps(reports,indent=2))

