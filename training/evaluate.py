"""Score every video in the locked evaluation manifest with no exclusions after inference."""
from validate import score
from count import *

if __name__=='__main__':
    rows=json.loads(Path(__file__).with_name('blind.json').read_text())
    split=json.loads((ROOT/'split.json').read_text())
    assert not set(r['key'] for r in rows).intersection(split['train']+split['val'])
    net=load()
    for r in rows:
        key=r['key']
        path=DATA/(key+'.mp4')
        if path.stat().st_size!=r['size']:raise ValueError(path)
        cache=ROOT/(key+'.npy')
        rgb=estimates(net,np.load(cache) if cache.exists() else pixels(path))
        pose=estimates(net,extract(DATA/(key+'.multi.json')))
        r.update(combine(np.r_[rgb,pose]))
        r.update(rgb=round(float(rgb.mean())),pose=round(float(pose.mean())))
    lines=['# Offline counter evaluation','',
        'Wger recordings held out from training and checkpoint selection. People and gym locations may overlap earlier footage. Manual counts use sampled frames. Review flags mark disagreement between model inputs and never exclude a prediction.','',
        '| Input | Scored | Exact | MAE (reps) |','|---|---:|---:|---:|']
    for name,k in [('Appearance','rgb'),('Landmarks','pose'),('Combined','count')]:
        values=score(rows,k)
        lines.append('| '+' | '.join(map(str,(name,*values)))+' |')
        print(name,values)
    lines.extend(['','| Video | Exercise | Reference | Appearance | Landmarks | Combined | Review | Note |','|---|---|---:|---:|---:|---:|---|---|'])
    for r in rows:
        lines.append('| '+' | '.join(map(str,('['+r['key']+']('+r['url']+')',r['id'],r['label'] if r['label'] is not None else '—',r['rgb'],r['pose'],r['count'],r['review'],r['notes'])))+' |')
    Path(__file__).with_name('results.md').write_text('\n'.join(lines)+'\n',encoding='utf8')
    (ROOT/'predictions.json').write_text(json.dumps(rows,indent=2))
