import sys
import hashlib
import zipfile

apk, library, model, voice, tiny = sys.argv[1:]
with open(tiny, 'rb') as f:
    if hashlib.sha256(f.read()).hexdigest() != '818710568da3ca15689e31a743197b520007872ff9576237bda97bd1b469c3d7':
        raise ValueError("Invalid Whisper model")
with zipfile.ZipFile(apk, 'a') as archive:
    archive.write(voice, 'lib/arm64-v8a/libvoice.so', zipfile.ZIP_DEFLATED)
    archive.write(tiny, 'assets/tiny.bin', zipfile.ZIP_STORED)
    archive.write(library, 'lib/arm64-v8a/libtempo.so', zipfile.ZIP_DEFLATED)
    archive.write(model, 'assets/tempo.gguf', zipfile.ZIP_STORED)
