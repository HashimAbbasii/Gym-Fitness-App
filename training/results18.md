# Multi-angle rep counting experiment 18

The [MM-Fit project](https://mmfit.github.io/) provides workout labels and pose estimates. Downloaded 63 selected files from the official archive to D:/AI_Datasets/MMFit, including 21 CSVs and 42 NumPy pose arrays. Archive CRCs and matching 2D and 3D time indices passed. The 1,460,366 frames include rest periods. The 616 annotated sets span 10 exercises and 6,160 reps. Original RGB, depth and sensor streams were not downloaded.

## Method

Workouts w00–13 provided 406 training sets. Each was projected from 3D onto an image plane at eight rotations around the vertical axis (−75°, −45°, −20°, 0°, 20°, 45°, 75°, 90°). These 3,248 examples simulate views of the same movements. They cannot reproduce another person's occlusion or camera-specific detection errors. Sessions w14–16 provided 93 validation sets. Sessions w17–20 provided 117 test sets. The split is by recording, with no guarantee of unique athletes.

A shared convolutional classifier scores 1–24 cycles from whole-set joint spectra, harmonics and subharmonics. CUDA training ran 60 epochs. Validation selected zero-based epoch 53. Gaussian detrending on original 2D poses was selected on development data. Inference needs a trimmed set and cannot handle no-rep clips. This experiment has not been deployed to Android.

## Results

Exact means matching the entire reference count. MAE is absolute rep error averaged over sets.

|Evaluation|Exact|MAE|
|---|---:|---:|
|Original MM-Fit 2D validation|91/93|0.022|
|Original MM-Fit 2D test|108/117|0.120|
|Same test, always predicting 10|99/117|0.316|
|Same test, reference other than 10|15/18|0.278|
|Test projected −60°|107/117|0.265|
|Test projected 0°|106/117|0.256|
|Test projected +60°|107/117|0.248|

566 of 616 references equal ten. Do not interpret this benchmark as general gym accuracy. All projections reuse the same test sets.

|Wger Lite replay|v0.17 exact / MAE|New classifier|Combined|
|---|---:|---:|---:|
|Development|15/25 · 1.16|12/25 · 1.00|17/25 · 0.76|
|Held out this run|8/14 · 0.86|8/14 · 1.14|8/14 · 0.71|
|Pooled, includes development|23/39 · 1.05|20/39 · 1.05|25/39 · 0.74|

The combined rule accepts a spectral estimate only when the tracker found at least three cycles and the estimate adds two to four reps without exceeding twice the tracker total. Frozen before test scoring in commit 0c6c553. The Wger clips were examined in previous versions. The two extra exact matches are on development data. There is no confirmed increase in held-out gym exact matches. A 95% target requires at least 112/117 original test sets and 14/14 held-out gym clips. Larger unseen gym recordings with varied counts and independently verified rep boundaries are needed.

## Reproduce from repo root

Use the existing Python environment with PyTorch, NumPy and SciPy. The Wger step requires the v0.17 world landmark cache. Re-training overwrites the local checkpoint. Data and weights remain on D outside Git.

```powershell
$py = '.\.venv\Scripts\python.exe'
& $py training/mmfit18.py
node training/gym18.mjs
& $py training/multi18.py
& $py training/eval18.py
& $py training/eval18.py --test
& $py training/check18.py
```

The phase18.pt checkpoint SHA-256 is `5228f2542b67d613b09f66d4bb4aa28eda5df5e496f2dc2b41238ae9c2f50503`. Per-set predictions are in dev18.json and test18.json under the dataset directory.
