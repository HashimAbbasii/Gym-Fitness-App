param($Root='D:/Development/TempoMobile',$Unity='D:/Unity 6/Unity Editor 6/6000.0.66f2/Editor/Data/PlaybackEngines/AndroidPlayer')
$ErrorActionPreference='Stop'
$tools="$Unity/SDK/cmake/3.22.1/bin"
$source="$Root/llama.cpp-b5046"
if(!(Test-Path "$source/include/llama.h")){throw 'Extract llama.cpp tag b5046 in the mobile tools folder'}
& "$tools/cmake.exe" -S $PSScriptRoot -B "$Root/arm64" -G Ninja "-DCMAKE_MAKE_PROGRAM=$tools/ninja.exe" "-DCMAKE_TOOLCHAIN_FILE=$Unity/NDK/build/cmake/android.toolchain.cmake" -DANDROID_ABI=arm64-v8a -DANDROID_PLATFORM=android-26 -DANDROID_STL=c++_static -DCMAKE_BUILD_TYPE=Release "-DLLAMA_DIR=$source"
if($LASTEXITCODE){throw 'Native configure failed'}
& "$tools/cmake.exe" --build "$Root/arm64" --target tempo -j 4
if($LASTEXITCODE){throw 'Native compile failed'}

& "$tools/cmake.exe" -S "$PSScriptRoot/voice" -B "$Root/voice64" -G Ninja "-DCMAKE_MAKE_PROGRAM=$tools/ninja.exe" "-DCMAKE_TOOLCHAIN_FILE=$Unity/NDK/build/cmake/android.toolchain.cmake" -DANDROID_ABI=arm64-v8a -DANDROID_PLATFORM=android-26 -DANDROID_STL=c++_static -DCMAKE_BUILD_TYPE=Release "-DROOT=$Root"
if($LASTEXITCODE){throw 'Native configure failed'}
& "$tools/cmake.exe" --build "$Root/voice64" --target voice -j 4
if($LASTEXITCODE){throw 'Native compile failed'}
