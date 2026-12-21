# Android 0.16 camera checks

Start the camera, follow the joint and distance cues and wait for green readiness. Tap your shoulder if athlete selection is unclear. Enable live coaching for spoken cues. Review tracked frames and gaps after the set. High coverage can still include a misplaced skeleton.

Final staged assets in Edge using the Lite model and simulated rear camera, one run per public gym fixture. Counts can vary with scheduling. These are separate from [sampled landmark replay](results16.md).

|Fixture|Exercise|Reference|Counted|Tracked frames|
|---|---|---:|---:|---:|
|gym225|Barbell curl|6|6|97%|
|gym113|Seated shoulder press|6|5|81%|
|gym146|Barbell back squat|3|4|100%|

Earlier source runs with the same filter counted 4 shoulder presses and 2 squats. Check for false reversals, missed endpoints and sensitivity to frame timing before treating totals as reliable. Physical Samsung testing is pending.

With the local Beta52 videos, built assets, Edge and playwright-core on NODE_PATH, run from the repository root in PowerShell.

```powershell
foreach ($key in 'gym225','gym113','gym146') {
  .\.venv\Scripts\python.exe mobile/benchmark/press_fixture.py $key
  node mobile/bench-camera.cjs D:/Development/TempoMobile $key
}
```
