# Online skeleton and motion fusion

This is a PC experiment. It uses the v0.17 skeleton phase tracker and the trained v0.19 video density model. No weights were retrained. The fusion rules combine past joint reversals, tracking coverage, accumulated video evidence and recent repetition intervals. Missing a turn can result in a delayed correction. Estimated totals can jump and cannot decrease. Do not use this as a timing or form verdict.

## Evidence

Exact matches compare the final integer count with the supplied whole-clip reference. MAE is in reps per clip. Video and pose are synchronized at pose timestamps. The final fraction of a second after the last pose is omitted for both comparisons.

|Group|Clips|Video exact|Fused exact|Video MAE|Fused MAE|
|---|---:|---:|---:|---:|---:|
|RepCount train|47|11|13|1.64|1.49|
|RepCount validation|11|3|4|1.36|1.00|
|RepCount prior test|15|7|11|1.80|0.40|
|Extra 12-rep clips after tuning|5|0|2|2.00|0.60|
|Wger pooled|39|7|25|1.87|0.67|

The Wger skeleton-only baseline reached 23/39 with MAE 1.05. The earlier offline v0.18 experiment also reached 25/39. The new streaming result is 64.1%. The target of at least 38/39 was not met. No physical Android or sustained webcam throughput measurement was made.

All five longer clips from the former RepCount test set were inspected during tuning. Their previous video-only counts were 9, 10, 8, 7 and 11. Fused counts were 12, 12, 12, 15 and 15. This is regression coverage. On five additional 12-rep clips unused at commit fffe97c the initial results were 11, 13, 9, 14 and 10. Subsequent inspection and tuning gave 11, 13, 12, 13 and 12. These five are now development clips as well. One bench-labelled clip shows upright pressing and contains a zero-length annotation. Two outdoor pull-up clips include bystanders. No reference counts were changed.

Across all 36 long clips including training, undercounts declined from 24 to 12, exact matches rose from 8 to 17 and overcounts rose from 4 to 7. Wger was also inspected. These results do not establish accuracy on new users.

## Running locally

Use the existing environment, D drive pose model and Live19/counter19.pt. Node is needed for the skeleton tracker. A separate invocation starts a fresh set. The two raw-file smoke tests returned 15 and 12 reps respectively.

```powershell
$py = '.\.venv\Scripts\python.exe'
& $py training/live20.py jack --video D:/AI_Datasets/Live19/stu7_30.mp4
& $py training/live20.py squat --video D:/AI_Datasets/Live19/stu5_66.mp4
```

For optional PC camera input use the exercise ID and --camera. The app APK is unchanged. The runner assumes one main athlete and does not accept tap selection. Camera motion and bystanders can still produce false video counts.

To reproduce the comparison use the existing RepCountA, Wger and MMFit caches from runs 17–19.

```powershell
& $py training/extra20.py
& $py training/cache20.py
node training/replay20.mjs --extra --details
node training/fusion20.test.mjs
```

Per-clip results are saved in D:/AI_Datasets/Live19/results20.json. Cached predictions assume the same checkpoint and input files.
