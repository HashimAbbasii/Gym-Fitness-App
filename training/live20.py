"""Run one selected exercise from a video file or explicit PC camera input."""
from run19 import Counter,load
from pathlib import Path
import mediapipe as mp,cv2,json,subprocess,argparse,time

def run(move,source):
    video=Counter(load())
    cap=cv2.VideoCapture(source)
    if not cap.isOpened():raise ValueError(source)
    live=isinstance(source,int)
    fps=cap.get(5) or 30
    stride=max(1,round(fps/8))
    opt=mp.tasks.vision.PoseLandmarkerOptions(base_options=mp.tasks.BaseOptions(
        model_asset_path='D:/Development/GymAI/pose_landmarker_lite.task'),
        running_mode=mp.tasks.vision.RunningMode.VIDEO,num_poses=2)
    bridge=Path(__file__).with_name('bridge20.mjs')
    try:
        with mp.tasks.vision.PoseLandmarker.create_from_options(opt) as pose, subprocess.Popen(
                ['node',str(bridge),move],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True) as node:
            start=time.monotonic()
            n=next_video=next_pose=last=used=0
            try:
                while cap.grab():
                    t=(time.monotonic()-start)*1000 if live else n*1000/fps
                    need_pose=t>=next_pose if live else n%stride==0
                    need_video=t>=next_video
                    n+=1
                    if not need_pose and not need_video:continue
                    ok,image=cap.retrieve()
                    if not ok:break
                    if need_video:
                        video.step(image)
                        next_video=max(t,next_video+100)
                    if not need_pose:continue
                    next_pose=max(t,next_pose+125)
                    h,w=image.shape[:2]
                    small=cv2.resize(image,(round(w*512/max(w,h)),round(h*512/max(w,h))))
                    rgb=mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(small,cv2.COLOR_BGR2RGB))
                    bodies=pose.detect_for_video(rgb,round(t)).pose_landmarks
                    pts=[[[round(p.x,4),round(p.y,4),round(p.visibility,3)] for p in person] for person in bodies]
                    print(json.dumps([round(t),pts,w,h,video.total-used]),file=node.stdin,flush=True)
                    used=video.total
                    result=json.loads(node.stdout.readline())
                    if result['count']!=last:
                        last=result['count']
                        print(round(t/1000,2),'s',last,'reps',flush=True)
            finally:
                node.stdin.close()
            print('Estimated reps',last)
    finally:cap.release()

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('exercise')
    group=parser.add_mutually_exclusive_group(required=True)
    group.add_argument('--video')
    group.add_argument('--camera',action='store_true')
    args=parser.parse_args()
    run(args.exercise,0 if args.camera else args.video)
