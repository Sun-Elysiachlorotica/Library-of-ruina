from pathlib import Path
import json,re,urllib.request,xml.etree.ElementTree as ET,subprocess,html
from datetime import datetime,timezone,timedelta
from email.utils import parsedate_to_datetime
from urllib.parse import urlsplit,urljoin
from concurrent.futures import ThreadPoolExecutor
from difflib import SequenceMatcher

BJ=timezone(timedelta(hours=8))
now=datetime.now(BJ)
def day(r):return datetime.fromisoformat(r['time']).astimezone(BJ).date().isoformat()
base=Path('briefs')
base.mkdir(exist_ok=True)
def read(p,default):return json.loads(p.read_text('utf-8-sig')) if p.exists() else default
def save(p,obj):p.write_text(json.dumps(obj,ensure_ascii=False,indent=1)+'\n','utf8')
feeds=[
('彭博社','bloomberg.com','金融','https://feeds.bloomberg.com/markets/news.rss'),
('华尔街日报','wsj.com','国际','https://feeds.content.dowjones.io/public/rss/RSSWorldNews'),
('纽约时报','nytimes.com','国际','https://rss.nytimes.com/services/xml/rss/nyt/World.xml'),
('纽约时报','nytimes.com','科技','https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml'),
('BBC','bbc.co.uk','国际','https://feeds.bbci.co.uk/news/world/rss.xml'),
('CNBC','cnbc.com','经济','https://www.cnbc.com/id/100003114/device/rss/rss.html'),
('美联储','federalreserve.gov','经济','https://www.federalreserve.gov/feeds/press_all.xml'),

('中国外交部','mfa.gov.cn','中国','https://www.mfa.gov.cn/web/wjdt_674879/fyrbt_674889/')]
for name,domain,cat in [('白宫','whitehouse.gov','国际'),('路透社','reuters.com','国际'),('金融时报','ft.com','经济'),('日经亚洲','asia.nikkei.com','经济')]:
    feeds.append((name,domain,cat,'https://news.google.com/rss/search?q=site%3A'+domain+'+when%3A1d&hl=en-US&gl=US&ceid=US:en'))
official={'美联储','白宫','中国外交部'}
def host(link,domain):
    d=urlsplit(link)
    return d.scheme=='https' and ('.'+(d.hostname or '')).endswith('.'+domain)
def fetch(feed):
    name,domain,cat,url=feed
    via='news.google.com' in url
    result=[]
    state=dict(name=name,category=cat,via=via,ok=False)
    try:
        data=urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'HaitianLibrary RSS/1.0'}),timeout=22).read(4000000)
        if name=='中国外交部':
            items=[(urljoin(url,a),b,datetime.strptime(dt,'%Y%m%d').replace(tzinfo=BJ)) for a,dt,b in re.findall(r'<a href="(\./\d+/t(\d{8})_\d+.shtml)"[^>]*>([^<]+)</a>',data.decode())]
        else:
            items=[]
            for i in ET.fromstring(data).findall('.//item'):
                link=i.findtext('link','').strip()
                title=i.findtext('title','')
                if via:
                    src=i.find('source')
                    if src is None or not host(src.get('url',''),domain):continue
                    title=title.removesuffix(' - '+(src.text or ''))
                try:d=parsedate_to_datetime(i.findtext('pubDate')).astimezone(BJ)
                except (ValueError,TypeError):continue
                if host(link,'news.google.com' if via else domain):items.append((link,title,d))
        state['ok']=bool(items)
        for link,title,d in sorted(items,key=lambda x:x[2],reverse=True):
            t=' '.join(html.unescape(title).split())
            if 'Business, Politics, Economy and Tech News' in t or 'charts - FT.com' in t or 'Company Announcement' in t or re.search('Best High-Yield|^Opinion |^Form [0-9]',t):continue
            if not 5<len(t)<250 or not now-timedelta(days=2)<d<=now+timedelta(minutes=5):continue
            c=cat
            for label,words in [('军事','military|missiles?|airstrikes?|war|army|troops|ceasefire|strikes on'),('科技','semiconductor|ai|artificial intelligence|chipmaker|nvidia'),('金融','stocks?|bonds?|yields?|treasuries|dollar|oil prices'),('经济','inflation|tariffs?|gdp|trade deal|economy|interest rates?')]:
                if re.search(r'\b('+words+r')\b',t,re.I):c=label;break
            r=dict(time=d.isoformat(),source=name,category=c,url=link,title=t,via=via)
            if name=='中国外交部':r.update(summary=t.split('（20')[0],dateOnly=True)
            result.append(r)
    except Exception as e:print(name,str(e)[:100])
    state['count']=len(result)
    print(state,flush=True)
    return result,state

def key(r):return r['url'].split('?')[0]
def score(r):
    t=r.get('title','')+' '+r['summary']
    r['china']=bool(re.search(r'\b(china|chinese|beijing|taiwan|hong kong)\b|中国|北京|台湾|香港',t,re.I))
    return 3*(r['source'] in official)+3*bool(re.search(r'ceasefire|declares|invasion|earthquake|interest rate|tariff|sanctions|central bank|election|missile|停火|利率|制裁|空袭|地震|关税|导弹|大选',t,re.I))+2*bool(re.search(r'\b(trump|fed|war|nato|opec|gdp|inflation|strikes)\b|特朗普|战争',t,re.I))+min(3,len(r.get('related',[])))*2
def similar(a,b):
    if not a or not b or 'Company Announcement' in a:return False
    def words(t):return re.findall('[a-z0-9]+',t.lower())
    x,y=words(a),words(b)
    if re.findall(r'\d+',a)!=re.findall(r'\d+',b):return False
    if set(x+y)&{'not','denies','no','never'} and set(x)^set(y):return False
    return len(x)>=4 and (len(set(x)&set(y))/len(set(x+y))>=.72 or SequenceMatcher(None,sorted(x),sorted(y)).ratio()>.86)
def group(rs):
    out=[]
    for r in rs:
        r=r.copy()
        if 'title' in r and re.search(r'\b(airstrikes?|drone strike|military|missiles?|troops|ceasefire|army|strikes on)\b',r['title'],re.I):r['category']='军事'
        other=next((o for o in out if similar(o.get('title'),r.get('title'))),None)
        if not other:
            other=next((o for o in out if o['summary']==r['summary'] and '公告' not in r['summary']),None)
        if other:
            other.setdefault('related',[]).append(r)
        else:out.append(r)
    for r in out:
        r['rank']=score(r)
        r['important']=r['rank']>=3
    return out

days={}
for n in range(3):
    dt=(now-timedelta(days=n)).date().isoformat()
    days[dt]=read(base/(dt+'.json'),{'items':[]})
if not (base/'index.json').exists():
    for r in read(Path('news.json'),[]):
        r.pop('checked',None)
        days.setdefault(day(r),{'items':[]})['items'].append(r)
seen={key(r) for obj in days.values() for r in obj['items']}
with ThreadPoolExecutor(12) as pool:batches=list(pool.map(fetch,feeds))
fresh=[]
for batch,state in batches:
    count=0
    for r in batch:
        if key(r) in seen or day(r) not in days:continue
        seen.add(key(r));fresh.append(r);count+=1
        if count==6:break
pending=[r for r in fresh if 'summary' not in r]
if pending:
    p=subprocess.run(['node','scripts/translate.mjs'],input=json.dumps([r['title'] for r in pending]),text=True,capture_output=True)
    if p.returncode:print('::warning::Translation failed, retaining source titles');p.stdout=json.dumps(['']*len(pending))
    for r,s in zip(pending,json.loads(p.stdout),strict=True):
        if s and re.search('[一-龥]',s):
            r['summary']=s.replace('联邦储备局','美联储').replace('美联储局','美联储').replace('英维迪亚','英伟达').replace('唐纳德·特朗普','特朗普').strip()
            r['machine']=True
for r in fresh:
    if not r.get('summary'):r.update(summary=r['title'],originalOnly=True)
    if 'summary' in r:days[day(r)]['items'].append(r)
live=[]
for dt,obj in days.items():
    if not obj['items']:continue
    obj['items'].sort(key=lambda r:datetime.fromisoformat(r['time']),reverse=True)
    events=group(obj['items'])
    live.extend(events)
    if dt<now.date().isoformat() or now.hour>=21:
        picks=[]
        for r in sorted(events,key=lambda x:-x['rank']):
            if sum(x['category']==r['category'] for x in picks)<5:picks.append(r)
            if len(picks)==12:break
        picks.extend(r for r in events if r not in picks and len(picks)<10)
        obj['digest']=[r['url'] for r in picks]
    obj['events']=events
    save(base/(dt+'.json'),obj)
if live:
    live[0]['checked']=now.isoformat()
    save(Path('news.json'),live[:80])
save(base/'index.json',dict(checked=now.isoformat(),feeds=[s for _,s in batches],dates=sorted([p.stem for p in base.glob('20*.json')],reverse=True)))
