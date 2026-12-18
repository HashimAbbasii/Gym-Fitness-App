import sys
import zipfile

apk, library, model = sys.argv[1:]
with zipfile.ZipFile(apk, 'a') as archive:
    archive.write(library, 'lib/arm64-v8a/libtempo.so', zipfile.ZIP_DEFLATED)
    archive.write(model, 'assets/tempo.gguf', zipfile.ZIP_STORED)
