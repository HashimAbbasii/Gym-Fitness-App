# Offline pose prototype

Open Start-AI.cmd and run python coach.py. Use --reuse to render from cached
landmarks. Run python coach.py --video "D:\clips\example.mp4" --exercise squat
for your own clip. Use unique file stems because repeat analysis replaces outputs.
For offline auto selection omit --exercise. Use a manual override when uncertain.
Use a fixed camera and a single person in side view with all joints visible.

Data in D:\AI_Datasets\RepCount comes from the EveryShotCounts repository:
https://github.com/sinhasaptarshi/EveryShotCounts/tree/main/data
(test2315.mp4, test2021.mp4), labels in datasets/repcount/test_with_fps.csv
saved as test.csv. Evaluation only. Commercial rights not verified.

Results are silent MP4 overlays, CSV per frame, NumPy arrays [frame,33,(x,y,visibility)]
with zero rows for missed poses, and evaluation.json for the two samples.
Angles are 2D interior angles in degrees on the most visible side.
Blank fields mean missing landmarks. No form or safety assessment.
Squats with poor knee coverage use normalized shoulder height if travel is large
enough. This assumes a stationary view and may count camera movement.
Full-clip side selection and percentiles require offline processing.
These clips informed development. Counts are not an independent accuracy estimate.

## ExercisePilot
Run python pilot.py, then python verify_feedback.py. For streaming playback use
python live.py D:\AI_Datasets\ExercisePilot\curl_A.mp4 curl
or python live.py D:\AI_Datasets\ExercisePilot\pushup_A.mp4 pushup
Add --headless for throughput. Streaming locks the first visible arm, unlike batch.
Samples from DataGod9000/AI-Bicep-Curls-Trainer and LaCodeXman/Pushup-form-analysis
are mapped in D:\AI_Datasets\ExercisePilot\sources.txt. Exclude pushup_B (duplicate).
Manual review at about 4 fps suggests 3 curl_A cycles, roughly 14 curl_B attempts
and about 10 pushup dips including cut edges. Not verified labels.
REPS uses the original elbow thresholds. MOVES is a wider 110/140 degree cycle
counter added after inspecting clips. Neither certifies form. A red ring indicates
at least 0.3 s of apparent upper arm deviation from torso or body line deviation
of 30 degrees or more. Green means under 20 degrees. These are unvalidated
2D heuristics and are sensitive to camera perspective. Amber includes unknowns.

## Cycle review
Run python -m unittest test_cycles, then python coach.py --reuse and python pilot.py.
Each output video has a matching .quality.json. Coverage is a fraction of frames.
A partial cycle leaves the open position, crosses the midpoint between angle
thresholds and returns after at least 0.3 s without reaching the bent threshold.
A gap over 0.45 s cancels a pending cycle. Shorter dropouts can be bridged.
An attempt still open at clip end is reported separately. Durations cover
threshold crossings only. For shoulder estimates the minimum is normalized
height, not degrees. Partial totals are suppressed in that mode.
These thresholds describe observed movement and cannot certify correct form.

## Post-set movement report
Each batch run writes .performance.json beside the quality report. Example from Start-AI.cmd:

    python performance.py D:\AI_Datasets\ExercisePilot\results\pushup_A.quality.json --kg 0 --rir 2 --pain no

Use your own inputs for your own set. kg means external load (0 for bodyweight).
RIR is the number of extra reps you think you could do. Optional --lighter gives
an available lower load in the same units. Use --deliberate for intentional tempo.
Personal inputs print to console only. No automatic increase or inferred equipment.
Run python -m unittest test_cycles test_performance to check synthetic cases.

The measured segment starts at the counter midpoint and ends at extension.
Speed is angular excursion through the turning point divided by elapsed seconds.
It is not bar speed. The first three median and final two speeds are compared
within one uninterrupted set. Both final speeds must drop at least 15%.
Requires five complete reps, angle coverage >=90%, comparable spans (+/-20%),
no partial cycles, gaps, or review flags in the measured windows.
These are prototype heuristics. Split sets before analysis. Rest, camera motion
and tempo changes can confound results. No fatigue or load labels were available.

## Automatic offline recognition and optional English speech

    python coach.py --video D:\AI_Datasets\Recognition\f.mp4
    python validate_recognition.py
    python live.py D:\AI_Datasets\ExercisePilot\curl_B.mp4 curl --voice

Offline mode uses one pose sequence and expects one exercise per clip.
Unknown results request an explicit exercise. A single match can still be wrong.
The six local clips and sources.txt live in D:\AI_Datasets\Recognition.
Validation compares manually reviewed exercise types only. The two squat clips
yielded one correct match and one abstention, both push-ups and one curl matched.
The edited montage was rejected separately. No new sit-up or reference rep counts.
Do not redistribute these samples without checking permissions.
Run build_voice.ps1 with Windows PowerShell to regenerate the local WAVs.
Live playback needs curl or pushup selected. Add --headless to log cues silently.
The five-second cooldown applies across all cue types.

## Tempo dashboard
Open Dashboard.cmd on the configured Windows PC. This starts trainer.py
on http://127.0.0.1:8741 or opens the running dashboard. Close the server
process to stop it. The five demo videos and reports live on D outside Git.
Use a modern Chromium browser. Choose a demo or upload a single H.264 MP4
(maximum 80 MiB, 60 seconds, 1080p, 3600 frames). One analysis runs at a time.
The temporary copy is removed after processing. Selecting another demo leaves
the uploaded session. Playback is synchronized to precomputed poses.
The ring shows progress through the recorded set. Summary values describe the
entire clip. Click the angle plot or a speed bar to seek. Voice is optional
and uses browser speech synthesis. Reduced motion disables autoplay and
decorative animations. There is no webcam capture or mobile build here.
