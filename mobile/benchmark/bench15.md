# TEMPO 0.15 · Bench press

The bench path uses independent arm cycles with shoulder-relative wrist elevation, a minimum descent, recovery and duplicate suppression. It can follow a visible arm when the other side is occluded. A large gap or identity change discards the partial cycle. Camera and landmark rendering share a snapshot. Low-confidence angles are hidden. Arm visibility is the fraction of processed live frames with a usable arm. It does not measure correctness. The gap count covers interruptions over 450 ms between usable frames.

Select Bench press, position a stationary phone beside the bench at a slight diagonal with the near arm unobstructed and space above the raised bar. Turn Voice on for prompts. When another person is visible, tap your shoulder. Wait for green tracking before the first descent. Move the camera only between attempts. Keep the phone level. A direct overhead view, very tight crop or plates blocking both wrists may cause misses. The optional Full model may reduce frame rate and performed worse on some views. Keep Lite as default.

## Development replay

These are counts on sampled public clips used during tuning. Neither a held-out accuracy estimate nor physical Galaxy testing. Only manually reviewed clear cycles have a reference below. The other moving or cropped recordings are diagnostics only. See gym.json and video05.json for clip sources.

| Clip | Reference | Old Lite | New Lite | New Full |
|---|---:|---:|---:|---:|
| bench_male | 2 | 2 | 2 | 1 |
| bench_wger | 4 | 3 | 4 | 4 |
| gym81 | 5 | 2 | 5 | 4 |
| gym82 | — | 0 | 5 | 3 |
| gym83 | — | 0 | 0 | 0 |
| gym198 | — | 0 | 2 | 3 |
| gym199 | — | 4 | 6 | 6 |

Run python mobile/benchmark/bench15.py then node mobile/benchmark/bench15.mjs. Replay starts from sampled poses, bypassing the live framing check. Run node mobile/bench.test.mjs for synthetic tests. For the WebView asset test, run python mobile/benchmark/press_fixture.py and node mobile/bench-camera.cjs with the same Playwright setup as profile-camera.cjs. This feeds gym81 to a simulated rear-facing stream. Set FULL=1 to use Full. The test saves local diagnostic traces and screenshots in the external tools directory. The phone app does not save video.

The additional build input is [MediaPipe Pose Landmarker Full float16 v1](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task) at D:/Development/GymAI/pose_landmarker_full.task. SHA-256 5134a3aad27a58b93da0088d431f366da362b44e3ccfbe3462b3827a839011b1.
