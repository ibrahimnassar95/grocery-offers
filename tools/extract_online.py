#!/usr/bin/env python3
"""Normalize raw extractions (Lulu text dump, Panda JSON, Carrefour JSONL) into offers records.
usage: extract_online.py FETCH_DATE(YYYY-MM-DD) lulu.txt panda.json carrefour.jsonl out.json"""
import sys,json,re
fd,lulu,panda,carr,out=sys.argv[1:6]
recs=[]
num=re.compile(r'^[\d,]+(\.\d+)?$')
# ---- Lulu
lines=[l.strip() for l in open(lulu,encoding='utf8').read().split('\n')]
i=lines.index('Discount')+1 if 'Discount' in lines else 0
blocks=[];cur=[]
for l in lines[i:]:
    if l=='0': 
        if cur: blocks.append(cur)
        cur=[]
    elif l.startswith('Social'): break
    else: cur.append(l)
if cur: blocks.append(cur)
for b in blocks:
    nums=[x for x in b if num.match(x)]
    pct=[x for x in b if x.endswith('% OFF')]
    txt=[x for x in b if not num.match(x) and not x.endswith('% OFF') and x not in('Gluten Free',)]
    if not nums or len(txt)<2: continue
    brand,name=txt[0],txt[-1]
    price=float(nums[0].replace(',',''));was=float(nums[1].replace(',','')) if len(nums)>1 else None
    recs.append(dict(store='lulu',name=name,brand=brand,price=price,was=was,label=pct[0] if pct else None,end=None,src='gcc.luluhypermarket.com/en-sa/offers-sa/c/top-deals/',lang='en'))
# ---- Panda
for r in json.load(open(panda))['structured']:
    if not r['avail']: continue
    nm=r['name']; sz=(r['size'] or '')+' '+(r['unit'] or '')
    if r['size'] and r['size'] not in nm: nm=nm+' '+sz.strip()
    recs.append(dict(store='panda',name=nm,brand=r['brand'],price=r['price'],was=r['was'],label=r['label'],end=None,barcode=r['barcode'] or None,src='panda.sa/ar/plp?collection=discounted',cat_src=r['cat'],lang='ar'))
# ---- Carrefour
seen=set()
for l in open(carr,encoding='utf8'):
    r=json.loads(l)
    if r['id'] in seen: continue
    seen.add(r['id']);t=r['txt'];
    if 'SAR' not in t: continue
    k=t.index('SAR');
    try: price=float(t[k+1].replace(',',''))
    except: continue
    was=None
    if k+2<len(t) and num.match(t[k+2].replace(',','')): was=float(t[k+2].replace(',',''))
    pct=[x for x in t if x.endswith('% OFF')]
    ends=[x for x in t if x.startswith('Ends in')]
    recs.append(dict(store='carrefour',name=r['name'],price=price,was=was,label=pct[0] if pct else None,end='ends-in-hours' if ends else None,ends_text=ends[0] if ends else None,url=r['url'],src='carrefourksa.com/mafsau/en/c/'+r['cat'],lang='en'))
json.dump(recs,open(out,'w',encoding='utf8'),ensure_ascii=False)
from collections import Counter
print(Counter(r['store'] for r in recs))
