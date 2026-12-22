# Online counter 19

[RepCount](https://svip-lab.github.io/dataset/RepCount_dataset) supplies cycle annotations. The videos came from the [RepCountA Lance archive](https://huggingface.co/datasets/lmms-lab-eval/repcounta-lance). Labels came from the RepCount CSVs already cached by poses.py. Data and trained weights stay outside Git in D:/AI_Datasets/Live19. Public download does not establish redistribution rights.

## Coverage

The downloader selects smaller annotated clips within each requested count and official split. The 73 distinct files total 437,595,139 bytes. The 684 labelled repetitions include 465 training reps. Some videos show home, outdoor, cropped or demonstration footage. [Camera view audit](views19.csv) records a visual estimate from a single sampled frame near the second cycle. There were 18 front, 14 side, 25 oblique, 7 rear and 9 unclear views. These are rough image categories, not calibrated camera orientations. Some clips may switch views. Subject or location overlap is possible.

|Reference|Train|Validation|Test|Test exact|
|---|---:|---:|---:|---:|
|5|12|5|5|4/5|
|8|12|3|5|3/5|
|12|12|2|3|0/3|
|15|11|1|2|0/2|

## Online inference

At 10 samples per second, extract motion and frame similarity at 32 past lags. A causal convolution network consumes up to 31 feature vectors, estimates fractional repetitions and accumulates them. Training used 180 epochs on CUDA and selected by validation MAE. Neither the full duration nor the target count is passed to inference. This experimental counter sees the entire image, including bystanders and camera motion. It does not use the pose cache or distinguish participants. Start a new Counter for each set. A low-motion gate suppresses stationary input. Synthetic idle checks passed at 0, 2 and 5 gray-level noise standard deviations over 30 seconds. Those checks do not guarantee correct rest detection.

|Frame-by-frame replay|Exact|Within one|Mean absolute error|
|---|---:|---:|---:|
|Validation|3/11|8/11|1.36|
|RepCount test|7/15|7/15|1.80|
|Wger cross-check|3/14|8/14|1.79|

Only 52 of 108 predicted events matched the 131 test endpoints within 500 ms using one-to-one matching. The model can reach the correct final total at the wrong times. All five longer test sets were undercounted. Processing per sampled frame took 3.84 ms median and 14.53 ms at p95 on this PC, excluding decoding and camera I/O. That is compute time, not the time from completing a rep until the display updates. No physical camera or Android test was performed. Wger was previously inspected in earlier experiments and is not a new blind benchmark. Keep the existing phone tracker.

## Run from repo root

```powershell
$py = '.\.venv\Scripts\python.exe'
& $py training/run19.py D:/AI_Datasets/Live19/test2025.mp4
```

For an optional PC webcam, replace the file argument with `--camera`. Stop with Ctrl+C. For local files the first number is the frame index. For the camera it is elapsed seconds.

To reproduce using the existing Tempo07 index, labels and Wger files, run the following. Training overwrites counter19.pt. Scores include event frame indices.

```powershell
& $py training/fetch19.py
& $py training/stream19.py
& $py training/live19.py
& $py training/eval19.py
& $py training/check19.py
```

The optional views19.py pass stores two-person pose traces at approximately 8 Hz. It uses the existing local Lite model.
