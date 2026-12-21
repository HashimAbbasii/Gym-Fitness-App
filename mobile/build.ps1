param(
  $Root='D:\Development\TempoMobile',
  $Unity='D:\Unity 6\Unity Editor 6\6000.0.66f2\Editor\Data\PlaybackEngines\AndroidPlayer',
  $Tools="$Root\build-tools_r35_windows.zip.dir\android-15",
  $Platform="$Unity\SDK\platforms\android-35\android.jar",
  $Java="$Unity\OpenJDK",
  $Model='D:\Development\GymAI\pose_landmarker_lite.task'
)
$ErrorActionPreference='Stop'
$env:JAVA_HOME=$Java
$env:PATH="$Java\bin;$env:PATH"
function Invoke-AndroidTool($exe) {
  & $exe @args
  if($LASTEXITCODE){throw "$exe failed ($LASTEXITCODE)"}
}
& "$PSScriptRoot/native.ps1" -Root $Root -Unity $Unity
$weights="$Root/tempo-qwen.gguf"
if((Get-FileHash $weights).Hash -ne '6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e'){throw 'Invalid model'}
$build=Join-Path $Root ('build-'+(Get-Date -Format yyyyMMddHHmmss))
$assets="$build\assets"
New-Item -ItemType Directory -Path $assets,"$build\classes" | Out-Null
Copy-Item "$PSScriptRoot\web\*" $assets
Copy-Item "$PSScriptRoot\..\dashboard\*.woff2","$PSScriptRoot\..\dashboard\*license.txt" $assets
$vision="$Root\node_modules\@mediapipe\tasks-vision"
Copy-Item "$vision\vision_bundle.mjs" $assets
Copy-Item "$vision\wasm" $assets -Recurse
Copy-Item $Model "$assets\pose.task"
Copy-Item "D:/Development/GymAI/pose_landmarker_full.task" "$assets/pose-full.task"
Copy-Item "$Root/llama.cpp-b5046/LICENSE" "$assets/llama-license.txt"
Copy-Item "$Root/flite-2.2/COPYING" "$assets/flite-license.txt"
Copy-Item "$Root/whisper.cpp-1.7.5/LICENSE" "$assets/whisper-license.txt"
Copy-Item "$Root/whisper-model-license.txt" $assets
Copy-Item "$Root/qwen-license.txt" "$assets/qwen-license.txt"
Push-Location $build
try {
  Invoke-AndroidTool "$Java\bin\javac.exe" -encoding UTF-8 --release 8 -classpath $Platform -d classes "$PSScriptRoot\MainActivity.java" "$PSScriptRoot\Speech.java"
  Invoke-AndroidTool "$Java\bin\jar.exe" cf app.jar -C classes .
  Invoke-AndroidTool "$Tools\d8.bat" --lib $Platform --min-api 26 --output . app.jar
  Invoke-AndroidTool "$Tools\aapt.exe" package -f -M "$PSScriptRoot\AndroidManifest.xml" -S "$PSScriptRoot\res" -I $Platform -A assets -F raw.apk
  Invoke-AndroidTool "$Tools\aapt.exe" add raw.apk classes.dex
  $python="$PSScriptRoot/../.venv/Scripts/python.exe"
  Invoke-AndroidTool $python "$PSScriptRoot/bundle.py" "$build/raw.apk" "$Root/arm64/libtempo.so" $weights "$Root/voice64/libvoice.so" "$Root/ggml-tiny-q5_1.bin"
  Invoke-AndroidTool "$Tools\zipalign.exe" -f 4 raw.apk aligned.apk
  $key="$Root\tempo-debug.jks"
  if(!(Test-Path $key)){
    Invoke-AndroidTool "$Java\bin\keytool.exe" -genkeypair -keystore $key -storepass android -keypass android -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 3650 -dname 'CN=Android Debug,O=Android,C=US'
  }
  Invoke-AndroidTool "$Tools\apksigner.bat" sign --ks $key --ks-pass pass:android --out Tempo-debug.apk aligned.apk
  Invoke-AndroidTool "$Tools\apksigner.bat" verify --verbose Tempo-debug.apk
  Copy-Item Tempo-debug.apk "$Root\Tempo-debug.apk" -Force
  Set-Content "$Root\latest.txt" $build
} finally { Pop-Location }
