"""Test bounded inference against batched causal outputs and measure event timing."""
from run19 import *
import csv
from collections import defaultdict
net=load()
manifest=json.loads((root/'manifest.json').read_text())
audit={r['filename']:r for r in csv.DictReader(open('training/views19.csv'))}
assert len(audit)==len(manifest)==73
for r in manifest:
    path=root/r['name']
    assert path.stat().st_size==r['size']
    assert int(audit[path.name]['reference'])==r['count']
    data=np.load(path.with_suffix('.npz'))
    assert abs(data['y'].sum()-r['count'])<.2
    assert np.isfinite(data['x']).all()
# Check every prefix of one uninterrupted input against the fixed 31-sample window.
x=torch.tensor(np.load((root/manifest[0]['name']).with_suffix('.npz'))['x'].T)[None]
with torch.inference_mode():
    expected=net(x)[0,0]
    bounded=torch.stack([net(x[:,:,max(0,i-30):i+1])[0,0,-1] for i in range(x.shape[-1])])
    torch.testing.assert_close(expected,bounded,atol=1e-6,rtol=1e-5)
print('Clip integrity, target mass and causal output parity passed')
scores=json.loads((root/'scores.json').read_text())
hits=pred=actual=0
for r in scores:
    if r['split']!='test':continue
    cap=cv2.VideoCapture(str(root/r['name']))
    tolerance=cap.get(5)*.5
    cap.release()
    ends=r['marks'][1::2]
    actual+=len(ends)
    pred+=len(r['events'])
    for event in r['events']:
        while ends and ends[0]<event-tolerance:ends.pop(0)
        if ends and abs(ends[0]-event)<=tolerance:
            hits+=1
            ends.pop(0)
print('Matched within 500ms, predicted, labelled',hits,pred,actual)
