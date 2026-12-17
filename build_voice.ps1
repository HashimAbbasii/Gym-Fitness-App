$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$root='D:\Development\GymAI\voice'
New-Item -ItemType Directory -Force $root | Out-Null
$voice=New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
    $prompts=@{curl='Check your upper arm movement.'; pushup='Check your body alignment.'; lost='Move into full view.'; five='Five more reps completed.'}
    foreach($key in $prompts.Keys){
        $voice.SetOutputToWaveFile((Join-Path $root "$key.wav"))
        $voice.Speak($prompts[$key])
        $voice.SetOutputToNull()
    }
} finally { $voice.Dispose() }
