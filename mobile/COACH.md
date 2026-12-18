# TEMPO 0.11

## Local generative coach

Install the signed debug APK from D:\Development\TempoMobile\Tempo-0.11-debug.apk on Android. On a trusted PC only, connect one phone with USB debugging enabled and authorize the PC. In PowerShell at the repository root run

```powershell
.\mobile\start-coach.ps1
```

Keep the terminal open while using **AI Coach**. Close with Ctrl+C. Disconnect USB and disable debugging when done. The launcher uses ADB reverse on port 18765 and llama.cpp bound to PC loopback. Only use a trusted phone and PC. Other local processes may access this port. The app shares the text of the question, recent conversation, selected training goal, level, diet type, current exercise progress, calorie totals and up to eight logged food names with the local model. No camera frames or profile measurements are included. The assistant cannot edit the journal or the workout. Use Clear to forget chat in memory. Reopening the app clears chat after the WebView is destroyed. Other features work without the PC. An unavailable model produces a labeled saved summary.

Local runtime files live outside Git under D:\Development\TempoMobile.

- [Qwen2.5 1.5B Instruct Q4_K_M](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF) saved as tempo-qwen.gguf. The launcher checks SHA-256.
- [llama.cpp CPU x64 b13435](https://github.com/ggml-org/llama.cpp/releases/tag/b13435) unpacked in llama.
- Android platform tools in platform-tools-latest-windows.zip.dir\platform-tools.

## Food journal

Use **Nutrition → Log food**, search in English or with a supported Roman Urdu alias, choose grams or a serving multiplier, then confirm. Open a logged row to review or remove it. Meal cards also log the full displayed portion. Saved totals are estimates. The app keeps the most recent year of entries on the device, pruning on changes.

The catalog is a small hand-entered set of rounded estimates. Compare food labels and [USDA FoodData Central](https://fdc.nal.usda.gov/) for specific products. Composite dishes marked ≈ vary considerably. Daily target is optional. The selector multiplies the [resting estimate](https://pubmed.ncbi.nlm.nih.gov/2305711/) by an approximate [activity factor](https://www.niddk.nih.gov/bwp). This is a rough maintenance estimate and does not prescribe a deficit or surplus. The editable budget splits 25%, 30%, 12% and 33% across breakfast, lunch, snack and dinner. Ingredient rounding can change the total by a few kcal. This only scales energy, without clinical or nutrient adequacy checks. General guidance profiles have no budget or energy estimate.

## Tests

Run node mobile/diary.test.mjs and node mobile/plans.test.mjs. After building the APK, run node mobile/profile-camera.cjs with playwright-core on NODE_PATH and curl.y4m in the build folder. To also check two actual replies, run the launcher with -DesktopOnly and set TEMPO_TEST_LOCAL=1 before running the camera test. The test uses a browser adapter in place of the native USB bridge.
