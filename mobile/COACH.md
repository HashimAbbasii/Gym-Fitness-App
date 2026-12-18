# TEMPO 0.12

## Standalone Android AI

Install Tempo-0.12-debug.apk on an ARM64 Android device running Android 8 or later. No server, network, accounts, ADB or USB debugging is needed. Allow storage for the 1.13 GB APK, the installed app and at least 1.3 GB available after installation for model preparation. First use copies and verifies the bundled weights into app-private storage. Removing app data clears the model copy, profile and journals. Clearing the conversation removes its in-memory history.

The chat uses the current workout, diet preference and up to five conversation messages. Calorie questions use a separate saved journal summary. A keyword check replaces generated calorie mentions with that summary. Generation runs on three CPU threads with a 2048-token context and up to 160 generated tokens. The model is mapped for each request and released afterward. Replies are plain text, cannot change the food log or workout and may be inaccurate. Devices under memory pressure may be slow or terminate the app. An unavailable model leaves a labeled plan summary. The old start-coach.ps1 PC launcher is for version 0.11 only.

## Rebuild

Place these inputs in D:\Development\TempoMobile outside Git. Then run mobile/build.ps1 in the existing Windows development environment with Unity NDK r27c, SDK CMake 3.22.1 and the project Python venv.

- [Qwen 2.5 1.5B Instruct GGUF](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF), qwen2.5-1.5b-instruct-q4_k_m.gguf as tempo-qwen.gguf. Save the [license](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct/blob/main/LICENSE) as qwen-license.txt. Both build and first launch verify the model digest.
- [llama.cpp b5046 source](https://github.com/ggml-org/llama.cpp/releases/tag/b5046) extracted as llama.cpp-b5046. The codeload tag archive SHA-256 is 694c69e7975a5950797e068d896c1fbafc45269c03164a64ae49754273eb5e4d.
- Build outputs include both upstream license files in assets.

## Food journal

Use **Nutrition → Log food**, search in English or with a supported Roman Urdu alias, choose grams or a serving multiplier, then confirm. Open a logged row to review or remove it. Meal cards also log the full displayed portion. Saved totals are estimates. The app keeps the most recent year of entries on the device, pruning on changes.

The catalog is a small hand-entered set of rounded estimates. Compare food labels and [USDA FoodData Central](https://fdc.nal.usda.gov/) for specific products. Composite dishes marked ≈ vary considerably. Daily target is optional. The selector multiplies the [resting estimate](https://pubmed.ncbi.nlm.nih.gov/2305711/) by an approximate [activity factor](https://www.niddk.nih.gov/bwp). This is a rough maintenance estimate and does not prescribe a deficit or surplus. The editable budget splits 25%, 30%, 12% and 33% across breakfast, lunch, snack and dinner. Ingredient rounding can change the total by a few kcal. This only scales energy, without clinical or nutrient adequacy checks. General guidance profiles have no budget or energy estimate.

## Shopping check

Open Nutrition and expand My ingredients & prices. Enter amounts available today in grams, prices in rupees per kilogram of the same prepared ingredient, and an optional daily grocery budget. Find a practical menu compares the combinations within the selected diet. The app totals ingredient quantities before subtracting supplies. It prefers meals needing no purchases, then the cheapest fully priced basket. When no complete quote exists it minimizes the number of missing items. The budget shows the shortfall or remainder. It does not prevent choosing meals. Prices are user-entered estimates and ignore retail pack sizes. Quantities do not decrease when meals are logged. Refresh them before planning another day.

## Tests

Run node mobile/diary.test.mjs and node mobile/plans.test.mjs. After building the APK run node mobile/profile-camera.cjs with playwright-core on NODE_PATH and curl.y4m in the build folder. To exercise actual generation build the checkcoach target with Visual Studio 2022 x64 from mobile/CMakeLists.txt using the same LLAMA_DIR and output host/Release/checkcoach.exe under the tools folder. Set TEMPO_TEST_LOCAL=1 before the browser test. This runs the same C++ generation code on Windows, bypassing Android JNI. On a physical phone test first use in airplane mode, a second question, camera after chat, storage pressure and warm restart.
