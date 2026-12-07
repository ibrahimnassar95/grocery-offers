#!/usr/bin/env python3
"""Build data/offers.json from online.json (extract_online.py output) + data/othaim_flyer.json.
usage: build_data.py FETCH_ISO_DATE online.json othaim_flyer.json out offers.json"""
import sys,json,re,datetime
fetch,online,oth,out=sys.argv[1:5]
AR=str.maketrans('٠١٢٣٤٥٦٧٨٩٫','0123456789.')
def n(s): return (s or '').translate(AR).lower()
CATS=[('meat','لحوم ودواجن وأسماك',r'chicken|beef|lamb|meat|camel|fish|shrimp|sadia|دجاج|لحم|لحوم|سمك|روبيان|كبد|برجر|ستربس|مفروم|فيليه|حاشي|kofta|steak'),
('dairy','ألبان وبيض وأجبان',r'milk|egg|cheese|butter|labneh|yogh?urt|cream|laban|حليب|بيض|جبن|جبنة|زبدة|لبنة|لبن|زبادي|قشطة|شبيهة|روب|نيدو|nido'),
('bakery','مخبوزات',r'bread|toast|tortilla|croissant|bun|bakery|خبز|توست|تورتيلا|كرواسون|صامولي|كيك|معمول'),
('drinks','مشروبات',r'juice|water|cola|pepsi|drink|tea|coffee|nescafe|cordial|soda|energy|عصير|مياه|ماء|شاي|قهوة|مشروب|بيبسي|كولا|شراب'),
('produce','خضار وفواكه وتمور',r'apple|banana|onion|potato|tomato(?! paste)|strawberr|dates|orange|grape|lemon|cucumber|fruit|vegetable|تفاح|موز|بصل|بطاطس|طماطم|فراولة|تمر|رطب|برتقال|عنب|ليمون|خيار|فواكه|خضار'),
('snacks','حلويات وسناكس',r'chocolate|biscuit|cookie|chips|wafer|candy|snack|cake|ice cream|nuts|جلاكسي|شوكولاتة|شوكولا|بسكويت|شيبس|ويفر|حلوى|حلاوة|مكسرات|آيس كريم|ايس كريم|كورن|بوب كورن|لوكر|كادبوري|cadbury|galaxy|ferrero|kinder|lays|doritos'),
('clean','تنظيف وعناية',r'detergent|washing|laundry|softener|dish|soap|shampoo|tissue|toilet|cleaner|bleach|fairy|ariel|persil|comfort|dettol|nivea|dove|lotion|منظف|غسيل|غسالات|صابون|شامبو|مناديل|منعم|مبيض|مطهر|فيري|فاري|اريال|معجون اسنان|toothpaste'),
('grocery','بقالة ومعلبات',r'.*')]
def cat(name):
    t=n(name)
    for k,l,rx in CATS:
        if re.search(rx,t): return k
    return 'grocery'
CATNAMES={k:l for k,l,_ in CATS}
UNIT={'kg':1000,'كجم':1000,'كغ':1000,'كيلو':1000,'g':1,'gm':1,'جم':1,'جرام':1,'غرام':1,'غم':1,'l':1000,'ltr':1000,'لتر':1000,'ml':1,'مل':1}
SZ=re.compile(r'(?:(\d+)\s*[x×*]\s*)?(\d+(?:\.\d+)?)\s*(kg|كجم|كغ|كيلو|gm|g|جم|جرام|غرام|غم|ltr|l|لتر|ml|مل)\b',re.I)
def size(name):
    t=n(name).replace('،',' ')
    m=SZ.search(t)
    if not m:
        m2=re.search(r'(\d+)\s*(pcs|pieces|حبة|حبه|قطعة)',t)
        return None
    mult=int(m.group(1) or 1); val=float(m.group(2))*UNIT[m.group(3)]
    return mult*val
# Curated comparison groups: (key, label, include-regex, exclude-regex, exact total size in g/ml or None, extra-regex)
GROUPS=[
('sugar5','سكر 5 كجم',r'sugar|(?<![أا])سكر',r'cube|مكعب|brown|بني|sweetener|ستيفيا|powder|بودرة|syrup|rice|قصب|شراب|cane',5000,None),
('sugar10','سكر 10 كجم',r'sugar|(?<![أا])سكر',r'cube|مكعب|brown|بني|sweetener|ستيفيا|powder|بودرة|syrup|قصب|شراب|cane',10000,None),
('eggs30','بيض أبيض 30 حبة',r'\begg|(?<![أا])بيض',r'chocolate|شوكولا|بياض|mayonnaise|مايونيز|noodle|quail|سمان|dessert',None,r'30'),
('basmati5','أرز بسمتي 5 كجم',r'basmati|بسمتي|بسماتي',r'',5000,None),
('basmati10','أرز بسمتي 10 كجم',r'basmati|بسمتي|بسماتي|sella|سيلا',r'',10000,None),
('sunoil15','زيت دوار الشمس 1.5 لتر',r'sunflower|دوار الشمس',r'twin|x ?2|2 ?x|×|\+|blend|مزدوج|2×|عبوتين',1500,None),
('olive500','زيت زيتون بكر ممتاز 500 مل',r'extra virgin|بكر ممتاز',r'x2|pomace|بوميس|blend|مخلوط|مزيج|refined',500,None),
('olive1l','زيت زيتون بكر ممتاز 1 لتر',r'extra virgin|بكر ممتاز',r'x2|pomace|بوميس|blend|مخلوط|مزيج|refined',1000,None),
('milkpowder','حليب بودرة 2.25 كجم',r'milk|حليب',r'',2250,r'powder|بودرة'),
('chicken2kg','صدور دجاج 2 كجم',r'chicken breast|صدور دجاج',r'',2000,None),
('honey500','عسل 500 جم',r'honey|عسل',r'',500,None),
('ghee400','سمن 400 جم',r'ghee|سمن',r'',400,None),
('tea100','شاي أسود أكياس 100 كيس',r'tea|شاي',r'green|mint|أخضر|اخضر|نعناع|1\.5 x',None,r'100'),
('butter1kg','زبدة / شبيهة زبدة 1 كجم',r'butter|زبدة',r'',1000,None),
]
def match_group(text,sz):
    t=n(text)
    for k,l,inc,exc,gsz,extra in GROUPS:
        if not re.search(inc,t): continue
        if exc and re.search(exc,t): continue
        if gsz is not None and (sz is None or abs(sz-gsz)>1): continue
        if extra and not re.search(extra,t): continue
        return k,l
    return None,None
recs=[]
for r in json.load(open(online)):
    if r['store']=='carrefour' and not (r.get('was') and r['was']>r['price']): continue
    recs.append(r)
for pg,ar,en,p,w in json.load(open(oth))['items']:
    recs.append(dict(store='othaim',name=ar,name_en=en,price=p,was=w,label=None,end='2026-12-08',page=pg,src='othaim flyer p.'+str(pg),lang='ar'))
fd=datetime.date.fromisoformat(fetch[:10])
out_recs=[]
for i,r in enumerate(recs):
    nm=r['name']; en=r.get('name_en') or nm
    c=cat(nm+' '+en)
    if r['store']=='lulu' and re.search(r'tv|smart|inch',nm,re.I): continue
    sz=size(en) or size(nm)
    k,kl=match_group(nm+' '+en,sz) if not (r.get('label') and 'OFF' not in str(r['label']) and not str(r['label']).endswith('أقل')) else (None,None)
    end=r.get('end')
    if end=='ends-in-hours': end=fetch[:10]
    w=r.get('was'); pct=round((1-r['price']/w)*100) if w and w>r['price'] else None
    o=dict(id=i+1,store=r['store'],name=nm,price=round(r['price'],2),was=w,pct=pct,cat=c,end=end)
    if r.get('name_en'): o['name_en']=r['name_en']
    if r.get('label') and not str(r['label']).endswith('أقل') and 'OFF' not in str(r['label']): o['promo']=r['label']
    if r.get('url'): o['url']=r['url']
    if sz: o['size']=sz
    if k: o['gkey']=k;o['glabel']=kl
    out_recs.append(o)
# groups: gkey with >=2 stores
from collections import defaultdict
G=defaultdict(list)
for o in out_recs:
    if 'gkey' in o: G[o['gkey']].append(o)
groups=[]
for k,v in G.items():
    stores={o['store'] for o in v}
    if len(stores)>=2:
        groups.append(dict(key=k,label=v[0]['glabel'],ids=[o['id'] for o in v]))
        for o in v: o['group']=k
for o in out_recs:
    o.pop('gkey',None);o.pop('glabel',None)
meta=dict(updated=fetch,stores=dict(
 othaim=dict(name='العثيم',src='https://www.othaimmarkets.com/ar/offers/weekly-promotions',kind='flyer',valid_from='2026-12-02',valid_to='2026-12-08',note='من منشور العروض الأسبوعي (PDF)، الصفحات 1-6 و8 فقط'),
 panda=dict(name='بنده',src='https://panda.sa/ar/plp?collection=discounted',kind='online',note='قسم العروض في المتجر الإلكتروني'),
 lulu=dict(name='لولو',src='https://gcc.luluhypermarket.com/en-sa/offers-sa/c/top-deals/',kind='online',note='صفحة أفضل العروض في المتجر الإلكتروني'),
 carrefour=dict(name='كارفور',src='https://www.carrefourksa.com/mafsau/en/n/c/clp_carrefouroffers',kind='online',note='صفحات عروض البقالة والألبان والمشروبات في المتجر الإلكتروني')),
 cats=CATNAMES)
json.dump(dict(meta=meta,groups=groups,offers=out_recs),open(out,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
from collections import Counter
print(Counter(o['store'] for o in out_recs),len(groups));print(Counter(o['cat'] for o in out_recs))
for g in sorted(groups,key=lambda g:-len(g['ids']))[:40]:
    print(g['label'],[(o['store'],o['price']) for o in out_recs if o['id'] in g['ids']])
