# Offline rep counting on D drive

The 95% exact-total target is open. This is a PC model for one trimmed set at a time. It does not change live Android inference. A review flag indicates disagreement, not a calibrated probability. In the first evaluation 14 of 15 scored clips triggered review.

## Results

| Run | Exact totals | Mean absolute error |
|---|---:|---:|
| Mobile 0.7 rules on original labels | 5/15 | 2.07 |
| [Frozen offline model, first test](results.md) | 9/15 | 0.93 |
| Same offline predictions after reference review | 10/15 | 0.67 |
| Experimental stabilized mode on reviewed data | 11/15 | 0.40 |

Each row uses the same 15 clips. Six additional clips were run without reliable count references. A second manual review using 60 samples per video revised blind120 from 4 to 7 and blind138 from 9 to 8. The first scores still use the original annotations. These references are estimates and the later rows are exploratory. The sets can include similar athletes or environments. No independent 95% result has been demonstrated.

## Training and sources

- [RepCount skeleton annotations](https://github.com/DanielC-MST/RepCount-Using-Skeleton-Information/tree/main/RepCount_pose) downloaded to D:/AI_Datasets/Tempo07. There are 5,585 labeled poses from 484 source names. 477 have both endpoints. The seven-layer dilated temporal convolutional network was pretrained on interpolated sequences from 429 pairs with 48 pairs reserved for synthetic validation. It learns a density whose sum predicts repetitions.
- Fine-tuning used 84 real clips and 15 validation clips. Validation MAE was best at epoch zero. The selected counter.pt therefore retains the pretrained weights. Pose and appearance aggregation scored 13/15 on this small validation set. Synthetic and validation scores do not measure gym generalization.
- [21 wger clips](blind.json) totaling 196,242,571 bytes were saved separately in D:/AI_Datasets/Beta52. They were excluded from training. Public availability does not establish redistribution rights.
- The optional [RepCountA raw video package](https://huggingface.co/datasets/lmms-lab-eval/repcounta-lance) was not downloaded in full. The full-file transfers stalled. The optional download.py supports ranged retries and checksum verification. These blobs are not inputs to this run.

## Use

From the repository root using the project virtual environment, run the following commands. The second mode is experimental. Both accept an optional --pose path to an existing MediaPipe track.

~~~powershell
.\.venv\Scripts\python.exe training/count.py D:/AI_Datasets/Beta52/blind164.mp4
.\.venv\Scripts\python.exe training/count.py D:/AI_Datasets/Beta52/blind103.mp4 --stabilized
~~~

The model expects the local pose_landmarker_lite.task at D:/Development/GymAI and the PyTorch checkpoint at D:/AI_Datasets/Tempo07/counter.pt. Training uses CUDA when available. Running density.py or real.py replaces the local checkpoint for that stage.

## Replay

Run training/poses.py and training/gym_download.py with Python to restore the new inputs. Earlier local benchmark clips and tracks are also needed for fine-tuning. Generate comparison05.json with node mobile/benchmark/compare.mjs --v05. Run mobile/benchmark/crowd.py training/blind.json with Python for new tracks. Then run training/density.py, training/real.py and training/video.py in order. Run training/validate.py, training/evaluate.py and training/stabilize.py for the three evaluations. Run node training/baseline.mjs for the mobile comparison. The original frozen evaluation is also preserved in commit a99cb93.
