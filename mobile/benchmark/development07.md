# Development recordings

Whole-clip totals with manual estimates. Input comes from two-pose sampling at about 8 fps. Coverage measures usable landmarks, not identity accuracy. Recordings may share athletes, locations and equipment. Unscored clips remain in the table.

| Version | Exact totals | Mean absolute error |
|---|---:|---:|
| before | 6/14 | 1.57 |
| track | 6/14 | 1.57 |
| after | 6/14 | 1.43 |

Before uses 0.6. Track adds velocity prediction. After also enables the temporal model and wrist elevation fallback.

| Clip | Preset | Reference | Before | Track | After | Coverage % | Note |
|---|---|---:|---:|---:|---:|---:|---|
| [gym81](https://wger.de/media/exercise-video/73/47859f3d-7cba-4faf-8ce5-62508fa97e20.MP4) | bench | - | 2 | 2 | 2 | 69 |  |
| [gym82](https://wger.de/media/exercise-video/73/b773db70-143e-4957-bafd-16f9f06b0924.MP4) | bench | - | 0 | 0 | 0 | 76 |  |
| [gym83](https://wger.de/media/exercise-video/73/636fc5a2-b156-4de7-9c1a-6f9ff8a74ccb.MP4) | bench | - | 0 | 0 | 0 | 93 |  |
| [gym106](https://wger.de/media/exercise-video/1117/b81d062c-e1ce-461d-8c1e-c7761e97a14d.mp4) | cable_row | - | 9 | 9 | 9 | 100 |  |
| [gym108](https://wger.de/media/exercise-video/1726/5225e2d2-7491-46d6-8fe4-935dadee9342.mp4) | straight_pull | - | 3 | 3 | 3 | 100 |  |
| [gym109](https://wger.de/media/exercise-video/1726/ab84fb49-1811-4fb4-a1bb-e13dd25d3d01.mp4) | straight_pull | - | 2 | 2 | 3 | 99 |  |
| [gym112](https://wger.de/media/exercise-video/567/73530bff-ee9d-4334-b62a-c91ba8357f0e.mp4) | seat_press | 4 | 4 | 4 | 4 | 100 |  |
| [gym113](https://wger.de/media/exercise-video/567/2f18950d-186f-463d-9dcf-9b9d09fb9ec2.mp4) | seat_press | 6 | 4 | 4 | 5 | 61 |  |
| [gym114](https://wger.de/media/exercise-video/567/f8d771f9-492f-4743-a45d-747a3ef735ae.mp4) | seat_press | 3 | 3 | 3 | 3 | 84 |  |
| [gym131](https://wger.de/media/exercise-video/91/116bd377-03f1-4cbb-b766-0e7b71fedc77.mp4) | barcurl | 6 | 5 | 5 | 5 | 87 |  |
| [gym146](https://wger.de/media/exercise-video/615/4a49b327-60a9-4e14-838f-42146a0f8c47.mp4) | back_squat | 3 | 3 | 3 | 3 | 98 |  |
| [gym147](https://wger.de/media/exercise-video/615/85da86e9-0b89-49dc-b0ba-d7e19c9b6544.mp4) | back_squat | - | 4 | 4 | 4 | 65 |  |
| [gym175](https://wger.de/media/exercise-video/660/be6eded8-0bbb-4590-8240-07fc3f1fee36.MP4) | pushdown | 7 | 5 | 5 | 5 | 84 |  |
| [gym177](https://wger.de/media/exercise-video/615/dbc67ee7-f6a1-4805-acc4-3303365fa72d.mp4) | back_squat | - | 5 | 5 | 5 | 85 |  |
| [gym181](https://wger.de/media/exercise-video/507/7dbdf3ed-cd14-4a1a-8906-3f8bde7b87f1.mp4) | rdl | - | 3 | 3 | 3 | 100 |  |
| [gym182](https://wger.de/media/exercise-video/507/d665fe2c-ffc7-4479-af26-39a579593fa2.mp4) | rdl | - | 2 | 2 | 2 | 84 |  |
| [gym189](https://wger.de/media/exercise-video/567/ef747529-03d3-4cf1-8054-681b6913df44.mp4) | seat_press | 10 | 6 | 6 | 6 | 93 |  |
| [gym198](https://wger.de/media/exercise-video/73/332ccc3a-dd4d-4f75-b8b3-ef9dac393f66.mp4) | bench | - | 0 | 0 | 0 | 41 |  |
| [gym199](https://wger.de/media/exercise-video/73/cecd0535-c81e-4b13-a3bf-a54aeb6e784f.mp4) | bench | - | 4 | 4 | 4 | 64 |  |
| [gym225](https://wger.de/media/exercise-video/91/0a3abb12-a716-490b-94b9-990cd7fc62a0.mp4) | barcurl | 6 | 5 | 5 | 5 | 96 |  |
| [gym229](https://wger.de/media/exercise-video/465/e514eea3-7d8a-4e97-a3c1-0557854cfe1c.mp4) | preacher | 5 | 3 | 3 | 3 | 93 |  |
| [gym230](https://wger.de/media/exercise-video/465/994a909a-8780-4685-a131-d40075b010bf.mp4) | preacher | 5 | 5 | 5 | 5 | 97 |  |
| [gym236](https://wger.de/media/exercise-video/245/aa9632d2-91b1-4d6a-a07e-926a312a93c6.mp4) | skull | 9 | 5 | 5 | 5 | 74 |  |
| [gym248](https://wger.de/media/exercise-video/655/da2fafdb-4925-4d70-87f4-55b9161e7423.mp4) | kickback | 6 | 0 | 0 | 1 | 95 |  |
| [gym249](https://wger.de/media/exercise-video/655/ccc244f4-5963-40f0-9135-b215c3b173cb.mp4) | kickback | 4 | 4 | 4 | 4 | 100 |  |
| [gym250](https://wger.de/media/exercise-video/655/349223a2-995e-48f4-bb96-d530c0f24022.mp4) | kickback | 5 | 5 | 5 | 5 | 100 |  |
