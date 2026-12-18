param([string]$Root='D:\Development\TempoMobile',[switch]$DesktopOnly)
$ErrorActionPreference='Stop'
$model="$Root\tempo-qwen.gguf"
if(!(Test-Path $model)){$model="$Root\coach.gguf"}
if((Get-FileHash $model).Hash -ne '6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e'){throw 'Qwen model download incomplete or invalid'}
$adb="$Root\platform-tools-latest-windows.zip.dir\platform-tools\adb.exe"
if(!$DesktopOnly){
 & $adb reverse tcp:18765 tcp:18765
 if($LASTEXITCODE){throw 'Connect one authorized Android phone over USB'}
}
try {
 & "$Root\llama\llama-server.exe" -m $model --alias tempo --host 127.0.0.1 --port 18765 -c 4096 -np 1 -t 4 --no-webui --log-disable
} finally {
 if(!$DesktopOnly){& $adb reverse --remove tcp:18765}
}
