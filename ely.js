'use strict';
(()=>{
const box=$('ely'), date=(d=new Date())=>d.toLocaleDateString('sv-SE');
const s=prefs.ely??={since:prefs.days[0],logs:{},notes:{},letters:[],sessions:0};
const ranks=[[0,'初遇'],[50,'熟客'],[150,'同行者'],[300,'知己'],[520,'心之所向'],[1000,'永恒的约定']];
const seconds=()=>Object.values(s.logs).reduce((v,n)=>v+n,0);
const heart=()=>prefs.days.length*5+prefs.read.length*2+Math.floor(seconds()/60)+s.sessions*10;
const rank=()=>ranks.filter(([v])=>heart()>=v).at(-1)[1];
const fmt=n=>n>=3600?Math.floor(n/3600)+' 小时 '+Math.floor(n%3600/60)+' 分钟':n>=60?Math.floor(n/60)+' 分钟':n+' 秒';
const btn=(a,t,cls='')=>`<button class="${cls}" data-ely="${a}">${t}</button>`;
const toggleRow=(k,t)=>`<label><input type="checkbox" data-flag="${k}" ${s[k]?'checked':''}> ${t}</label>`;
const tabs={desk:'司书台',study:'陪读',notes:'手记',mail:'信箱',profile:'羁绊',lab:'试验'};
let view,selection='',sound,reminder=0,lastActive=Date.now(),timer=null,toastId,loading=0;
const voice=file=>{
 if(!s.voice)return;
 sound?.pause();sound=new Audio('assets/'+file+'.wav');sound.play().catch(()=>{});
};
function say(t){
 if(prefs.quiet&&!timer)return;
 const el=[box,reader,desk,gate].find(d=>d.open)||document.body;
 const node=document.createElement('div');node.className='elyNotice';node.role='status';node.textContent=t;
 document.querySelector('.elyNotice')?.remove();
 el.append(node);clearTimeout(toastId);toastId=setTimeout(()=>node.remove(),5500);
}
window.patEly=hidden=>voice(hidden?'kiss':'pat');
window.bindEly=h=>{
 pet.insertAdjacentHTML('beforeend',btn('desk','司书台','callEly'));
 let hold;
 h.addEventListener('pointerdown',e=>{
  h.held=false;clearTimeout(hold);
  hold=setTimeout(()=>{if(!dragged){h.held=true;open('study')}},600);
 });
 for(const k of ['lostpointercapture','pointerup','pointercancel'])h.addEventListener(k,()=>clearTimeout(hold));
 h.ondblclick=()=>{if(!dragged&&!h.held)open('desk')};
};
guide();
$('theme').insertAdjacentHTML('beforebegin',btn('desk','爱莉','readEly'));
document.querySelector('.readEly').onmousedown=e=>e.preventDefault();
reader.insertAdjacentHTML('beforeend',btn('focus','退出专注','leaveFocus'));
reader.addEventListener('close',()=>reader.classList.remove('focused'));
reader.addEventListener('cancel',e=>{
 if(reader.classList.contains('focused')){e.stopImmediatePropagation();e.preventDefault();reader.classList.remove('focused')}
},true);
window.elyEntry=pane=>pane.insertAdjacentHTML('beforeend','<div class="elyEntry">'+btn('profile','✦　首席司书 · 爱莉　／　'+rank())+btn('lab','试验模式')+'</div>');
const labels=()=>{
 for(const el of document.querySelectorAll('.readEly,.callEly')){
  el.textContent=timer?clock():el.classList.contains('readEly')?'爱莉':'司书台';
  el.dataset.ely=timer?'study':'desk';
 }
 if($('elyClock'))$('elyClock').textContent=clock();
};
function clock(){
 const n=timer?Math.max(0,Math.ceil((timer.end-Date.now())/1000)):1500;
 return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
}
function tick(){
 if(document.hidden)return;
 if(timer&&Date.now()>=timer.end){
  const rest=timer.rest;
  if(!rest){s.sessions++;persist()}
  timer=rest?null:{end:Date.now()+300000,rest:true};
  if(view==='study'&&box.open)open('study');
  say(rest?'休息结束啦，准备好再开始下一轮吧。':'读完一轮啦！接下来的五分钟，陪我看看窗外吧。');
  voice('greet');
 }
 labels();
 if(reader.open&&current&&!box.open&&Date.now()-lastActive<300000&&document.hasFocus()){
  const d=date();s.logs[d]=(s.logs[d]||0)+1;
  if(!prefs.days.includes(d))prefs.days.push(d);
  if(s.logs[d]%15===0)persist();
  if(++reminder%1800===0&&!timer&&!s.mute)say('已经一起读了半小时啦。放松一下肩膀，好吗？');
 }
}
for(const ev of ['pointerdown','keydown','scroll','visibilitychange'])document.addEventListener(ev,()=>lastActive=Date.now(),true);
setInterval(tick,1000);
window.addEventListener('pagehide',persist);
setTimeout(()=>{
 if(!document.querySelector('dialog[open]')&&!s.mute&&!prefs.quiet&&!taps)
 say((hour<6||hour>=23?'夜深了，挑篇短的吧。':hour<12?'早安，今天也一起读书吧。':'欢迎回来，想看点什么呢？')+' 点「司书台」就能找到我。');
},14000);
function home(){
 const b=current||B(prefs.recent[0]);
 return `<h3>今天，想从哪一页开始呢？</h3>
 <input id="elyFind" type="search" placeholder="在全馆搜索书名、关键词或正文…" aria-label="检索馆藏" value="${esc(selection.slice(0,100))}">
 <div class="elyRow">${btn('draw','命运之书')}${btn('saved','我的收藏')}${btn('recent','最近阅读')}${!current?btn('tower','十层书库'):btn('focus',reader.classList.contains('focused')?'退出专注':'专注阅读')}</div>
 <div id="elyResults">${b?'<h3>'+(current?'正在阅读':'接续上次的书签')+'</h3>'+strip([b]):''}<h3>今日推荐</h3>${strip(daily)}</div>`;
}
function study(){
 const days=Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()+i-6);return date(d)});
 const max=Math.max(1,...days.map(d=>s.logs[d]||0));
 return `<div class="elyWatch"><small>${timer?.rest?'休息中':timer?'专注中':'专注 25 分钟 · 休息 5 分钟'}</small><b id="elyClock">${clock()}</b>
 ${btn('timer',timer?'结束计时':'开始陪读','goldKey')} ${current?btn('focus',reader.classList.contains('focused')?'退出专注':'专注阅读'):''}</div>
 <div class="elyRow">环境音 ${['静音','窗外雨声','壁炉炭火'].map((t,i)=>btn('noise'+i,t,ambient===i?'goldKey':'')).join('')}</div>
 <h3>七日阅读记录　·　${fmt(days.reduce((v,d)=>v+(s.logs[d]||0),0))}</h3>
 <div class="elyBars">${days.map(d=>`<span title="${fmt(s.logs[d]||0)}"><i style="height:${2+48*(s.logs[d]||0)/max}px"></i>${d.slice(5).replace('-','/')}</span>`).join('')}</div>
 <p>今天 ${fmt(s.logs[date()]||0)}　·　共读 ${fmt(seconds())}　·　完成 ${s.sessions} 轮</p>
 <small>仅统计前台阅读时间，静置五分钟暂停统计。计时仅在本页有效，切回页面时提醒。</small>`;
}
function notes(){
 const ids=Object.keys(s.notes).filter(B);
 return `<h3>${current?esc(current.t):'我的读书手记'}</h3>
 ${current?`<textarea id="elyNote" rows="6" placeholder="写下这一页的想法…" aria-label="本书笔记">${esc(s.notes[current.id]||'')}</textarea><small id="noteState">随输入保存在本机浏览器</small> ${selection?btn('quote','摘录选中文字'):''}`:'<p>打开书后，点阅读器里的「爱莉」就可以记笔记。</p>'}
 <h3>已写手记</h3>${ids.map(id=>strip([B(id)])+`<p class="excerpt">${esc(s.notes[id].slice(0,130))}</p>`).join('')||'还没有留下笔迹。'}`;
}
function profile(){
 return `<h3>爱莉希雅　·　首席司书</h3><p>喜欢鲜花、手写信，还有每一位推开大门的人。负责替海天照看这十层书库，偶尔也会把自己的信夹在书页里。</p>
 <div class="elyRow">${toggleRow('voice','互动原声')}${toggleRow('mute','关闭问候与久读提醒')}</div>
 <h3>羁绊记录　·　${s.since} 相识</h3>
 ${ranks.map(([n,t])=>`<div class="elyRank ${heart()>=n?'lit':''}">${heart()>=n?'✦':'◇'}　${t}<span>${n}</span></div>`).join('')}
 <p>每个到访日 +5，每本初读 +2，每分钟阅读 +1，每轮专注 +10。好感度不会随时间减少。</p>
 <small>档案、手记和信件只存在本浏览器。清除站点数据后无法恢复。</small>`;
}
function mail(){
 const anniv=new Date(s.since+'T00:00:00');anniv.setFullYear(anniv.getFullYear()+1);
 const letters=[
 ...ranks.map(([n,t],i)=>[heart()>=n,t,'好感度 '+n,[
 '亲爱的来客，欢迎你。我把最靠窗的椅子留给你了。书可以慢慢挑，花束就先替我拿一会儿吧 ♪',
 '我已经认得你的脚步声了。下次来的时候，能让我猜猜看，你会先走向哪一层吗？',
 '我们一起走过了好多书架。要不要挑一句舍不得忘掉的话，写进你的手记里？',
 '有时候，我最喜欢的是你读到一半停下来的那一刻。那时你心里大概也正写着一本书吧。',
 '偷偷告诉你，我最期待的从来都是那扇门打开的声音。今天这朵花，也送给你。',
 '等书页泛黄，窗边的椅子换过许多次，我们再翻开第一封信吧。说好了哦。'][i]]),
 [seconds()>=360000,'一百小时的灯火','阅读 100 小时','一百小时，足够让一盏灯看过好多次日落。谢谢你让我陪你度过这些时光。'],
 [date()>=date(anniv),'窗边又开花了','相识一周年','还记得那束花吗？又过了一年，我想听听这一年你的故事。'],
 [prefs.secret,'粉色的秘密','和爱莉互动','被你发现了呀。下次也要记得来和我打招呼哦 ♪']];
 const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);
 return `<h3>爱莉的来信　·　${letters.filter(x=>x[0]).length} / ${letters.length}</h3>
 ${[...letters,...s.letters.map(l=>[date()>=l.d,'给未来的自己',l.d,l.t])].map(([ok,t,req,msg])=>ok?`<details><summary>✉　${t}　<small>${req}</small></summary><p class="excerpt">${esc(msg)}</p></details>`:`<div class="elyRank">◇　${t}<span>${req}</span></div>`).join('')}
 <h3>时间胶囊</h3><textarea id="capsule" rows="3" aria-label="写给未来的自己" placeholder="想对未来的自己说什么？"></textarea>
 <div class="elyRow"><input type="date" id="due" aria-label="拆信日期" min="${date(tomorrow)}" value="${date(tomorrow)}">${btn('seal','封存信件')}</div>
 <small>到期后在这里拆信。仅保存在当前浏览器，未加密。</small>`;
}
// Never put connection settings, prompts or replies in prefs or the URL.
let api=null,controller,answer='',question='',context='';
function lab(){
 if(!api)return `<h3>试验模式　·　已关闭</h3><p>普通陪读无需联网调用模型。开启后，可用自己的 OpenAI 兼容接口提问、整理书摘或出题。</p>
 <p>浏览器将直接向你指定的服务商提交密钥和本次请求，可能产生费用。仅使用你信任且支持跨域请求的接口，建议使用限额临时密钥。本站不代理请求。</p>${btn('enable','开启试验模式','goldKey')}`;
 return `<div class="elyRow">${btn('disable','关闭并清空试验数据')}<small>仅本页有效，刷新后清空</small></div>
 <form autocomplete="off" id="elyForm">
 <label>完整接口地址 · HTTPS<input type="url" required id="endpoint" placeholder="https://…/v1/chat/completions"></label>
 <div class="elyPair"><label>模型 ID<input required id="model" placeholder="服务商提供的模型名"></label><label>API Key<input required type="password" autocomplete="off" id="key" placeholder="临时密钥"></label></div>
 <div class="elyRow">${['总结','讲解','学习路线','小测'].map((t,i)=>btn('task'+i,t)).join('')}</div>
 <label>本次问题<textarea required id="ask" rows="3"></textarea></label>
 <div class="elyRow">${selection?btn('selection','填入选文'):''}${current?btn('book','填入'+(current.p?'本页':'本书开头')):''}${btn('match','按问题查找馆藏')}${btn('empty','清空资料')}</div>
 <label>附带资料（选填，可编辑，最多 6000 字）<textarea id="context" maxlength="6000" rows="4"></textarea></label>
 <p id="destination"></p>
 <small>仅发送模型名、本次问题与上框资料，密钥用于鉴权。不会附带历史、笔记或档案。回答可能有误，请核对原文。</small>
 <div class="elyRow"><button class="goldKey" id="send" type="submit">确认发送</button><button type="button" id="cancel" data-ely="cancel">停止</button></div></form>
 <div id="reply" role="status" class="excerpt"></div>`;
}
function connect(){
 const dest=()=>{
  const u=new URL(api.endpoint);
  if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)throw Error();
  return u;
 };
 function preview(){
  try{$('destination').textContent='将发送至 '+dest().origin}
  catch{$('destination').textContent='请输入不含账号、查询参数或锚点的 HTTPS 地址'}
 }
 for(const k of ['endpoint','key','model','ask','context']){
  const el=$(k);
  el.value=k==='ask'?question:k==='context'?context:api[k]||'';
  el.oninput=()=>{
   if(k==='ask')question=el.value;
   else if(k==='context')context=el.value;
   else api[k]=el.value.trim();
   preview();
  };
 }
 preview();$('reply').textContent=answer;$('cancel').hidden=true;
 $('elyForm').onsubmit=async e=>{
  e.preventDefault();if(controller)return;
  let u;try{u=dest()}catch{return preview()}
  if(!api.key||!api.model||!question.trim())return;
  const c=controller=new AbortController(),limit=setTimeout(()=>c.abort(),60000);
  $('send').disabled=true;$('cancel').hidden=false;
  $('reply').textContent='正在等待回答…';$('reply').scrollIntoView();
  const inputs=[...$('elyForm').querySelectorAll('input,textarea,button:not([data-ely="cancel"])')];
  inputs.forEach(i=>i.disabled=true);
  try{
   const res=await fetch(u.href,{method:'POST',mode:'cors',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:c.signal,
    headers:{Authorization:'Bearer '+api.key,'Content-Type':'application/json'},
    body:JSON.stringify({model:api.model,messages:[{role:'user',content:question+(context.trim()?'\n\n'+context:'')}]})});
   if(!res.ok){answer='请求失败（HTTP '+res.status+'），请检查密钥、模型、额度和接口地址。';return}
   const data=await res.json(),t=data.choices?.[0]?.message?.content;
   if(c===controller)answer=typeof t==='string'&&t.trim()?t:'没有读到回答，请检查接口是否兼容 Chat Completions。';
  }catch{if(c===controller)answer=c.signal.aborted?'请求已停止或超时。':'无法读取回答，请检查网络、接口格式与跨域设置。'}
  finally{
   clearTimeout(limit);
   if(c===controller){
    controller=null;inputs.forEach(i=>i.disabled=false);$('cancel').hidden=true;
    $('reply').textContent=answer;$('reply').scrollIntoView({block:'nearest'});
   }
  }
 };
}
function stop(){loading++;controller?.abort();controller=null}
function reset(){stop();api=null;answer=question=context=''}
window.addEventListener('pagehide',()=>{reset();if(box.open)box.close();box.replaceChildren()});
function open(x){
 stop();
 if(!box.open){
  const sel=getSelection();
  selection=reader.open&&paper.contains(sel.anchorNode)?sel.toString().trim().slice(0,5800):'';
 }
 view=x;
 box.innerHTML=`<header><img src="assets/smile.png" alt=""><div><small>✦　CHIEF LIBRARIAN</small><strong>爱莉希雅</strong></div><span>♥ ${heart()}<br>${rank()}</span><button aria-label="关闭司书台" data-ely="close">×</button></header>
 <div class="elyTabs">${Object.entries(tabs).map(([k,t])=>btn(k,t+(k==='lab'&&api?' •':''),x===k?'goldKey':'')).join('')}</div>
 <section id="elyPage">${({desk:home,study,notes,profile,mail,lab})[x]()}</section>`;
 if(!box.open)box.showModal();
 if(x==='desk'){
  $('elyFind').oninput=async e=>{
   const q=normalize(e.target.value.trim()),out=$('elyResults');
   if(q){loadIndex();await indexRequest}
   if(normalize(e.target.value.trim())!==q)return;
   const found=catalog.filter(b=>meta(b).includes(q)||index?.[b.id]?.includes(q));
   out.innerHTML=q?found.length?strip(found):'<p>没有找到，试着缩短关键词吧。</p>':strip(daily);
  };
  if(selection)$('elyFind').dispatchEvent(new Event('input'));
 }
 if($('elyNote'))$('elyNote').oninput=e=>{
  if(e.target.value.trim())s.notes[current.id]=e.target.value;else delete s.notes[current.id];
  persist();
  try{$('noteState').textContent=JSON.parse(localStorage.getItem(storageKey)).ely.notes[current.id]===s.notes[current.id]?'已在本机保存':'保存失败，请复制笔记'}catch{$('noteState').textContent='保存失败，请复制笔记'}
 };
 if(x==='lab'&&api)connect();
 labels();
}
box.addEventListener('close',()=>{if(!box.open){stop();box.replaceChildren()}});
box.onchange=e=>{
 const k=e.target.dataset.flag;
 if(!k)return;
 s[k]=e.target.checked;persist();
 if(k==='voice'){sound?.pause();voice('greet')}
};
async function fill(a){
 const seq=++loading;
 let t='';
 if(a==='selection')t=selection;
 if(a==='book'){
  const b=current;
  const raw=b.p?await $('sheet')?.extractText?.():paper.querySelector('article')?.innerText;
  if(raw?.trim())t='[馆藏 '+b.id+'] '+b.t+(b.p?' · 第 '+prefs.places[b.id].page+' 页':'')+'\n'+raw;
 }
 if(a==='match'){
  loadIndex();await indexRequest;
  const terms=[...new Set(normalize(question).match(/[a-z0-9]{2,}/g)||[])];
  for(const m of normalize(question).matchAll(/(?=([\u3400-\u9fff]{2}))/g))if(!terms.includes(m[1]))terms.push(m[1]);
  const matches=catalog.map(b=>{
   const body=index?.[b.id]||'',name=title(b);
   let score=0,pos=-1;
   for(const w of terms.slice(0,36)){
    if(name.includes(w))score+=5;
    const i=body.indexOf(w);if(i>=0){score++;if(pos<0)pos=i}
   }
   return {b,score,excerpt:body.slice(Math.max(0,pos-180),Math.max(0,pos-180)+1700)};
  }).filter(r=>r.score&&r.excerpt).sort((a,b)=>b.score-a.score).slice(0,3);
  t=matches.map(r=>'[馆藏 '+r.b.id+'] '+r.b.t+'\n'+r.excerpt).join('\n\n');
 }
 if(seq!==loading||controller||!box.open)return;
 if(a!=='empty'&&!t){$('reply').textContent='未提取到正文，请换个关键词或手动粘贴资料。';return}
 $('context').value=context=t.slice(0,6000);
 $('reply').textContent=t?'资料已填入，请核对后再发送。':'';
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 if(el.dataset.read&&box.contains(el)){box.close();return}
 const a=el.dataset.ely;if(!a)return;
 e.preventDefault();
 if(Object.hasOwn(tabs,a))return open(a);
 if(a==='close')box.close();
 if(a==='tower'){box.close();openPanel('tower')}
 if(a==='draw')$('elyResults').innerHTML=strip([catalog[Math.floor(Math.random()*catalog.length)]]);
 if(['saved','recent'].includes(a))$('elyResults').innerHTML=strip(prefs[a].map(B).filter(Boolean))+(prefs[a].length?'':'这里暂时是空的。');
 if(a==='timer'){timer=timer?null:{rest:false,end:Date.now()+1500000};open('study')}
 if(a.startsWith('noise')){noise(+a.at(-1));open('study')}
 if(a==='focus'){box.close();reader.classList.toggle('focused')}
 if(a==='quote'){$('elyNote').value+='\n「'+selection+'」\n';$('elyNote').dispatchEvent(new Event('input'))}
 if(a==='seal'){
  const t=$('capsule').value.trim(),d=$('due').value;
  if(!t){$('capsule').focus();return}
  if(!d||!$('due').reportValidity())return;
  s.letters.push({t,d});
  try{localStorage.setItem(storageKey,JSON.stringify(prefs));open('mail');say('已经替你收好啦，'+d+' 再来拆信吧。')}
  catch{s.letters.pop();say('保存失败，请复制信件并检查存储空间。')}
 }
 if(a==='enable'){api={};open('lab')}
 if(a==='disable'){reset();open('lab')}
 if(a==='cancel')controller?.abort();
 if(a.startsWith('task'))$('ask').value=question=['总结资料中的核心观点，按馆藏编号标出处，注明节选的局限。','请用一个例子讲解资料里最难的概念，引用原文并标明出处。','请根据资料安排由浅入深的学习路线，并标出每一步对应的馆藏。','请根据资料出五道自测题，最后附参考答案与出处。'][+a.at(-1)];
 if(['book','match','selection','empty'].includes(a))fill(a).catch(()=>{if($('reply'))$('reply').textContent='提取失败，请手动粘贴。'});
});
})();
