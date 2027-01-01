import urllib.request as u,json,concurrent.futures as c
from pathlib import Path
out=Path('apps/web/src/municipal.json')
source=json.loads(out.read_text(encoding='utf-8-sig'))
rows={r['id']:r for r in source['rows']}
def fetch(key):
 url=source['url'].replace('2024',str(key)) if len(key)==4 and key.startswith('20') else source['url'].replace('4400',key)
 raw=u.urlopen(url,timeout=40).read()
 data=json.loads(raw)
 assert data['total_cell_count']==len(data['cells'])
 Path('.staging/'+key+'.raw').write_bytes(raw)
 fields={r['demarcation.code']:r['amount.sum'] for r in data['cells'] if r['demarcation.code'] in rows and r['item.code']==('4400' if key.startswith('20') else key) and r['amount.sum'] is not None and rows[r['demarcation.code']]['name']==r['demarcation.label']}
 print(key,len(fields),fields.get('CPT'))
 return key,{'url':url,'values':fields}
with c.ThreadPoolExecutor(4) as pool:
 d=dict(pool.map(fetch,['2022','2023','2025','3100','3200','3300','3800','2900','1800']))
assert d['3100']['values']['CPT']==17201029675
Path('apps/web/src/detail.json').write_text(json.dumps(d,separators=(',',':')))

