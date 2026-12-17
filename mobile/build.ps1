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
$build=Join-Path $Root ('build-'+(Get-Date -Format yyyyMMddHHmmss))
$assets="$build\assets"
New-Item -ItemType Directory -Path $assets,"$build\classes" | Out-Null
Copy-Item "$PSScriptRoot\web\*" $assets
Copy-Item "$PSScriptRoot\..\dashboard\*.woff2","$PSScriptRoot\..\dashboard\*license.txt" $assets
$vision="$Root\node_modules\@mediapipe\tasks-vision"
Copy-Item "$vision\vision_bundle.mjs" $assets
Copy-Item "$vision\wasm" $assets -Recurse
Copy-Item $Model "$assets\pose.task"
Push-Location $build
try {
  Invoke-AndroidTool "$Java\bin\javac.exe" -encoding UTF-8 --release 8 -classpath $Platform -d classes "$PSScriptRoot\MainActivity.java"
  Invoke-AndroidTool "$Java\bin\jar.exe" cf app.jar -C classes .
  Invoke-AndroidTool "$Tools\d8.bat" --lib $Platform --min-api 26 --output . app.jar
  Invoke-AndroidTool "$Tools\aapt.exe" package -f -M "$PSScriptRoot\AndroidManifest.xml" -S "$PSScriptRoot\res" -I $Platform -A assets -F raw.apk
  Invoke-AndroidTool "$Tools\aapt.exe" add raw.apk classes.dex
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
