# Offline counter evaluation

Wger recordings held out from training and checkpoint selection. People and gym locations may overlap earlier footage. Manual counts use sampled frames. Review flags mark disagreement between model inputs and never exclude a prediction.

| Input | Scored | Exact | MAE (reps) |
|---|---:|---:|---:|
| Appearance | 15 | 1 | 3.8 |
| Landmarks | 15 | 9 | 1.0 |
| Combined | 15 | 9 | 0.933 |

| Video | Exercise | Reference | Appearance | Landmarks | Combined | Review | Note |
|---|---|---:|---:|---:|---:|---|---|
| [blind96](https://wger.de/media/exercise-video/81/e77555c7-8165-44c9-904d-2007471d8232.mp4) | db_row | — | 1 | 5 | 6 | True | rotating camera |
| [blind101](https://wger.de/media/exercise-video/2623/a04b82ad-1c7f-4d11-92d1-45984f343f39.mp4) | pulldown | — | 1 | 7 | 7 | True | small side view |
| [blind120](https://wger.de/media/exercise-video/566/7e0d9484-1226-486c-9c57-990fac0e258a.mp4) | press | 4 | 0 | 7 | 7 | True |  |
| [blind125](https://wger.de/media/exercise-video/1725/e5b7deff-3201-4e96-a6f9-64f0a316dd02.mp4) | cable_row | 6 | 1 | 3 | 3 | True |  |
| [blind138](https://wger.de/media/exercise-video/1969/27402ef5-fc94-4302-a913-f6dc17dec9a5.MP4) | pushdown | 9 | 1 | 4 | 4 | True |  |
| [blind148](https://wger.de/media/exercise-video/1747/7af1d939-4e91-40ad-85f0-07cd809597c9.mp4) | squat | — | 1 | 4 | 4 | True | rack occlusion |
| [blind166](https://wger.de/media/exercise-video/1928/8548f3aa-ea45-46ed-99d0-ebdf1b5c2dd1.mp4) | cable_row | 7 | 1 | 7 | 7 | True |  |
| [blind84](https://wger.de/media/exercise-video/75/80b9ff28-2c65-4c3d-8dfd-ed573ed60d2c.MP4) | bench | 4 | 1 | 4 | 4 | True |  |
| [blind102](https://wger.de/media/exercise-video/2623/4a324639-a1fa-4ef7-b6a3-9c15826412b7.mp4) | pulldown | — | 2 | 2 | 3 | True | machine obscures arms |
| [blind103](https://wger.de/media/exercise-video/2623/df4f0227-97da-458a-9dbb-113e41e881be.mp4) | pulldown | 4 | 6 | 4 | 5 | True |  |
| [blind115](https://wger.de/media/exercise-video/543/4f3465ab-8ff8-445b-960e-8ac67ca53772.mp4) | press | 5 | 1 | 3 | 4 | True |  |
| [blind116](https://wger.de/media/exercise-video/543/e21ae756-5ae8-4616-95d5-5f084b335db1.mp4) | press | 5 | 4 | 6 | 6 | True |  |
| [blind133](https://wger.de/media/exercise-video/95/8294680f-3e56-4947-af14-9d66645dd8e2.MP4) | curl | 4 | 1 | 4 | 4 | True |  |
| [blind134](https://wger.de/media/exercise-video/275/aa8b1e86-f7ab-45c1-8bc7-19275b47cacb.mp4) | curl | 4 | 1 | 4 | 4 | True |  |
| [blind142](https://wger.de/media/exercise-video/246/b3f1101f-c5b3-4a36-9f0b-7c1b9448035b.MP4) | skull | — | 1 | 3 | 2 | True | multiple camera cuts |
| [blind149](https://wger.de/media/exercise-video/1747/562c66ec-4428-4fad-9b6f-802270d6f81a.mp4) | squat | — | 1 | 4 | 4 | True | rack occlusion |
| [blind164](https://wger.de/media/exercise-video/1725/c0b21805-f0f8-4d42-8e09-595b6232c3e7.mp4) | cable_row | 2 | 2 | 2 | 2 | False |  |
| [blind167](https://wger.de/media/exercise-video/1928/d8be6b5f-b1c1-4ba2-9f78-2b9ac23556bb.mp4) | cable_row | 6 | 0 | 6 | 6 | True |  |
| [blind168](https://wger.de/media/exercise-video/1928/15baaad5-e272-4c98-8141-ad4d07ed6fee.mp4) | cable_row | 7 | 0 | 7 | 7 | True |  |
| [blind173](https://wger.de/media/exercise-video/584/b9e771b9-0a63-4157-9aa2-6c3ccbeccfc3.mp4) | preacher | 3 | 1 | 3 | 3 | True |  |
| [blind174](https://wger.de/media/exercise-video/95/22181867-591a-4e3a-a548-f6ac18c1df8e.mp4) | curl | 4 | 1 | 3 | 4 | True |  |
