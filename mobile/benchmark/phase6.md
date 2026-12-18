# Phase 6 evaluation, Android 0.7

The 95% whole-video exact count target remains open. These small samples contain repeated locations and people. Manual references are estimates from time-ordered frame sheets. Four of 15 new clips lack reliable totals. No identity annotations or physical phone measurements are available.

| Sample | 0.6 | Candidate | Interpretation |
|---|---:|---:|---|
| [First replay on new recordings](fresh07.md) | 3/11 | 3/11 | Before wrist changes, preserved at commit 82a0402 |
| [Same recordings after tuning](tuned07.md) | 3/11 | 5/11 | In-sample, mean error 1.91 reps |
| [Earlier gym recordings](development07.md) | 6/14 | 6/14 | Training source, mean error fell from 1.57 to 1.43 |
| Earlier reference set | 67/74 | 67/74 | Regression check on existing single-person poses |

The neural network predicts the next angular displacement from five velocity samples. It was fitted to 10,759 overlapping windows from the 26 recordings in gym.json. It is a lag correction inside the counter. Counts still require a complete cycle. It cannot infer an invisible joint or identify a person. Its isolated contribution did not increase exact totals on the first replay.

During a live set tap a visible shoulder to select an athlete. The app pauses on an ambiguous locked match. After prolonged loss, tap the shoulder again. Selection uses geometry and can still drift when athletes overlap. Manual selection was tested with simulated poses. All gym scores use automatic selection.

## Reproduction

Store recordings named by key in D:/AI_Datasets/Beta52 and use the project Python environment. The extractor expects the existing local pose model. Use the frozen first replay commit to reproduce the initial new-clip score.

~~~powershell
python mobile/benchmark/crowd.py mobile/benchmark/gym.json
python mobile/benchmark/crowd.py mobile/benchmark/fresh.json
python mobile/benchmark/train_motion.py
node mobile/test.mjs
node mobile/validate.mjs
node mobile/benchmark/phase6.mjs
node mobile/benchmark/phase6.mjs --fresh
node mobile/benchmark/compare.mjs --check
~~~

The largest unresolved failures include rear-view rows (9% usable frames) and cropped rope pushdowns (36%). The next evaluation needs new recordings with person and rep boundary annotations so identity errors can be separated from missed endpoints.
