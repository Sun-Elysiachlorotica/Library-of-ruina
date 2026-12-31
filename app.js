'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const floors = ['全部楼层','微纳科技','自然科学','机械工程','机电控制','编程算法','产业研究','经济金融','历史人文','文学创作','浮生杂记'];
const groups = [...new Set(catalog.map(b=>b.group))].sort((a,b)=>a-b);
const groupNames = new Map(catalog.map(b=>[b.group,b.folder]));
const modes = {all:'全部馆藏',recent:'阅读记录',saved:'我的收藏'};
const inks = ['#dfb266','#3f9691','#536caa','#a66437','#515ba0','#66854d','#8c6834','#3a7862','#775187','#a1374b','#98612c'];
const tones = ['#e7ba74','#7bccbc','#92baf5','#efac73','#a3a9f6','#aaca84','#dfbc77','#84c8a5','#c4a1d9','#f2989f','#eec17f'];
const icons = {
  folder:'M2 6a2 2 0 0 1 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2ZM2 10h20',
  shelf:'M3 4h4v16H3zM10 4v16m3-15 4-1 4 15-4 1zM3 8h4m-4 8h4',
  bookmark:'M6 3h12v18l-6-4-6 4Z',
  history:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l4 2',
  external:'M6 18 19 5M7 5h12v12', search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  x:'M5 5l14 14M5 19 19 5', tower:'M4 21h16M6 21V8l6-6 6 6v13M3 10h18M9 14h6m-6 3h6',
  diamond:'M12 2 21 12 12 22 3 12zM12 8l3 4-3 4-3-4z',
  open:'M2 4q6-1 10 3 4-4 10-3v15q-5-1-10 2-5-3-10-2zM12 7v14',
  sort:'M6 3v18m-4-4 4 4 4-4M11 5h11M11 10h8m-6 5h3',
  down:'M6 9l6 6 6-6',grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
  back:'M21 12H3l7-7M3 12l7 7',arrow:'M3 12h18l-7-7m7 7-7 7',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  download:'M12 2v14m-5-5 5 5 5-5M4 16v5h16v-5',
  0:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  1:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  2:'M3 3C9-2 26 16 21 21S-2 9 3 3Zm18 0C15-2-2 16 3 21S26 9 21 3ZM13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  3:'M10 2h4l1 3 2 1 3-1 2 4-2 2v2l2 2-2 4-3-1-2 1-1 3h-4l-1-3-2-1-3 1-2-4 2-2v-2L2 9l2-4 3 1 2-1zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  4:'M14 1 4 14h7l-1 9 10-14h-7zM3 4h4m10 16h4',
  5:'M8 6 2 12l6 6M16 6l6 6-6 6M14 3l-4 18',
  6:'M2 20h20M4 17V9h4v8m2 0V3h4v14m2 0v-6h4v6',
  7:'M12 2v19M7 21h10M3 7l9-3 9 3M5 7l-4 8q4 5 8 0zm14 0-4 8q4 5 8 0zM2 15h6m8 0h6',
  8:'M2 8l10-6 10 6H2Zm3 3v7m5-7v7m4-7v7m5-7v7M2 21h20',
  10:'M3 5h18v14H3zM3 5l9 8 9-8M3 19l7-8m11 8-7-8',
  9:'M3 22 17 8M7 18Q6 3 22 2q0 6-2 9l-5 1 3 1q-4 5-11 5Z'
};
function symbol(name){
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${name==='github'?
    '<path fill="currentColor" stroke="none" d="M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-2.06c-3.06.66-3.7-1.3-3.7-1.3-.5-1.27-1.22-1.61-1.22-1.61-1-.68.07-.67.07-.67 1.11.08 1.69 1.14 1.69 1.14.98 1.68 2.57 1.2 3.2.92.1-.71.38-1.2.69-1.48-2.44-.28-5-1.22-5-5.44 0-1.2.43-2.19 1.13-2.96-.11-.28-.49-1.4.11-2.92 0 0 .93-.3 3.03 1.13a10.5 10.5 0 0 1 5.51 0c2.1-1.43 3.02-1.13 3.02-1.13.61 1.52.23 2.64.12 2.92a4.3 4.3 0 0 1 1.13 2.96c0 4.23-2.57 5.16-5.02 5.43.39.34.74 1.01.74 2.04v3.03c0 .3.2.64.76.53A11 11 0 0 0 12 1Z"/>':
    `<path d="${icons[name]}"/>`}</svg>`;
}
const icon = n => '<i>'+symbol(n)+'</i>';
document.querySelectorAll('[data-i]').forEach(i=>i.innerHTML=symbol(i.dataset.i));

function cover({c,id}) {
  const gold='#ffdb8d', color=inks[c], roman=['','I','II','III','IV','V','VI','VII','VIII','IX','X'][c];
  return `<div class="cover"><svg viewBox="0 0 86 120" aria-hidden="true">
    <defs><linearGradient id="v${id}" x2=".85" y2="1">
    <stop stop-color="#fff" stop-opacity=".07"/><stop offset=".28" stop-opacity=".34"/><stop offset=".73" stop-opacity=".52"/><stop offset="1" stop-opacity=".24"/></linearGradient></defs>
    <path d="M1 6Q2 2 7 2H85V119H6Q1 118 1 114Z" fill="#1c1310"/>
    <path d="M4 113H83V117H6Z" fill="#d4b483"/><path d="M6 115H83" stroke="#907749"/>
    <path fill="${color}" d="M1 114V6Q2 1 7 1H85V113H6Q3 113 1 116Z"/>
    <path d="M1 114V6Q2 1 7 1H85V113H6Q3 113 1 116Z" fill="url(#v${id})"/>
    <path d="M3 4V112M10 2V113" stroke="#000" opacity=".5" stroke-width="2"/>
    <g fill="none" stroke="${gold}" stroke-width=".85"><path d="M6 2v109M14 6h66v102H14Z" opacity=".68"/>
    <path d="M2 11h7m-7 3h7m-7 85h7m-7 3h7M23 9h48l6 6v84l-6 6H23l-6-6V15Z"/>
    <path d="M14 22 30 6M64 6l16 16m0 70-16 16m-34 0L14 92M47 25 73 57 47 89 21 57Z"/>
    <circle cx="47" cy="57" r="22"/><circle cx="47" cy="57" r="19" stroke-dasharray="1 2"/>
    <path d="M43 20l4-5 4 5-4 6ZM17 51l5 6-5 6m60-12-5 6 5 6M33 96h6m16 0h6"/></g>
    <g transform="translate(34 44) scale(1.07)" stroke="${gold}" stroke-width="1.5" fill="none" stroke-linejoin="round"><path d="${icons[c]}"/></g>
    <text x="47" y="99" font-size="9" text-anchor="middle" fill="${gold}" font-family="Georgia">${roman}</text>
  </svg></div>`;
}

const bookById = new Map(catalog.map(b=>[b.id,b]));
const volumes = [497,499,498,502,500,501];
const storageKey='haitian.library.v1';
let prefs={};
try { prefs=JSON.parse(localStorage.getItem(storageKey))||{}; } catch {}
for(const key of ['saved','recent']){
  prefs[key]=Array.isArray(prefs[key]) ? prefs[key].filter(id=>bookById.has(id)) : [];
}
function persist(){
  try {localStorage.setItem(storageKey,JSON.stringify(prefs));} catch {}
}
const normalize = text => text.normalize('NFKC').toLowerCase();
const title = b => normalize(b.t);
const meta = b => normalize([b.t,b.k,b.d,b.date,floors[b.c],b.folder,b.p?'PDF':'网页'].join(' '));
let mode='all',floor=0,group=0,page=1,index=null,indexRequest,toastTimer;
function loadIndex(){
  if(!indexRequest) indexRequest=fetch('search.json?v=journal1').then(res=>res.json()).then(data=>{
    for(const b of catalog) data[b.id]=normalize(data[b.id]||'');
    index=data;
  }).catch(()=>{index=false;indexRequest=null;}).finally(()=>{if($('query').value)render();});
}
function notify(text){
  $('toast').textContent=text;
  $('toast').style.opacity=1;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('toast').style.opacity=0,1700);
}
function mark(el,on){
  el.classList.toggle('active',on);
  el.setAttribute('aria-pressed',on);
}
function markSaved(el,id){
  const on=prefs.saved.includes(id);
  el.classList.toggle('on',on);
  el.setAttribute('aria-pressed',on);
  el.title=on?'取消收藏':'收藏';
  el.setAttribute('aria-label',el.title+' '+bookById.get(id).t);
}
function excerpt(b,words){
  if(!words.length||!index||words.every(w=>meta(b).includes(w)))return esc(b.d);
  const term=words.find(w=>!meta(b).includes(w));
  const text=index[b.id],start=text.indexOf(term);
  if(start<0)return esc(b.d);
  const end=start+term.length;
  return (start>10?'…':'')+esc(text.slice(Math.max(0,start-10),start))+
    '<mark>'+esc(text.slice(start,end))+'</mark>'+esc(text.slice(end,end+44))+(text.length>end+44?'…':'');
}
function card(b,words){
  return `<div class="item" style="--tone:${tones[b.c]}">
    <button class="book" data-read="${b.id}" title="${esc(b.t)}">${cover(b)}
    <div class="copy"><b>${b.group===1007?(b.seq===8?"结业汇总":"第 "+b.seq+" 章") : esc(b.k)}</b><h3>${esc(b.t)}</h3><p>${excerpt(b,words)}</p></div></button>
    <button class="flag" data-fav="${b.id}">${icon('bookmark')}</button>
    ${window.progressMark?.(b)||""}<div class="foot"><span>${b.date?'POST':b.p?'PDF':'WEB'}</span><span>${b.date||('约 '+Math.max(1,Math.ceil(b.n/420))+' 分钟')}</span>
    <button data-read="${b.id}">阅读 ${icon('arrow')}</button></div></div>`;
}
function paginate(pages){
  if(pages<2){$('pages').innerHTML='';return;}
  const btn=(n,label=''+n,disabled=false)=>`<button data-page="${n}" ${disabled?'disabled':''} ${n===page?'aria-current="page" class="active"':''} aria-label="第 ${n} 页">${label}</button>`;
  let links=btn(page-1,'‹',page===1),prev=0;
  for(let n=1;n<=pages;n++){
    if(n===1||n===pages||Math.abs(page-n)<=1||(page<3&&n<=4)||(page>pages-2&&n>=pages-3)){
      if(n-prev>1) links+='<span>…</span>';
      links+=btn(n);prev=n;
    }
  }
  $('pages').innerHTML=links+btn(page+1,'›',page===pages);
}
function render(){
  window.hallRefresh?.();
  const q=$('query').value.trim(),words=q?normalize(q).split(/\s+/):[];
  const initial=mode==='all'?catalog:prefs[mode].map(id=>bookById.get(id));
  const hit=initial.filter(b=>words.every(w=>meta(b).includes(w)||index?.[b.id]?.includes(w)));
  const items=hit.filter(b=>(!floor||floor===b.c)&&(!group||b.group===group));
  const score=b=>words.reduce((s,w)=>s+(title(b).includes(w)?5:meta(b).includes(w)?1:0),0);
  switch($('sort').value){
    case 'name':items.sort((a,b)=>a.t.localeCompare(b.t,'zh-CN',{numeric:true}));break;
    case 'long':items.sort((a,b)=>b.n-a.n);break;
    case 'short':items.sort((a,b)=>a.n-b.n);break;
    default:if(q)items.sort((a,b)=>score(b)-score(a));
      else if(mode==='all'&&group&&items[0]?.seq)items.sort((a,b)=>a.seq-b.seq);
  }
  document.querySelectorAll('[data-mode]').forEach(el=>mark(el,mode===el.dataset.mode));
  $('sort').options[0].textContent=q?'相关程度':mode==='recent'?'最近阅读':'馆藏顺序';
  $('reset').hidden=!$('query').value;
  document.querySelectorAll('[data-floor]').forEach(el=>{
    const c=+el.dataset.floor;
    mark(el,c===floor);
    el.querySelector('small').textContent=hit.filter(b=>!c||b.c===c).length;
  });
  directory(q);
  $('label').textContent=q?'检索结果':mode!=='all'?modes[mode]:group?'书目':floor?'本层书目':'全部书目';
  $('count').textContent=items.length+(floor===10?' 篇':floor?' 本':' 项');
  $('status').innerHTML=[q?'“'+esc(q)+'”':'',mode!=='all'&&q?modes[mode]:'',
    q&&!index?(index===false?'当前仅检索书目':'正在检索正文…'):'',
    q?'<button data-clear>清除搜索</button>':'',
    mode==='recent'&&initial.length?'<button data-forget>清空记录</button>':''
  ].filter(Boolean).map(s=>'<span>'+s+'</span>').join('');
  const pages=Math.ceil(items.length/12);
  page=Math.min(page,pages||1);
  $('results').classList.toggle('rows',!!prefs.rows);
  mark($('grid'),!prefs.rows);mark($('list'),!!prefs.rows);
  $('results').innerHTML=items.slice((page-1)*12,page*12).map(b=>card(b,words)).join('')||
    `<div class="empty"><h3>${initial.length?'没有匹配的馆藏':mode==='saved'?'尚未收藏书籍':'还没有阅读记录'}</h3>
    <p>${initial.length?'换个关键词，或返回全部馆藏。':mode==='saved'?'点击书籍右上角的书签，将它收入收藏。':'打开一本书，它就会出现在这里。'}</p><button data-mode="all">浏览全部馆藏</button></div>`;
  document.querySelectorAll('[data-fav]').forEach(el=>markSaved(el,+el.dataset.fav));
  paginate(pages);
}
$('floors').innerHTML=floors.map((f,c)=>`<button class="floor" data-floor="${c}" style="--tone:${tones[c]}">${icon(c)}${f}<small></small></button>`).join('');
function folderCard(c,g=0){
  const n=catalog.filter(b=>g?b.group===g:b.c===c).length;
  const label=c===0?'时事简报':g?groupNames.get(g):floors[c];
  const sub=groups.filter(id=>Math.floor(id/100)===c).length;
  const desc=c===0?'全球快讯　·　中文摘要':(g?'':sub+' 个文件夹　·　')+n+(c===10?' 篇':' 本');
  return `<button class="folder" style="--tone:${tones[c||1]};--ink:${inks[c||1]}" ${c===0?'data-news':g?'data-group="'+g+'"':'data-open="'+c+'"'}>
    <svg viewBox="0 0 80 65" aria-hidden="true">
      <path d="M4 56V6h27l7 7h37v43Z" fill="var(--ink)" stroke="var(--tone)"/>
      <path d="M10 41V14h57v27" fill="#99815c"/><path d="M14 41V17h57v24" fill="#e4c797"/>
      <path d="M3 20h74l-4 40H7Z" fill="var(--ink)" stroke="var(--tone)"/>
      <path d="M3 20h74l-4 40H7Z" fill="#100e12" opacity=".47"/>
      <path d="M7 23h66l-3 34H10Z M40 22l19 18-19 18-19-18Z M13 40h8m38 0h8" fill="none" stroke="#efcd88" opacity=".85" stroke-width=".85"/>
      <path transform="translate(30.4 30.4) scale(.8)" d="${c===0?'M3 4h18v16H3z M6 8h12M6 12h5v5H6zM14 12h4M14 16h4':icons[c]}" fill="none" stroke="#ffdf9b" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>
    </svg>
    <span><strong>${label}</strong><small>${desc}</small></span><em>›</em>
  </button>`;
}
function directory(q){
  const visible=mode==='all'&&!group&&!q;
  $('directory').hidden=!visible;
  $('trail').hidden=!floor;
  $('trail').innerHTML=floor?`<button data-up="0">${modes[mode]}</button><span>›</span>${group?
    `<button data-up="${floor}">${floors[floor]}</button><span>›</span><strong>${groupNames.get(group)}</strong>`:
    `<strong>${floors[floor]}</strong>`}`:'';
  $('query').placeholder=group?'在「'+groupNames.get(group)+'」中搜索…':floor?'在「'+floors[floor]+'」中搜索…':'搜索书名、主题或正文…';
  if(!visible){$('folders').replaceChildren();return;}
  $('dirTitle').textContent=floor?'主题文件夹':'馆藏目录';
  $('folders').innerHTML=floor?
    groups.filter(g=>Math.floor(g/100)===floor).map(g=>folderCard(floor,g)).join(''):
    folderCard(0)+floors.slice(1).map((_,i)=>folderCard(i+1)).join('');
}
function showBooks(){ $('bookBar').scrollIntoView({block:'start'}); }
$('toBooks').onclick=showBooks;
$('toTop').onclick=e=>{e.preventDefault();window.scrollTo(0,0);};
function updateLocation(){
  const hash=group?'#folder-'+group:floor?'#floor-'+floor:'';
  if(location.hash!==hash)history.pushState(null,'',location.pathname+location.search+hash);
}
function selectDirectory(c,g=0){
  floor=c;group=g;updateLocation();refresh();goTop();
  const active=$('floors').querySelector('.active');
  if(active&&$('floors').scrollWidth>$('floors').clientWidth)
    active.scrollIntoView({block:'nearest',inline:'nearest'});
}
function goTop(){ $('library').scrollIntoView({block:'start'}); }
function clearFilters(){
  floor=group=0;$('floors').scrollLeft=0;
  $('query').value='';$('sort').value='default';
}
function refresh(){page=1;render();}
$('query').onfocus=loadIndex;
$('query').oninput=()=>{loadIndex();refresh();};
$('reset').onclick=()=>{$('query').value='';refresh();$('query').focus();};
$('search').onsubmit=e=>{e.preventDefault();$('query').blur();loadIndex();refresh();goTop();};
$('sort').onchange=refresh;
$('grid').onclick=$('list').onclick=e=>{prefs.rows=e.currentTarget.id==='list';persist();render();};
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='/'&&document.activeElement!==$('query')){e.preventDefault();$('query').focus();$('query').select();}
});
function toggle(id){
  const saved=prefs.saved.includes(id);
  prefs.saved=saved?prefs.saved.filter(n=>n!==id):[id,...prefs.saved];
  persist();
  if($('reader').open)markSaved($('save'),id);
  else notify(saved?'已取消收藏':'已加入我的收藏');
  render();
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const d=button.dataset;
  if('news' in d){location.href='news.html?v=brief2';return;}
  if(d.read){openBook(+d.read);return;}
  if(d.fav){toggle(+d.fav);return;}
  if(d.page){page=+d.page;render();showBooks();return;}
  if(d.mode){mode=d.mode;clearFilters();updateLocation();}
  else if(d.group){selectDirectory(Math.floor(+d.group/100),+d.group);return;}
  else if(d.floor||d.open||d.up){selectDirectory(+(d.floor||d.open||d.up));return;}
  else if('clear' in d)$('query').value='';
  else if('forget' in d){prefs.recent=[];prefs.places={};prefs.read=[];persist();}
  else return;
  refresh();
  if(d.mode||$('library').getBoundingClientRect().top<0)goTop();
});

const reader=$('reader'),paper=$('paper');
let current=null;
function updateProgress(){
  if(current?.p)return;
  const range=paper.scrollHeight-paper.clientHeight;
  reader.style.setProperty('--prog',(current?.p?0:range>0?paper.scrollTop/range*100:100)+'%');
}
paper.onscroll=updateProgress;
function appearance(){
  paper.classList.toggle('light',!!prefs.light);
  paper.style.setProperty('--size',(prefs.size||18)+'px');
  updateProgress();
}
async function show(b){
  window.keepPlace?.();window.onReading?.(b);
  current=b;
  prefs.recent=[b.id,...prefs.recent.filter(id=>id!==b.id)];
  persist();
  const url='books/'+b.id+(b.p?'.pdf':'.html');
  $('rTitle').textContent=b.t;
  document.title=b.t+' · 海天的图书馆';
  $('download').href=url;
  $('download').download=b.t.replace(/[\\/:*?"<>|]/g,'_')+(b.p?'.pdf':'.html');
  for(const key of ['theme','smaller','bigger'])$(key).hidden=b.p;
  $('save').innerHTML=icon('bookmark');
  markSaved($('save'),b.id);
  paper.innerHTML='<div class="inner">正在打开馆藏…</div>';
  if(!reader.open)reader.showModal();
  paper.scrollTop=0;
  paper.focus({preventScroll:true});
  appearance();
  if(b.p){
    if(window.viewPDF){window.viewPDF(b,url);return;}
    paper.innerHTML=`<div class="pdf"><a href="${url}" target="_blank" rel="noopener">在新标签页打开 PDF ↗</a>
      <iframe title="${esc(b.t)}" src="${url}"></iframe></div>`;
    return;
  }
  try{
    const res=await fetch(url);
    if(!res.ok)throw new Error();
    const article=new DOMParser().parseFromString(await res.text(),'text/html').querySelector('article');
    if(!article)throw new Error();
    if(current!==b)return;
    paper.innerHTML=`<div class="inner"><div class="kicker">${floors[b.c]}　◆　${esc(b.k)}</div>
      <h1>${esc(b.t)}</h1><div class="memo">${b.folder}　·　${b.date||('约 '+b.n.toLocaleString('zh-CN')+' 字')}</div></div>`;
    const content=paper.firstElementChild;
    const headings=[...article.querySelectorAll('h2')];
    if(headings.length>=3){
      const toc=document.createElement('details');
      toc.innerHTML='<summary>章节目录 · '+headings.length+'</summary>';
      for(const heading of headings){
        const button=document.createElement('button');
        button.textContent=heading.textContent;
        button.onclick=()=>{toc.open=false;heading.scrollIntoView({block:'start'});paper.focus({preventScroll:true});};
        toc.append(button);
      }
      content.append(toc);
    }
    content.append(article);
    const series=b.seq?catalog.filter(x=>x.group===b.group).sort((a,b)=>a.seq-b.seq).map(x=>x.id):volumes;
    const vol=series.indexOf(b.id);
    if(vol>=0){
      for(const dir of [-1,1]){
        const other=bookById.get(series[vol+dir]);
        if(other)content.insertAdjacentHTML('beforeend',`<button class="next" data-read="${other.id}">${b.seq?(dir===1?'下一篇　':'上一篇　'):dir===1?'下一卷　':'上一卷　'}${esc(other.t)}</button>`);
      }
    }
    window.restorePlace?.(b);updateProgress();
  }catch{
    if(current===b)paper.innerHTML=`<div class="inner">暂时无法加载正文。<a class="next" href="${url}" target="_blank" rel="noopener">直接打开文档 ↗</a></div>`;
  }
}
function route(){
  const b=bookById.get(Number(location.hash.match(/^#book-(\d+)$/)?.[1]));
  if(b){show(b);return;}
  if(reader.open){
    window.keepPlace?.();reader.close();current=null;paper.replaceChildren();
    document.title='海天的图书馆 · Library of Ruina';
    render();
  }
  const match=location.hash.match(/^#(floor|folder)-(\d+)$/);
  const id=Number(match?.[2]);
  const g=match?.[1]==='folder'&&groupNames.has(id)?id:0;
  const c=g?Math.floor(g/100):match?.[1]==='floor'&&floors[id]?id:0;
  if(c!==floor||g!==group){
    floor=c;group=g;refresh();goTop();
    $('floors').querySelector('.active')?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
}
function openBook(id){
  const change=reader.open?'replaceState':'pushState';
  history[change]({local:reader.open?!!history.state?.local:true},'','#book-'+id);
  route();
}
function closeBook(){
  if(history.state?.local)history.back();
  else{history.replaceState(null,'',location.pathname+location.search);route();}
}
$('back').onclick=closeBook;
reader.oncancel=e=>{e.preventDefault();closeBook();};
reader.onclick=e=>{if(e.target===reader)closeBook();};
$('save').onclick=()=>toggle(current.id);
$('theme').onclick=()=>{prefs.light=!prefs.light;persist();appearance();};
$('smaller').onclick=$('bigger').onclick=e=>{
  prefs.size=Math.min(30,Math.max(14,(prefs.size||18)+(e.currentTarget.id==='bigger'?2:-2)));
  persist();appearance();
};
$('about').onclick=()=>$('info').showModal();
$('dismiss').onclick=()=>$('info').close();
window.addEventListener('hashchange',route);
