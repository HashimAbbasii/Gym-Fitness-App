# New recordings after tuning (in-sample)

Whole-clip totals with manual estimates. Input comes from two-pose sampling at about 8 fps. Coverage measures usable landmarks, not identity accuracy. Recordings may share athletes, locations and equipment. Unscored clips remain in the table.

| Version | Exact totals | Mean absolute error |
|---|---:|---:|
| before | 3/11 | 2.45 |
| track | 3/11 | 2.45 |
| after | 5/11 | 1.91 |

Before uses 0.6. Track adds velocity prediction. After also enables the temporal model and wrist elevation fallback.

| Clip | Preset | Reference | Before | Track | After | Coverage % | Note |
|---|---|---:|---:|---:|---:|---:|---|
| [fresh80](https://wger.de/media/exercise-video/256/c45375e3-e0a6-4d1b-ac0d-0364c97e399f.mp4) | front | 4 | 4 | 4 | 4 | 98 |  |
| [fresh87](https://wger.de/media/exercise-video/1694/f6e35627-9e39-4feb-92be-21e7837afe0c.MP4) | machine | - | 4 | 4 | 4 | 62 | machine camera cut |
| [fresh93](https://wger.de/media/exercise-video/83/3719fa1a-33f3-44f8-a521-44f26731f7cf.mp4) | bar_row | - | 8 | 8 | 8 | 91 | moving crop |
| [fresh117](https://wger.de/media/exercise-video/687/5f488060-d579-42f3-b9db-a74f533a92e4.mp4) | press | - | 4 | 4 | 4 | 98 | overhead cropped |
| [fresh127](https://wger.de/media/exercise-video/693/61140d65-3014-49b6-9d18-f98f71153e03.mp4) | upright | 5 | 5 | 5 | 5 | 100 |  |
| [fresh136](https://wger.de/media/exercise-video/1900/f7a3e1ae-0cc7-4988-a82e-58e7a5a8e215.MP4) | pushdown | 5 | 4 | 4 | 4 | 100 | rope with bystander |
| [fresh94](https://wger.de/media/exercise-video/83/12124ca7-a180-47df-b7a8-98a5f0b6dd3d.mp4) | bar_row | 8 | 4 | 4 | 4 | 91 |  |
| [fresh95](https://wger.de/media/exercise-video/83/087194df-3359-4137-a902-9f8d20a79d1f.mp4) | bar_row | 5 | 0 | 0 | 0 | 9 | rear view |
| [fresh118](https://wger.de/media/exercise-video/687/736a5e12-013b-4fdc-a053-c855757f706d.mp4) | press | 4 | 4 | 4 | 4 | 100 |  |
| [fresh119](https://wger.de/media/exercise-video/687/77ecfab0-3141-4ffb-bfa2-fbb61b9c78a9.mp4) | press | - | 3 | 3 | 3 | 95 | rack occlusion |
| [fresh121](https://wger.de/media/exercise-video/256/3883f9b7-fa88-40b5-8d55-8e30b4c7da73.mp4) | front | 4 | 3 | 3 | 3 | 94 |  |
| [fresh128](https://wger.de/media/exercise-video/693/135c4611-8779-416e-9162-9f436b9dd094.mp4) | upright | 5 | 4 | 4 | 5 | 96 |  |
| [fresh137](https://wger.de/media/exercise-video/1900/007caf9d-6be0-4e9e-8b72-577a666d23e5.MP4) | pushdown | 4 | 0 | 0 | 0 | 36 | rope, tight crop |
| [fresh140](https://wger.de/media/exercise-video/211/12fa59a1-5578-4b5c-bb23-f71bc98afa09.MP4) | seat_tri | 7 | 1 | 1 | 1 | 50 | seated, angle cut |
| [fresh170](https://wger.de/media/exercise-video/256/d89c8ebc-60dc-49ac-a10d-fdfb6e14ee9f.mp4) | front | 5 | 0 | 0 | 5 | 97 | front view |
