"""Sample both models for the bench development replay. No APK assets are modified."""
import json
import crowd

if __name__=='__main__':
    for variant in ('lite','full'):
        crowd.model=f'D:/Development/GymAI/pose_landmarker_{variant}.task'
        for key in ('bench_male','bench_wger','gym81','gym82','gym83','gym198','gym199'):
            out=crowd.root/f'{key}.{variant}.json'
            if out.exists():continue
            clip=crowd.track_video(crowd.root/f'{key}.mp4')
            if clip:out.write_text(json.dumps(clip))
