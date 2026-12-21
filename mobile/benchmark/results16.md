# TEMPO 0.16 movement replay

Run `node mobile/benchmark/replay16.mjs --blind --save` then `node mobile/benchmark/report16.mjs` from the repo with the local Beta52 pose cache and extras from sample16.py.

Exact means the predicted total equals the reference for the entire clip. MAE is mean absolute error in reps per labelled clip. Blank references are excluded. A zero reference may indicate no visible reps. Mixed results include demos and proxy movements. Gym rows use [gym](gym.json), [fresh](fresh.json) and [blind](../../training/blind.json). All sets were inspected during development.

These are sampled landmark replays. They do not measure skeleton position error, full camera timing or phone accuracy. Tracking coverage measures usable joint samples, even if a joint is misplaced.

|Movement or source|Clips|Labelled|Exact before|Exact after|MAE before|MAE after|Gym labelled|Gym exact after|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|All|193|114|81|90|0.75|0.53|39|22|
|Gym combined|56|39|16|22|1.74|1.23|39|22|
|library|96|60|53|56|0.18|0.10|0|-|
|proxy|37|13|11|11|0.31|0.23|0|-|
|gym|21|14|6|9|1.43|1.07|14|9|
|fresh|15|11|5|6|1.91|1.55|11|6|
|extra|4|2|1|1|1.50|1.50|0|-|
|blind|20|14|5|7|1.93|1.14|14|7|
|Bicep curl|4|3|0|2|4.00|1.33|3|2|
|Push-up|1|0|-|-|-|-|0|-|
|Squat|3|1|0|0|3.00|3.00|0|-|
|Sit-up|1|1|1|1|0.00|0.00|0|-|
|Shoulder press|8|6|3|3|0.83|0.67|4|1|
|Lateral raise|3|2|2|2|0.00|0.00|0|-|
|Front raise|5|5|4|5|0.20|0.00|3|3|
|Static lunge|2|2|2|2|0.00|0.00|0|-|
|Glute bridge|2|0|-|-|-|-|0|-|
|Knee extension|2|0|-|-|-|-|0|-|
|Triceps extension|2|0|-|-|-|-|0|-|
|Lying leg raise|2|2|2|2|0.00|0.00|0|-|
|Seated curl|3|1|1|1|0.00|0.00|0|-|
|Incline curl|2|0|-|-|-|-|0|-|
|Preacher curl|6|3|2|3|0.67|0.00|3|3|
|Barbell curl|5|5|3|4|0.40|0.20|2|1|
|Triceps kickback|6|5|4|4|1.00|0.80|3|2|
|Lying triceps extension|5|1|0|0|4.00|4.00|1|0|
|Cable pushdown|7|7|3|3|2.00|1.86|4|0|
|Seated overhead extension|3|1|0|0|6.00|4.00|1|0|
|Seated shoulder press|7|7|5|6|0.71|0.57|4|3|
|Seated lateral raise|2|2|2|2|0.00|0.00|0|-|
|Dumbbell Y raise|3|1|0|0|1.00|1.00|0|-|
|Barbell front raise|2|2|2|2|0.00|0.00|0|-|
|Upright row|4|4|4|4|0.00|0.00|2|2|
|Jumping jack|2|0|-|-|-|-|0|-|
|Bent-over row|4|1|1|1|0.00|0.00|0|-|
|Barbell row|5|2|0|0|4.50|4.00|2|0|
|Seated cable row|9|6|4|5|0.33|0.17|5|4|
|Lat pulldown|6|2|1|1|1.00|0.50|1|0|
|Straight-arm pulldown|5|0|-|-|-|-|0|-|
|Dumbbell pullover|3|0|-|-|-|-|0|-|
|Good morning|2|2|2|2|0.00|0.00|0|-|
|Romanian deadlift|5|2|2|2|0.00|0.00|0|-|
|Dumbbell floor press|2|2|1|1|0.50|0.50|0|-|
|Incline bench press|3|0|-|-|-|-|0|-|
|Seated chest press|3|0|-|-|-|-|0|-|
|Knee push-up|2|2|2|2|0.00|0.00|0|-|
|Close-grip push-up|3|3|3|3|0.00|0.00|0|-|
|Goblet squat|3|3|2|3|0.33|0.00|0|-|
|Barbell back squat|6|4|4|4|0.00|0.00|1|1|
|Dumbbell squat|4|4|4|4|0.00|0.00|0|-|
|Chair squat|3|3|3|3|0.00|0.00|0|-|
|Overhead squat|3|1|1|1|0.00|0.00|0|-|
|Wall squat|3|3|3|3|0.00|0.00|0|-|
|Dumbbell deadlift|3|3|3|3|0.00|0.00|0|-|
|Standing leg curl|3|3|2|3|0.67|0.00|0|-|
|Seated leg curl|2|0|-|-|-|-|0|-|
|Standing kickback|3|1|0|0|2.00|2.00|0|-|
|Standing knee drive|3|1|0|0|3.00|2.00|0|-|
|Seated knee tuck|2|0|-|-|-|-|0|-|
|Reverse crunch|3|1|1|1|0.00|0.00|0|-|
|Mountain climber|2|0|-|-|-|-|0|-|
|Lying knee tuck|3|3|1|1|1.33|1.00|0|-|
|V-up|3|1|1|1|0.00|0.00|0|-|
