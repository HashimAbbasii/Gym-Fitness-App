# Computer Vision 2.0 matched-frame replay

Each cell shows whole-clip exact matches and mean absolute error in reps. The primary rows use the [reviewed Wger counts](README.md) for blind120 and blind138. Original labels are retained for comparison. The same clips informed the PC review rules. This is a development benchmark.

|Group|Clips|Full|YOLO11n Pose|Full with depth counting|PC combined|
|---|---:|---:|---:|---:|---:|
|All reviewed|42|25 / 1.31|25 / 1.14|25 / 1.40|30 / 0.60|
|All original|42|24 / 1.40|26 / 1.14|26 / 1.36|30 / 0.64|
|gym|23|12 / 1.17|13 / 0.96|12 / 1.30|16 / 0.35|
|demo|13|13 / 0.00|12 / 0.08|13 / 0.00|13 / 0.00|
|repcount|6|0 / 4.67|0 / 4.17|0 / 4.83|1 / 2.83|
|Gym original|23|11 / 1.35|14 / 0.96|13 / 1.22|16 / 0.43|
|Bench press|2|1 / 2.00|1 / 0.50|1 / 2.00|1 / 0.50|
|Squat|4|4 / 0.00|3 / 0.25|4 / 0.00|4 / 0.00|
|Push-up|6|0 / 4.67|0 / 4.17|0 / 4.83|1 / 2.83|
|Bicep curl|3|2 / 1.33|3 / 0.00|2 / 1.33|3 / 0.00|
|Shoulder press|13|10 / 0.23|8 / 1.08|10 / 0.46|11 / 0.15|
|Lateral raise|2|2 / 0.00|2 / 0.00|2 / 0.00|2 / 0.00|
|Lat pulldown|2|1 / 0.50|0 / 2.50|1 / 0.50|1 / 0.50|
|Deadlift|1|1 / 0.00|1 / 0.00|1 / 0.00|1 / 0.00|
|Triceps pushdown|7|2 / 2.14|5 / 0.29|2 / 2.14|4 / 0.57|
|Lunge|2|2 / 0.00|2 / 0.00|2 / 0.00|2 / 0.00|

## Interpretation

The same 4296 timestamps were used for both detectors. Usable movement samples covered 83.7% of frames with Full and 86.7% with YOLO. Coverage does not verify joint placement or identity. No per-person ground truth or measured 3D joint angles are available. Manual lock was tested with synthetic crossings. The automatic selection benchmark did not simulate user taps.

MediaPipe Full ran on CPU with three parallel video workers. YOLO11n Pose ran on the RTX 2060 SUPER. Median and p95 measured processing milliseconds per frame excluding each first sample were 131.2 / 209.4 and 32.8 / 63.9 respectively. Concurrent workloads, different backends and scheduling prevent a hardware-neutral speed comparison. These are PC timings.

The PC combined review checks coverage and count agreement with depth. For push-ups it takes the median of positive elbow and shoulder estimates. No clips were removed for weak detections. This review requires the completed set. Android 0.21 keeps MediaPipe Lite and Full options, uses filtered world angles for display and keeps projected counts. It does not ship YOLO. The bench counter uses wrist displacement. The depth column does not change bench counting.

The 13 demo clips include one deadlift GIF. No separate Wger push-up, lateral raise, deadlift or lunge sample was available. The six RepCount push-ups include cropped and edited footage. At least 22/23 gym clips or 40/42 overall must match for 95%. The current results are below that target.

## Reproduction

Use the existing Beta52 and Live19 caches, the local pose_landmarker_full.task, and yolo11n-pose.pt from the Ultralytics assets v8.3.0 release in D:/AI_Datasets/CV21. Use the project Python environment with CUDA, MediaPipe and ultralytics 8.3.230. The installed comparison dependencies are isolated under CV21/lib and CV21/deps. The extractor reuses cached results.

```powershell
& .\.venv\Scripts\python.exe training/poses21.py full
& .\.venv\Scripts\python.exe training/poses21.py yolo
node training/compare21.mjs
node training/report21.mjs
node mobile/vision21.test.mjs
```

|Clip|Exercise|Original|Reviewed|Full|YOLO|Depth|Combined|
|---|---|---:|---:|---:|---:|---:|---:|
|press_male|Shoulder press|2|2|2|2|2|2|
|lateral_male|Lateral raise|3|3|3|3|3|3|
|lunge_male|Lunge|3|3|3|3|3|3|
|pushdown_male|Triceps pushdown|3|3|3|3|3|3|
|seat_press_male|Shoulder press|2|2|2|2|2|2|
|back_squat_male|Squat|2|2|2|2|2|2|
|press_female|Shoulder press|2|2|2|2|2|2|
|lateral_female|Lateral raise|2|2|2|2|2|2|
|lunge_female|Lunge|3|3|3|3|3|3|
|pushdown_female|Triceps pushdown|3|3|3|3|3|3|
|seat_press_female|Shoulder press|3|3|3|3|3|3|
|back_squat_female|Squat|2|2|2|1|2|2|
|bench_wger|Bench press|4|4|4|4|4|4|
|seat_press_wger|Shoulder press|6|6|6|6|6|6|
|back_squat_wger|Squat|5|5|5|5|5|5|
|pushdown_wger|Triceps pushdown|6|6|3|6|3|6|
|pulldown_wger|Lat pulldown|5|5|5|1|5|5|
|deadlift_sl|Deadlift|1|1|1|1|1|1|
|gym112|Shoulder press|4|4|3|4|4|4|
|gym113|Shoulder press|6|6|6|8|6|6|
|gym114|Shoulder press|3|3|3|2|3|3|
|gym146|Squat|3|3|3|3|3|3|
|gym175|Triceps pushdown|7|7|5|7|5|5|
|gym189|Shoulder press|10|10|9|1|8|9|
|fresh136|Triceps pushdown|5|5|4|4|4|4|
|fresh118|Shoulder press|4|4|4|4|4|4|
|fresh137|Triceps pushdown|4|4|2|4|2|4|
|blind120|Shoulder press|4|7|7|6|4|7|
|blind138|Triceps pushdown|9|8|1|9|1|9|
|blind84|Bench press|4|4|0|3|0|3|
|blind103|Lat pulldown|4|4|3|3|3|3|
|blind115|Shoulder press|5|5|5|5|5|5|
|blind116|Shoulder press|5|5|6|6|6|6|
|blind133|Bicep curl|4|4|4|4|4|4|
|blind134|Bicep curl|4|4|0|4|0|4|
|blind174|Bicep curl|4|4|4|4|4|4|
|val890|Push-up|5|5|0|1|0|2|
|stu10_41|Push-up|8|8|7|5|6|9|
|stu4_48|Push-up|8|8|10|7|10|8|
|stu1_49|Push-up|15|15|5|5|5|5|
|train2748|Push-up|5|5|0|3|0|7|
|train2711|Push-up|5|5|0|0|0|4|
