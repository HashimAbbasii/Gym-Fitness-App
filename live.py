"""Run live.py VIDEO curl|pushup [--headless]. Press Q to exit."""
import argparse, time
from coach import mp, np, cv2, MODEL, Counter, angle, EDGES
from feedback import Cue,draw

def stream(video,exercise,headless,voice=False):
    from voice import Voice
    speaker=Voice() if voice else None
    cap=cv2.VideoCapture(video)
    fps=cap.get(cv2.CAP_PROP_FPS)
    if not cap.isOpened() or not fps:
        raise ValueError(video)
    opts=mp.tasks.vision.PoseLandmarkerOptions(
        base_options=mp.tasks.BaseOptions(model_asset_path=MODEL),
        running_mode=mp.tasks.vision.RunningMode.VIDEO)
    cue=Cue(exercise)
    reps=Counter(exercise)
    side=None
    n=seen=reviews=0
    with mp.tasks.vision.PoseLandmarker.create_from_options(opts) as detector:
        start=time.perf_counter()
        while True:
            tick=time.perf_counter()
            ok,img=cap.read()
            if not ok:
                break
            t=n/fps
            n+=1
            h,w=img.shape[:2]
            im=mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(img,cv2.COLOR_BGR2RGB))
            result=detector.detect_for_video(im,round(t*1000))
            p=np.zeros((33,3))
            if result.pose_landmarks:
                p=np.array([[v.x,v.y,v.visibility] for v in result.pose_landmarks[0]])
            xy=p[:,:2]*[w,h]
            valid=(p[:,2]>.45)&(p[:,:2]>=0).all(1)&(p[:,:2]<=1).all(1)
            arm=np.array([11,13,15])
            if side is None:
                choices=[i for i in (0,1) if valid[arm+i].all()]
                if choices:
                    side=max(choices,key=lambda i:p[arm+i,2].sum())
            ids=arm+(side or 0)
            x=angle(*xy[ids]) if valid[ids].all() else None
            reps.step(t,x)
            seen+=int(x is not None)
            info=cue.update(t,xy,valid,side or 0,angle)
            if speaker:
                key=speaker.choose(t,exercise,info[0],reps.count)
                if key:
                    if headless:
                        print(round(t,2),key)
                    else:
                        speaker.play(key)
            reviews+=int(info[0]=="review")
            height=min(780,round(800*h/w))
            width=round(height*w/h)
            scale=min(800/w,780/h)
            frame=cv2.resize(img,(width,height))
            points=(xy*scale).astype(np.int32)
            for a,b in EDGES:
                if valid[a] and valid[b]:
                    cv2.line(frame,points[a],points[b],(100,230,150),3)
            pad=max(0,800-width)
            frame=cv2.copyMakeBorder(frame,0,96,0,pad,cv2.BORDER_CONSTANT,value=(32,24,17))
            draw(frame,info,points)
            text=f"{exercise.upper()}    REPS {reps.count}    ELBOW "+(f"{x:.0f} deg" if x is not None else "--")
            cv2.putText(frame,text,(24,height+36),0,.7,(255,255,255),2)
            if not headless:
                cv2.imshow("Coach | Q to stop",frame)
                if cv2.waitKey(max(1,round(1000*(1/fps-time.perf_counter()+tick))))==ord("q"):
                    break
        print(video,n,seen,reps.count,reviews,round(n/(time.perf_counter()-start),1),"fps")
    cap.release()
    if not headless:
        cv2.destroyAllWindows()

if __name__=="__main__":
    cli=argparse.ArgumentParser()
    cli.add_argument("video")
    cli.add_argument("exercise",choices=["pushup","curl"])
    cli.add_argument("--headless",action="store_true")
    cli.add_argument("--voice",action="store_true")
    stream(**vars(cli.parse_args()))
