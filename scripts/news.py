import json, re, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import urlsplit
from concurrent.futures import ThreadPoolExecutor

feeds = [
 ("彭博社","bloomberg.com","金融","https://feeds.bloomberg.com/markets/news.rss"),
 ("华尔街日报","wsj.com","国际","https://feeds.content.dowjones.io/public/rss/RSSWorldNews"),
 ("纽约时报","nytimes.com","国际","https://rss.nytimes.com/services/xml/rss/nyt/World.xml"),
 ("纽约时报","nytimes.com","科技","https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml"),
]
now=datetime.now(timezone.utc)
def get(feed):
    name,domain,cat,url=feed
    results=[]
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'HaitianLibrary RSS/1.0'})
        root=ET.fromstring(urllib.request.urlopen(req,timeout=25).read(4000000))
        for item in root.findall('.//item'):
            link=item.findtext('link','').strip()
            title=' '.join(item.findtext('title','').split())
            dest=urlsplit(link)
            if dest.scheme!='https' or not ('.'+(dest.hostname or '')).endswith('.'+domain) or not 5<len(title)<240: continue
            try: d=parsedate_to_datetime(item.findtext('pubDate')).astimezone(timezone.utc)
            except (ValueError,TypeError): continue
            if not now-timedelta(days=2)<d<=now+timedelta(minutes=10): continue
            c='军事' if re.search(r'\b(military|missiles?|troops|airstrikes?|war|army|counteroffensive)\b',title,re.I) else cat
            results.append(dict(time=d.isoformat(),source=name,category=c,url=link,title=title))
            if len(results)>=6: break
    except Exception as e: print(name,type(e).__name__,str(e)[:120])
    print(name,cat,len(results))
    return results

path=Path('news.json')
rows=json.loads(path.read_text('utf-8-sig'))
seen={r['url'].split('?')[0] for r in rows}
fresh=[]
with ThreadPoolExecutor(4) as pool: batches=list(pool.map(get,feeds))
if not any(batches): raise RuntimeError('No recent RSS items')
for batch in batches:
    for r in batch:
        key=r['url'].split('?')[0]
        if key not in seen:
            seen.add(key)
            fresh.append(r)
if fresh:
    from transformers import MarianMTModel, MarianTokenizer
    model='Helsinki-NLP/opus-mt-en-zh'
    tok=MarianTokenizer.from_pretrained(model)
    mt=MarianMTModel.from_pretrained(model)
    for i in range(0,len(fresh),6):
        chunk=fresh[i:i+6]
        inputs=tok([r['title'] for r in chunk],return_tensors='pt',padding=True)
        out=mt.generate(**inputs,max_new_tokens=100,num_beams=3)
        for r,s in zip(chunk,tok.batch_decode(out,skip_special_tokens=True)):
            if re.search('[一-龥]',s):
                r['summary']=s.strip()
                rows.append(r)
rows.sort(key=lambda r:datetime.fromisoformat(r['time']),reverse=True)
rows=rows[:80]
rows[0]['checked']=now.isoformat()
for r in rows[1:]: r.pop('checked',None)
path.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n','utf8')
