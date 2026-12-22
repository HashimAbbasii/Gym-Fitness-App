# TEMPO 0.17 temporal inference and camera checks

Run from the repo root with the existing Beta52 demos, comparison05.json and gym video cache on D. The export overwrites phaseWeights.mjs.

```powershell
.\.venv\Scripts\python.exe training/phase17.py
.\.venv\Scripts\python.exe mobile/benchmark/world17.py
node mobile/benchmark/replay17.mjs --blind
node mobile/phase.test.mjs
```

The causal convolution model learns normalized phase from 95 demo trajectories and synthetic cycles, with noise, projection compression and bias. Training ran 1,200 AdamW steps on CUDA. Its target is a movement proxy derived from the most variable coordinate. The network assists endpoint detection in a state machine. It has no direct supervision for joint locations or correct exercise form. Bench retains its specialized counter.

[Replay report](../mobile/benchmark/results17.md) compares the same sampled frames to commit 7d47240. Of 56 Wger clips, 39 have counts. The 25 labelled gym and fresh clips informed endpoint thresholds and the decision to reserve depth correction for display. The blind group was scored after those decisions and was already seen in prior releases. No group establishes performance on new users. The target of 95% whole-clip exact match would require at least 38/39. Actual 23/39.

## Camera check

One Edge fake rear-camera run per fixture on final staged assets with Lite. Run node mobile/bench-camera.cjs D:/Development/TempoMobile gym225 and substitute the other keys. Browser timing and frame loss affect the result.

|Fixture|Reference|Replay|Camera|Tracked frames|
|---|---:|---:|---:|---:|
|gym225 barbell curl|6|6|5|97%|
|gym113 seated shoulder press|6|6|5|87%|
|gym146 back squat|3|3|3|100%|

The profile-camera test checks offline voice routing, rate controls and live cues with a mock bridge. Physical Samsung audio and tracking are unverified. Device voice requires an installed offline English voice and falls back to bundled speech. No anatomical ground truth was available to quantify overlay error.
