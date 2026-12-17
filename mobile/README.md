# Tempo for Android

This is an Android 8+ debug build with a Java WebView host and an offline
MediaPipe Pose Landmarker Lite runtime. Use a current Android System WebView.
The manifest requests CAMERA only. Select a movement in the grid, choose
the front or rear camera before starting, and allow the camera when prompted.
Finish set saves the last 30 set summaries on the phone. No footage is saved.
Leaving the app stops capture and discards the unfinished set.

The animated mesh illustrates movement. It is not a form assessment.
Live tracking is manual exercise selection and a single visible limb.
Use a fixed camera showing the entire working side. The 52 Beta presets
have synthetic cycle tests only. Reps use 2D thresholds. Desktop fatigue,
automatic classification and load recommendations are not included here.

## Windows build
Run node mobile/test.mjs and then run ./mobile/build.ps1 from PowerShell.
The script takes overrides for Root, Java (JDK 17), Tools (Android build
tools 35), Platform (android-35/android.jar) and Model (the existing
pose_landmarker_lite.task file). Put @mediapipe/tasks-vision version
0.10.22-rc.20250304 in Root/node_modules using npm install --prefix.
The app reuses the dashboard fonts and their licenses. The per-machine
debug key and signed Tempo-debug.apk stay in Root outside Git.
Use a separate private release key and review model and library licensing
before distributing a production release.

Device checks still required: permission denial/retry, camera orientation
and mirroring, landscape layout, heat, timing and per-exercise counts.
The PC integration test used Chromium with a looping Y4M curl clip as the
camera and the bundled JS, model and WASM files served from a local
intercepted secure origin. This does not exercise the Android permission bridge.

## Version 0.2
Open the grid for 56 movements. Search by exercise, muscle group, view or
equipment and combine filters. The beta symbol marks unvalidated presets.
Select a row to replace the large animated preview. For single-leg moves,
keep the moving side nearest the camera. The tracker locks one side.
Run node mobile/validate.mjs to project a cycle from each rig through the
counter in an idealized view. This checks internal consistency only.
See [the catalog](EXERCISES.md) for camera directions and status.
