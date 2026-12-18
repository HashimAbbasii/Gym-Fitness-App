# Real gym replays after tuning on the original test clips

Manual estimates from sampled video. Test indicates the original split. These results are now in-sample. See [first replay](gym06.md) for the untouched test. Other clips of the same people and gym may exist in earlier data. A matching total does not verify individual rep timing or athlete identity.

Both columns use the same two-pose MediaPipe recording at about 8 fps. First uses the 0.5 rules on the first pose. Tracked uses the new selector and counter. This isolates counting changes from detector settings.

| Group | Clips scored | First exact | Tracked exact | Tracked mean absolute error |
|---|---:|---:|---:|---:|
| Test | 10 | 1 | 3 | 1.60 |
| Test with others visible | 10 | 1 | 3 | 1.60 |
| Test with cropping | 9 | 1 | 3 | 1.67 |
| side test | 5 | 1 | 2 | 0.80 |
| front test | 1 | 0 | 1 | 0.00 |
| moving test | 3 | 0 | 0 | 2.67 |
| mixed test | 1 | 0 | 0 | 4.00 |
| Development | 4 | 2 | 3 | 1.50 |

Groups overlap. Cropping includes partial visibility during part of a clip. A dash means there is no reliable reference. Two poses can include reflections or false detections. Valid is the percentage of frames with usable exercise landmarks, including estimates.

| Wger clip | Exercise | Split | View | Others | Cropped | Reference | First | Tracked | Valid % | Two poses (frames) | Second selected (frames) |
|---|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| [gym81](https://wger.de/media/exercise-video/73/47859f3d-7cba-4faf-8ce5-62508fa97e20.MP4) | bench | dev | moving | no | yes | - | 2 | 2 | 69 | 0 | 0 |
| [gym82](https://wger.de/media/exercise-video/73/b773db70-143e-4957-bafd-16f9f06b0924.MP4) | bench | dev | moving | no | yes | - | 0 | 0 | 76 | 0 | 0 |
| [gym83](https://wger.de/media/exercise-video/73/636fc5a2-b156-4de7-9c1a-6f9ff8a74ccb.MP4) | bench | dev | side | no | no | - | 0 | 0 | 93 | 0 | 0 |
| [gym106](https://wger.de/media/exercise-video/1117/b81d062c-e1ce-461d-8c1e-c7761e97a14d.mp4) | cable_row | dev | moving | no | no | - | 9 | 9 | 100 | 0 | 0 |
| [gym108](https://wger.de/media/exercise-video/1726/5225e2d2-7491-46d6-8fe4-935dadee9342.mp4) | straight_pull | dev | side | no | no | - | 1 | 3 | 100 | 0 | 0 |
| [gym109](https://wger.de/media/exercise-video/1726/ab84fb49-1811-4fb4-a1bb-e13dd25d3d01.mp4) | straight_pull | dev | moving | no | no | - | 0 | 2 | 99 | 3 | 0 |
| [gym112](https://wger.de/media/exercise-video/567/73530bff-ee9d-4334-b62a-c91ba8357f0e.mp4) | seat_press | test | front | yes | yes | 4 | 3 | 4 | 100 | 15 | 0 |
| [gym113](https://wger.de/media/exercise-video/567/2f18950d-186f-463d-9dcf-9b9d09fb9ec2.mp4) | seat_press | test | moving | yes | yes | 6 | 3 | 4 | 61 | 11 | 0 |
| [gym114](https://wger.de/media/exercise-video/567/f8d771f9-492f-4743-a45d-747a3ef735ae.mp4) | seat_press | test | side | yes | yes | 3 | 3 | 3 | 84 | 0 | 0 |
| [gym131](https://wger.de/media/exercise-video/91/116bd377-03f1-4cbb-b766-0e7b71fedc77.mp4) | barcurl | test | side | yes | yes | 6 | 2 | 5 | 87 | 0 | 0 |
| [gym146](https://wger.de/media/exercise-video/615/4a49b327-60a9-4e14-838f-42146a0f8c47.mp4) | back_squat | dev | front | no | no | 3 | 3 | 3 | 98 | 0 | 0 |
| [gym147](https://wger.de/media/exercise-video/615/85da86e9-0b89-49dc-b0ba-d7e19c9b6544.mp4) | back_squat | dev | moving | no | yes | - | 4 | 4 | 65 | 11 | 4 |
| [gym175](https://wger.de/media/exercise-video/660/be6eded8-0bbb-4590-8240-07fc3f1fee36.MP4) | pushdown | test | side | yes | yes | 7 | 6 | 5 | 84 | 93 | 0 |
| [gym177](https://wger.de/media/exercise-video/615/dbc67ee7-f6a1-4805-acc4-3303365fa72d.mp4) | back_squat | dev | moving | no | yes | - | 5 | 5 | 85 | 1 | 0 |
| [gym181](https://wger.de/media/exercise-video/507/7dbdf3ed-cd14-4a1a-8906-3f8bde7b87f1.mp4) | rdl | dev | front | no | no | - | 3 | 3 | 100 | 0 | 0 |
| [gym182](https://wger.de/media/exercise-video/507/d665fe2c-ffc7-4479-af26-39a579593fa2.mp4) | rdl | dev | moving | no | yes | - | 3 | 2 | 84 | 1 | 0 |
| [gym189](https://wger.de/media/exercise-video/567/ef747529-03d3-4cf1-8054-681b6913df44.mp4) | seat_press | test | moving | yes | yes | 10 | 7 | 6 | 93 | 182 | 0 |
| [gym198](https://wger.de/media/exercise-video/73/332ccc3a-dd4d-4f75-b8b3-ef9dac393f66.mp4) | bench | dev | moving | no | yes | - | 1 | 0 | 41 | 6 | 3 |
| [gym199](https://wger.de/media/exercise-video/73/cecd0535-c81e-4b13-a3bf-a54aeb6e784f.mp4) | bench | dev | moving | no | yes | - | 4 | 4 | 64 | 0 | 0 |
| [gym225](https://wger.de/media/exercise-video/91/0a3abb12-a716-490b-94b9-990cd7fc62a0.mp4) | barcurl | test | side | yes | no | 6 | 4 | 5 | 96 | 75 | 0 |
| [gym229](https://wger.de/media/exercise-video/465/e514eea3-7d8a-4e97-a3c1-0557854cfe1c.mp4) | preacher | test | moving | yes | yes | 5 | 1 | 3 | 93 | 32 | 0 |
| [gym230](https://wger.de/media/exercise-video/465/994a909a-8780-4685-a131-d40075b010bf.mp4) | preacher | test | side | yes | yes | 5 | 3 | 5 | 97 | 0 | 0 |
| [gym236](https://wger.de/media/exercise-video/245/aa9632d2-91b1-4d6a-a07e-926a312a93c6.mp4) | skull | test | mixed | yes | yes | 9 | 2 | 5 | 74 | 24 | 8 |
| [gym248](https://wger.de/media/exercise-video/655/da2fafdb-4925-4d70-87f4-55b9161e7423.mp4) | kickback | dev | side | yes | yes | 6 | 0 | 0 | 95 | 0 | 0 |
| [gym249](https://wger.de/media/exercise-video/655/ccc244f4-5963-40f0-9135-b215c3b173cb.mp4) | kickback | dev | side | yes | no | 4 | 4 | 4 | 100 | 0 | 0 |
| [gym250](https://wger.de/media/exercise-video/655/349223a2-995e-48f4-bb96-d530c0f24022.mp4) | kickback | dev | side | yes | yes | 5 | 0 | 5 | 100 | 0 | 0 |

Reproduce with the MP4s named by key in D:/AI_Datasets/Beta52. Run python mobile/benchmark/crowd.py mobile/benchmark/gym.json then node mobile/benchmark/gym.mjs --test. Run node mobile/benchmark/compare.mjs --check for prior counter regression checks.
