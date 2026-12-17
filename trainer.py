"""Local dashboard. Only named samples and local web assets are served."""
import csv, json, mimetypes, tempfile, threading, webbrowser, sys
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import numpy as np

ROOT=Path(__file__).resolve().parent
UI=ROOT/'dashboard'
DATA=Path('D:/AI_Datasets')
SAMPLES={'pushup_A':'ExercisePilot','curl_A':'ExercisePilot','curl_B':'ExercisePilot',
         'test2021':'RepCount','test2315':'RepCount'}
HOST='127.0.0.1:8741'
lock=threading.Lock()


def session(base):
    def read(suffix):
        return json.loads(base.with_suffix(suffix).read_text())
    with base.with_suffix('.csv').open() as f:
        frames=list(csv.DictReader(f))
    poses=np.load(base.with_suffix('.npy'))
    if len(poses)!=len(frames):
        raise ValueError('Mismatched frame count')
    points=np.round(poses[:,11:33,:],4).tolist()
    return dict(frames=frames,points=points,quality=read('.quality.json'),
                performance=read('.performance.json'))


def analyze(path, exercise):
    import cv2, coach
    v=cv2.VideoCapture(str(path))
    fps=v.get(5)
    count=v.get(7)
    size=v.get(3)*v.get(4)
    v.release()
    if not (1<=fps<=120 and 1<=count<=3600 and count/fps<=60.1 and 0<size<=2100000):
        raise ValueError('Use a readable MP4 up to 60 seconds, 1080p and 3600 frames.')
    coach.OUT=path.parent/'analysis'
    result=coach.analyze(path,exercise)
    if not result['exercise']:
        raise ValueError('Unclear movement. Choose the exercise manually and retry.')
    return session(coach.OUT/path.stem)


class Handler(BaseHTTPRequestHandler):
    def reply(self,value,mime='application/json',status=200):
        if not isinstance(value,bytes):
            value=json.dumps(value,allow_nan=False).encode()
        self.send_response(status)
        self.send_header('Content-Type',mime)
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Content-Length',str(len(value)))
        self.end_headers()
        self.wfile.write(value)

    def do_GET(self):
        if self.headers.get('Host')!=HOST:
            return self.send_error(403)
        key=self.path.split('/')[-1]
        try:
            if key in SAMPLES:
                folder=DATA/SAMPLES[key]
                if self.path=='/data/'+key:
                    return self.reply(session(folder/'results'/key))
                if self.path=='/video/'+key:
                    return self.reply((folder/(key+'.mp4')).read_bytes(),'video/mp4')
            file=UI/('index.html' if self.path=='/' else self.path[1:])
            if file.resolve().parent==UI and file.is_file():
                return self.reply(file.read_bytes(),mimetypes.guess_type(file)[0] or 'application/octet-stream')
        except (OSError,ValueError):
            return self.reply({'error':'Missing sample or analysis. Run coach.py and pilot.py.'},status=404)
        self.send_error(404)

    def do_POST(self):
        if self.headers.get('Host')!=HOST or self.headers.get('Origin')!='http://'+HOST:
            return self.send_error(403)
        kind=self.path.removeprefix('/analyze/')
        if self.path!='/analyze/'+kind or kind not in ('auto','curl','squat','pushup','situp'):
            return self.send_error(404)
        if not lock.acquire(False):
            return self.reply({'error':'Analysis is busy. Try again shortly.'},status=409)
        try:
            size=int(self.headers.get('Content-Length',0))
            if not 0<size<=80*1024**2:
                raise ValueError('Choose an MP4 below 80 MB.')
            with tempfile.TemporaryDirectory(dir=DATA) as tmp:
                path=Path(tmp)/'clip.mp4'
                path.write_bytes(self.rfile.read(size))
                if path.stat().st_size!=size:
                    raise ValueError('Incomplete upload.')
                result=analyze(path,None if kind=='auto' else kind)
            self.reply(result)
        except ValueError as exc:
            self.reply({'error':str(exc)},status=422)
        except Exception:
            self.reply({'error':'Could not analyze this video. Try a shorter H.264 MP4.'},status=500)
        finally:
            lock.release()


if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',8741),Handler)
    if '--open' in sys.argv:
        webbrowser.open('http://'+HOST)
    server.serve_forever()
