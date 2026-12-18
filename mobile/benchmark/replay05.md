# Android rep replay 0.5

Counts are visually annotated tuning results. They measure whole-clip rep totals only. These clips were used to adjust the counter. Fresh phone footage is needed to estimate generalization.

Replayed 136 unique recordings including short GIFs. Scored 74 clips covering 36 presets. Other clips have no reference count.

| Group | Version | Correct totals | Mean absolute error (reps) |
|---|---|---:|---:|
| All | 0.4 | 61/74 | 0.30 |
| All | 0.5 | 67/74 | 0.12 |
| Matching movement | 0.4 | 50/61 | 0.31 |
| Matching movement | 0.5 | 55/61 | 0.13 |
| Proxy | 0.4 | 11/13 | 0.23 |
| Proxy | 0.5 | 12/13 | 0.08 |

[MP4 sources and variants](video05.json). The original hamstring references were recounted from video as 4 and 3 instead of 5 and 5 for both columns. This changes the baseline. The new distant bench clip is unscored because the bar is difficult to see. Coverage includes estimated travel when joints are cropped.

## Nine additional movements

| Preset | Video | Reference | 0.4 | 0.5 | Notes |
|---|---|---:|---:|---:|---|
| wall | [Physitrack](https://na.physitrack.com/home-exercise-video/wall-squat) | 4 | 4 | 4 |  |
| seatcurl | [Physitrack](https://na.physitrack.com/home-exercise-video/biceps-curls---seated-with-dumbbells) | 3 | 3 | 3 |  |
| vup | [Physitrack](https://au.physitrack.com/home-exercise-video/jack-knife-sit-ups-%2528v-ups%2529-version-1) | 4 | 4 | 4 |  |
| db_squat | [Physitrack](https://ie.physitrack.com/home-exercise-video/squat-with-dumbbells) | 4 | 3 | 4 |  |
| scaption | [Physitrack](https://us.physitrack.com/home-exercise-video/scaption-with-dumbbell) | 2 | 1 | 1 |  |
| kick | [Physitrack](https://us.physitrack.com/home-exercise-video/hip-extension-in-standing-with-support) | 3 | 1 | 1 | Hand support for balance |
| kneelift | [Physitrack](https://us.physitrack.com/home-exercise-video/active-hip-flexion-in-standing) | 3 | 1 | 1 | Hand support for balance |
| knees | [Physitrack](https://ca.physitrack.com/home-exercise-video/table-top-bilateral-ll-extension) | 3 | 0 | 3 | Supine bilateral extension to tabletop, camera cuts |
| reverse | [Life Time](https://experiencelife.lifetime.life/article/coach-anikas-fat-burning-fourth-of-july-workout/) | 3 | 3 | 3 |  |

## All scored clips

[Video reference index](videos.md)

| Clip | Match | Reference | 0.4 | 0.5 | Visible frames (%) |
|---|---|---:|---:|---:|---:|
| press_male | yes | 2 | 2 | 2 | 93 |
| lateral_male | yes | 3 | 3 | 3 | 100 |
| front_male | yes | 2 | 2 | 2 | 100 |
| lunge_male | yes | 3 | 3 | 3 | 100 |
| leg_male | yes | 2 | 2 | 2 | 100 |
| barcurl_male | yes | 2 | 2 | 2 | 100 |
| kickback_male | yes | 4 | 4 | 4 | 100 |
| pushdown_male | yes | 3 | 3 | 3 | 100 |
| seat_press_male | yes | 2 | 2 | 2 | 100 |
| seat_raise_male | yes | 2 | 2 | 2 | 100 |
| bar_front_male | yes | 2 | 2 | 2 | 100 |
| upright_male | yes | 2 | 2 | 2 | 81 |
| goodmorning_male | yes | 2 | 2 | 2 | 100 |
| rdl_male | yes | 1 | 1 | 1 | 100 |
| floor_press_male | yes | 2 | 2 | 2 | 100 |
| knee_push_male | yes | 4 | 4 | 4 | 100 |
| close_push_male | proxy | 3 | 3 | 3 | 100 |
| goblet_male | yes | 2 | 2 | 2 | 100 |
| back_squat_male | yes | 2 | 2 | 2 | 100 |
| db_squat_male | proxy | 2 | 2 | 2 | 100 |
| chair_male | proxy | 2 | 2 | 2 | 100 |
| wall_male | proxy | 0 | 0 | 0 | 100 |
| deadlift_male | proxy | 2 | 2 | 2 | 100 |
| hamstring_male | yes | 4 | 4 | 4 | 100 |
| knees_male | proxy | 3 | 2 | 3 | 94 |
| press_female | yes | 2 | 2 | 2 | 92 |
| lateral_female | yes | 2 | 2 | 2 | 100 |
| front_female | yes | 2 | 2 | 2 | 100 |
| lunge_female | yes | 3 | 3 | 3 | 100 |
| leg_female | yes | 2 | 2 | 2 | 100 |
| barcurl_female | yes | 2 | 2 | 2 | 100 |
| kickback_female | yes | 3 | 3 | 3 | 100 |
| pushdown_female | yes | 3 | 3 | 3 | 100 |
| seat_press_female | yes | 3 | 3 | 3 | 100 |
| seat_raise_female | yes | 3 | 3 | 3 | 100 |
| bar_front_female | yes | 2 | 2 | 2 | 100 |
| upright_female | yes | 2 | 2 | 2 | 83 |
| goodmorning_female | yes | 2 | 2 | 2 | 93 |
| rdl_female | yes | 1 | 1 | 1 | 100 |
| floor_press_female | yes | 3 | 2 | 2 | 100 |
| knee_push_female | yes | 3 | 3 | 3 | 100 |
| close_push_female | proxy | 2 | 2 | 2 | 100 |
| goblet_female | yes | 4 | 0 | 4 | 100 |
| back_squat_female | yes | 2 | 2 | 2 | 100 |
| db_squat_female | proxy | 2 | 2 | 2 | 100 |
| chair_female | proxy | 2 | 2 | 2 | 100 |
| wall_female | proxy | 0 | 0 | 0 | 100 |
| deadlift_female | proxy | 2 | 2 | 2 | 100 |
| hamstring_female | yes | 3 | 2 | 3 | 100 |
| knees_female | proxy | 2 | 0 | 1 | 98 |
| bench_wger | yes | 4 | 2 | 4 | 87 |
| db_row_wger | yes | 9 | 9 | 9 | 100 |
| seat_press_wger | yes | 6 | 6 | 6 | 99 |
| barcurl_wger | yes | 7 | 7 | 7 | 100 |
| back_squat_wger | yes | 5 | 5 | 5 | 100 |
| cable_row_wger | yes | 5 | 4 | 4 | 93 |
| pushdown_wger | yes | 6 | 6 | 6 | 100 |
| pulldown_wger | yes | 5 | 5 | 5 | 99 |
| chair_sl | yes | 1 | 1 | 1 | 100 |
| db_squat_sl | proxy | 1 | 1 | 1 | 90 |
| deadlift_sl | yes | 1 | 1 | 1 | 100 |
| close_push_sl | yes | 1 | 1 | 1 | 100 |
| overhead_sl | yes | 1 | 1 | 1 | 100 |
| wall_pt | yes | 4 | 4 | 4 | 96 |
| seatcurl_pt | yes | 3 | 3 | 3 | 88 |
| vup_pt | yes | 4 | 4 | 4 | 93 |
| goblet_pt | yes | 3 | 2 | 2 | 87 |
| hamstring_pt | yes | 3 | 3 | 3 | 80 |
| db_squat_pt2 | yes | 4 | 3 | 4 | 98 |
| scaption_pt2 | yes | 2 | 1 | 1 | 81 |
| kick_pt2 | yes | 3 | 1 | 1 | 63 |
| kneelift_pt3 | yes | 3 | 1 | 1 | 66 |
| knees_pt2 | yes | 3 | 0 | 3 | 79 |
| reverse_lt | yes | 3 | 3 | 3 | 100 |
