"""Build the offline, searchable review without embedding footage or pose data."""
import csv,json
from pathlib import Path
from html import escape

root=Path('D:/AI_Datasets/Beta52')
rows=json.loads((root/'results.json').read_text())
unique={r['key']:r for r in rows}
matched={r['id'] for r in rows if r['exact']}
presets={r['id']:r['name'] for r in rows}
assert len(presets)==52
unmatched=sorted(presets[k] for k in presets.keys()-matched)
labeled=[r for r in rows if r['label'] is not None]
def metrics(group):
    parts=[]
    for v in ['before','after']:
        errors=[abs(r[v]['count']-r['label']) for r in group]
        parts.extend([f'{errors.count(0)}/{len(group)}',f'{sum(errors)/len(group):.2f}'])
    return parts
summary=[]
for name,group in [('Tuning set, including variations',[r for r in labeled if not r['key'].endswith('_wger')]),
                   ('Tuning set, matched only',[r for r in labeled if not r['key'].endswith('_wger') and r['exact']]),
                   ('Separate wger review',[r for r in labeled if r['key'].endswith('_wger')])]:
    a,b,c,d=metrics(group)
    print(name,a,b,c,d)
    summary.append(f'<tr><td>{name}</td><td>{a}</td><td>{c}</td><td>{b}</td><td>{d}</td></tr>')
headers=['Exercise','Video exercise','Clip','Match','Manual','v0.2','v0.3','Visible','Review','URL']
table=[]
with (root/'Tempo-0.3.csv').open('w',newline='',encoding='utf-8-sig') as f:
    w=csv.writer(f)
    w.writerow(headers)
    for r in sorted(rows,key=lambda x:(x['name'],x['key'])):
        a,b,y=r['before']['count'],r['after']['count'],r['label']
        flag='Unscored' if y is None else 'Exact' if b==y else 'Miss'
        kind='Matched' if r['exact'] else 'Proxy'
        fields=[r['name'],r['source'],r['key'],kind,y,a,b,str(r['after']['coverage'])+'%',flag]
        w.writerow(fields+[r['url']])
        cls='low' if r['after']['coverage']<70 else ''
        cells=''.join('<td>'+escape(str(v if v is not None else '—'))+'</td>' for v in fields)
        table.append(f'<tr class="{cls}" data-type="{kind} {flag}"><td><a href="{escape(r["url"])}">Video</a></td>{cells}</tr>')
page="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tempo | 52 exercise review</title>
<style>
*{box-sizing:border-box}body{font:15px/1.55 system-ui;background:#101217;color:#f4f4f8;margin:4vw}h1{font-size:clamp(30px,5vw,62px);margin:0;letter-spacing:-.04em}h2{margin:26px 0 8px}small,a,b{color:#ceff54}small{letter-spacing:.16em}p{color:#c9cbd6;max-width:94ch}section{overflow:auto;max-height:68vh;border:1px solid #373944;border-radius:12px}table{border-collapse:collapse;width:100%;font-size:14px;text-align:left}td,th{padding:12px;border-bottom:1px solid #32333c}th{position:sticky;top:0;background:#282638;color:#d7c6ff;white-space:nowrap}.low td:nth-child(9){color:#ffad82}input,select{background:#21232a;border:1px solid #494961;border-radius:10px;font:inherit;color:inherit;padding:10px;margin:6px 5px 14px 0}tr:hover{background:#21232d}</style>
<small>TEMPO / ANDROID 0.3</small><h1>Exercise review</h1>
""" + f"""<p><b>{len(unique)} videos</b> · {sum(r['frames'] for r in unique.values()):,} sampled frames · {len(matched)} matched presets · {len(unmatched)} proxy-only presets</p>
<p>Exact means the full clip count equalled a manual estimate. Mean error is the average absolute difference in reps per clip. This measures counts, not technique. The matched tuning row is a subset.</p>
<section><table><thead><tr><th>Review set</th><th>Exact 0.2</th><th>Exact 0.3</th><th>Mean error 0.2</th><th>Mean error 0.3</th></tr></thead><tbody>{''.join(summary)}</tbody></table></section>
<h2>Still need matching footage</h2><p>{' · '.join(unmatched)}</p>
<p>Manual references cover {len(labeled)} clips across {len(set(r['id'] for r in labeled))} presets. Counts came from sampled frames and may miss fast or truncated reps. Both MuscleWiki groups informed tuning. Eight wger clips were scored separately. All presets remain Beta.</p>
<h2>Clip review</h2>
<p>Visible is the percentage of sampled frames with usable joint angles. Orange indicates less than 70%. Two seated knee tuck videos labelled Reverse Crunch by the source were replayed under both presets. They count once each in video totals. A dash means no manual reference.</p>
<input id="q" placeholder="Find exercise" aria-label="Search"><select id="filter" aria-label="Filter"><option value="">All tests</option><option>Miss</option><option>Exact</option><option>Unscored</option><option>Proxy</option><option>Matched</option></select><b id="n"></b>
<section><table><thead><tr><th>Source</th>{''.join('<th>'+h+'</th>' for h in headers[:-1])}</tr></thead><tbody id="data">{''.join(table)}</tbody></table></section>"""
page+="""
<script>const q=document.querySelector('#q'),filter=document.querySelector('#filter');
function update(){let n=0;for(const r of document.querySelectorAll('#data tr')){
r.hidden=!(r.textContent.toLowerCase().includes(q.value.trim().toLowerCase())&&r.dataset.type.includes(filter.value));if(!r.hidden)n++}
document.querySelector('#n').textContent=n+' tests'}q.oninput=filter.onchange=update;update()</script></html>"""
(root/'Tempo-0.3.html').write_text(page,encoding='utf8')
