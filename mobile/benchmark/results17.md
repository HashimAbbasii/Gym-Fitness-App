# TEMPO 0.17 gym counter

Same Lite frames for all counters. Counts are whole-clip exact matches and mean absolute errors in reps. The 2D column adds temporal inference to v0.16. The final column experimentally adds world landmarks to counting. The app uses Temporal 2D for counts and depth for displayed angles. View tags exist only for part of the set.

|Group|Scored|0.16 exact / MAE|Temporal 2D|Temporal + depth|
|---|---:|---:|---:|---:|
|all|39|22 / 1.23|23 / 1.05|23 / 1.08|
|gym|14|9 / 1.07|9 / 1.00|9 / 1.00|
|fresh|11|6 / 1.55|6 / 1.36|6 / 1.45|
|blind|14|7 / 1.14|8 / 0.86|8 / 0.86|
|front|2|2 / 0.00|2 / 0.00|2 / 0.00|
|side|8|5 / 0.88|5 / 0.75|5 / 0.75|
|mixed|1|0 / 4.00|0 / 4.00|0 / 4.00|
|moving|3|2 / 1.33|2 / 1.33|2 / 1.33|

|Clip|Exercise|View|Reference|0.16|Temporal 2D|Temporal + depth|
|---|---|---|---:|---:|---:|---:|
|[gym106](https://wger.de/media/exercise-video/1117/b81d062c-e1ce-461d-8c1e-c7761e97a14d.mp4)|cable_row|moving|-|9|11|11|
|[gym108](https://wger.de/media/exercise-video/1726/5225e2d2-7491-46d6-8fe4-935dadee9342.mp4)|straight_pull|side|-|3|3|3|
|[gym109](https://wger.de/media/exercise-video/1726/ab84fb49-1811-4fb4-a1bb-e13dd25d3d01.mp4)|straight_pull|moving|-|4|7|7|
|[gym112](https://wger.de/media/exercise-video/567/73530bff-ee9d-4334-b62a-c91ba8357f0e.mp4)|seat_press|front|4|4|4|4|
|[gym113](https://wger.de/media/exercise-video/567/2f18950d-186f-463d-9dcf-9b9d09fb9ec2.mp4)|seat_press|moving|6|6|6|6|
|[gym114](https://wger.de/media/exercise-video/567/f8d771f9-492f-4743-a45d-747a3ef735ae.mp4)|seat_press|side|3|3|3|3|
|[gym131](https://wger.de/media/exercise-video/91/116bd377-03f1-4cbb-b766-0e7b71fedc77.mp4)|barcurl|side|6|5|5|5|
|[gym146](https://wger.de/media/exercise-video/615/4a49b327-60a9-4e14-838f-42146a0f8c47.mp4)|back_squat|front|3|3|3|3|
|[gym147](https://wger.de/media/exercise-video/615/85da86e9-0b89-49dc-b0ba-d7e19c9b6544.mp4)|back_squat|moving|-|5|4|4|
|[gym175](https://wger.de/media/exercise-video/660/be6eded8-0bbb-4590-8240-07fc3f1fee36.MP4)|pushdown|side|7|5|5|5|
|[gym177](https://wger.de/media/exercise-video/615/dbc67ee7-f6a1-4805-acc4-3303365fa72d.mp4)|back_squat|moving|-|6|6|6|
|[gym181](https://wger.de/media/exercise-video/507/7dbdf3ed-cd14-4a1a-8906-3f8bde7b87f1.mp4)|rdl|front|-|4|4|4|
|[gym182](https://wger.de/media/exercise-video/507/d665fe2c-ffc7-4479-af26-39a579593fa2.mp4)|rdl|moving|-|3|3|4|
|[gym189](https://wger.de/media/exercise-video/567/ef747529-03d3-4cf1-8054-681b6913df44.mp4)|seat_press|moving|10|6|6|6|
|[gym225](https://wger.de/media/exercise-video/91/0a3abb12-a716-490b-94b9-990cd7fc62a0.mp4)|barcurl|side|6|6|6|6|
|[gym229](https://wger.de/media/exercise-video/465/e514eea3-7d8a-4e97-a3c1-0557854cfe1c.mp4)|preacher|moving|5|5|5|5|
|[gym230](https://wger.de/media/exercise-video/465/994a909a-8780-4685-a131-d40075b010bf.mp4)|preacher|side|5|5|5|5|
|[gym236](https://wger.de/media/exercise-video/245/aa9632d2-91b1-4d6a-a07e-926a312a93c6.mp4)|skull|mixed|9|5|5|5|
|[gym248](https://wger.de/media/exercise-video/655/da2fafdb-4925-4d70-87f4-55b9161e7423.mp4)|kickback|side|6|2|3|3|
|[gym249](https://wger.de/media/exercise-video/655/ccc244f4-5963-40f0-9135-b215c3b173cb.mp4)|kickback|side|4|4|4|4|
|[gym250](https://wger.de/media/exercise-video/655/349223a2-995e-48f4-bb96-d530c0f24022.mp4)|kickback|side|5|5|5|5|
|[fresh80](https://wger.de/media/exercise-video/256/c45375e3-e0a6-4d1b-ac0d-0364c97e399f.mp4)|front|-|4|4|4|4|
|[fresh87](https://wger.de/media/exercise-video/1694/f6e35627-9e39-4feb-92be-21e7837afe0c.MP4)|machine|-|-|5|5|4|
|[fresh93](https://wger.de/media/exercise-video/83/3719fa1a-33f3-44f8-a521-44f26731f7cf.mp4)|bar_row|-|-|8|8|8|
|[fresh117](https://wger.de/media/exercise-video/687/5f488060-d579-42f3-b9db-a74f533a92e4.mp4)|press|-|-|5|5|3|
|[fresh127](https://wger.de/media/exercise-video/693/61140d65-3014-49b6-9d18-f98f71153e03.mp4)|upright|-|5|5|5|5|
|[fresh136](https://wger.de/media/exercise-video/1900/f7a3e1ae-0cc7-4988-a82e-58e7a5a8e215.MP4)|pushdown|-|5|4|4|4|
|[fresh94](https://wger.de/media/exercise-video/83/12124ca7-a180-47df-b7a8-98a5f0b6dd3d.mp4)|bar_row|-|8|5|5|4|
|[fresh95](https://wger.de/media/exercise-video/83/087194df-3359-4137-a902-9f8d20a79d1f.mp4)|bar_row|-|5|0|0|0|
|[fresh118](https://wger.de/media/exercise-video/687/736a5e12-013b-4fdc-a053-c855757f706d.mp4)|press|-|4|4|4|4|
|[fresh119](https://wger.de/media/exercise-video/687/77ecfab0-3141-4ffb-bfa2-fbb61b9c78a9.mp4)|press|-|-|3|3|3|
|[fresh121](https://wger.de/media/exercise-video/256/3883f9b7-fa88-40b5-8d55-8e30b4c7da73.mp4)|front|-|4|4|4|4|
|[fresh128](https://wger.de/media/exercise-video/693/135c4611-8779-416e-9162-9f436b9dd094.mp4)|upright|-|5|5|5|5|
|[fresh137](https://wger.de/media/exercise-video/1900/007caf9d-6be0-4e9e-8b72-577a666d23e5.MP4)|pushdown|-|4|0|0|0|
|[fresh140](https://wger.de/media/exercise-video/211/12fa59a1-5578-4b5c-bb23-f71bc98afa09.MP4)|seat_tri|-|7|3|5|5|
|[fresh170](https://wger.de/media/exercise-video/256/d89c8ebc-60dc-49ac-a10d-fdfb6e14ee9f.mp4)|front|-|5|5|5|5|
|[blind96](https://wger.de/media/exercise-video/81/e77555c7-8165-44c9-904d-2007471d8232.mp4)|db_row|-|-|2|2|2|
|[blind101](https://wger.de/media/exercise-video/2623/a04b82ad-1c7f-4d11-92d1-45984f343f39.mp4)|pulldown|-|-|6|6|6|
|[blind120](https://wger.de/media/exercise-video/566/7e0d9484-1226-486c-9c57-990fac0e258a.mp4)|press|-|4|6|6|6|
|[blind125](https://wger.de/media/exercise-video/1725/e5b7deff-3201-4e96-a6f9-64f0a316dd02.mp4)|cable_row|-|6|6|6|6|
|[blind138](https://wger.de/media/exercise-video/1969/27402ef5-fc94-4302-a913-f6dc17dec9a5.MP4)|pushdown|-|9|3|3|3|
|[blind148](https://wger.de/media/exercise-video/1747/7af1d939-4e91-40ad-85f0-07cd809597c9.mp4)|squat|-|-|4|6|4|
|[blind166](https://wger.de/media/exercise-video/1928/8548f3aa-ea45-46ed-99d0-ebdf1b5c2dd1.mp4)|cable_row|-|7|7|7|7|
|[blind102](https://wger.de/media/exercise-video/2623/4a324639-a1fa-4ef7-b6a3-9c15826412b7.mp4)|pulldown|-|-|4|4|3|
|[blind103](https://wger.de/media/exercise-video/2623/df4f0227-97da-458a-9dbb-113e41e881be.mp4)|pulldown|-|4|3|3|3|
|[blind115](https://wger.de/media/exercise-video/543/4f3465ab-8ff8-445b-960e-8ac67ca53772.mp4)|press|-|5|4|4|4|
|[blind116](https://wger.de/media/exercise-video/543/e21ae756-5ae8-4616-95d5-5f084b335db1.mp4)|press|-|5|6|6|6|
|[blind133](https://wger.de/media/exercise-video/95/8294680f-3e56-4947-af14-9d66645dd8e2.MP4)|curl|-|4|0|4|4|
|[blind134](https://wger.de/media/exercise-video/275/aa8b1e86-f7ab-45c1-8bc7-19275b47cacb.mp4)|curl|-|4|4|4|4|
|[blind142](https://wger.de/media/exercise-video/246/b3f1101f-c5b3-4a36-9f0b-7c1b9448035b.MP4)|skull|-|-|10|10|10|
|[blind149](https://wger.de/media/exercise-video/1747/562c66ec-4428-4fad-9b6f-802270d6f81a.mp4)|squat|-|-|1|3|3|
|[blind164](https://wger.de/media/exercise-video/1725/c0b21805-f0f8-4d42-8e09-595b6232c3e7.mp4)|cable_row|-|2|1|1|1|
|[blind167](https://wger.de/media/exercise-video/1928/d8be6b5f-b1c1-4ba2-9f78-2b9ac23556bb.mp4)|cable_row|-|6|6|6|6|
|[blind168](https://wger.de/media/exercise-video/1928/15baaad5-e272-4c98-8141-ad4d07ed6fee.mp4)|cable_row|-|7|7|7|7|
|[blind173](https://wger.de/media/exercise-video/584/b9e771b9-0a63-4157-9aa2-6c3ccbeccfc3.mp4)|preacher|-|3|3|3|3|
|[blind174](https://wger.de/media/exercise-video/95/22181867-591a-4e3a-a548-f6ac18c1df8e.mp4)|curl|-|4|4|4|4|
