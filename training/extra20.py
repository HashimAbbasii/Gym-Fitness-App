"""Keep previously unused 12-rep exercise clips separate from development replays."""
from fetch19 import root,json,index,fetch,cf
from views19 import extract
seen={r['name'] for r in json.loads((root/'manifest.json').read_text())}
rows=[dict(r,split='extra') for i in range(4) for r in index(i) if r['name'] not in seen and r['count'] in (12,15) and r['move'] not in ('others','pommelhorse','battle_rope')]
def prepare(r):
    fetch(r)
    extract(r)
with cf.ThreadPoolExecutor(3) as pool:list(pool.map(prepare,rows))
(root/'extra20.json').write_text(json.dumps(rows))
