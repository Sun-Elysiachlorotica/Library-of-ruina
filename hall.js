'use strict';
const desk=$('desk'),gate=$('gate'),hall=$('hall'),pet=$('pet'),B=id=>bookById.get(+id);
const romans='0 I II III IV V VI VII VIII IX X'.split(' ');
const day=new Date(),today=day.toLocaleDateString('sv-SE'),hour=day.getHours();
const rooms=floors.map((_,i)=>catalog.filter(b=>b.c===i));
const dated=catalog.filter(b=>b.date).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
const pages={welcome:'邀请函',home:'大厅',tower:'十层书库',special:'特别馆藏',map:'藏书图谱',time:'时间回廊',host:'馆长档案',guest:'访客档案',settings:'设置',draw:'命运之书',new:'新书入馆',1:'爱莉的信箱',2:'战争档案',3:'投资研究手记',4:'机械工程档案'};
const scene=c=>`--tone:${tones[c]};--scene:url(assets/room${c}.webp)`;
const menu=(x,t=pages[x],cls='')=>`<button class="${cls}" data-place="${x}">${t}</button>`;
const link=(b,t=esc(b.t))=>`<button class="linkBook" data-read="${b.id}" style="--tone:${tones[b.c]}">${t}</button>`;
const strip=bs=>'<div class="tiny">'+bs.map(b=>link(b,`<span>${icon(b.c)} ${esc(b.t)}</span><small>${b.date||b.folder}　↗</small>`)).join('')+'</div>';
const byGroup=g=>catalog.filter(b=>b.group===g).sort((a,b)=>a.seq-b.seq);
let seed=Number(today.replaceAll('-',''));
const daily=catalog.filter(b=>b.n>100).map(b=>[b,seed=seed*16807%2147483647]).sort((a,b)=>a[1]-b[1]).slice(0,3).map(row=>row[0]);
prefs.visitor??=String(Math.floor(Math.random()*1e6)).padStart(6,'0');
prefs.days=[...new Set([...(prefs.days||[]),today])];
prefs.places??={};prefs.read??=[...prefs.recent];prefs.visited??=[];prefs.notes??={};
prefs.still??=matchMedia('(prefers-reduced-motion: reduce)').matches;
persist();
const stars=()=>'<div class="dust" aria-hidden="true">'+Array.from({length:46},(_,i)=>`<s style="left:${i*37%100}%;top:${i*61%100}%;animation-delay:-${i%11}s"></s>`).join('')+'</div>';
function invite(){
 desk.close();
 gate.innerHTML=stars()+`<div class="letter"><div class="etch">✦　 LIBRARY OF RUINA　 ✦</div>
 <h1>海天的图书馆</h1><div class="sigil">${menu('home','<img alt="拆开邀请函" src="assets/mark.svg">','seal')}</div>
 <div class="words"><b>致远道而来的客人</b><p>这里收藏着一位普通大学生的所见、所闻、所学，<br>以及一些尚未实现的幻想。</p>
 <p>其中或许有正确的知识，也有幼稚的见解，<br>还有一些连馆长本人都不愿意回顾的文字。</p>
 <p>愿您在此，找到属于您的那本书。</p></div>
 ${menu('home','◆　接受邀请　◆','primary')}
 <div class="gateLinks">${prefs.recent.length?link(B(prefs.recent[0]),'继续阅读'):''}${menu('host')}${menu('special')}</div>
 <label><input type="checkbox" data-pref="skip" ${prefs.skip?'checked':''}> 下次直接进入大厅</label></div>`;
 gate.showModal();
}
$('paths').innerHTML='<div class="wrap">'+['home','tower','special','map','time','host','guest','settings'].map(x=>menu(x)).join('')+'</div>';
document.querySelector('.hero').insertAdjacentHTML('afterbegin',stars());
document.querySelector('.brand').onclick=e=>{e.preventDefault();invite()};
let lastFloor=-1,dispose=()=>{};
function enter(c=0,g=0){
 gate.close();desk.close();mode='all';clearFilters();selectDirectory(c,g);
 if(!c)window.scrollTo(0,0);
}
function visit(c){if(c&&!prefs.visited.includes(c)){prefs.visited.push(c);persist()}}
window.hallRefresh=()=>{
 const home=!floor&&mode==='all'&&!$('query').value.trim();
 hall.hidden=!home;
 if(home){
 const recent=B(prefs.recent[0]);
 hall.innerHTML=`<div class="hallTop"><h2>✧　今日荐书</h2><div>${menu('draw','抽取一本　⟡')}${menu('new','新书入馆　↗')}</div></div>
 <div id="picks">${daily.map(b=>`<button data-read="${b.id}" style="${scene(b.c)}"><small>${romans[b.c]}　·　${floors[b.c]}</small><strong>${esc(b.t)}</strong></button>`).join('')}</div>
 ${recent?link(recent,'继续阅读　·　'+esc(recent.t)+'　→'):''}`;
 }
 if(lastFloor!==floor){
 lastFloor=floor;visit(floor);
 $('panorama').innerHTML=floor?`<div class="scenery" style="${scene(floor)}"><small>FLOOR　${romans[floor]}</small><h2>${floors[floor]}</h2></div>`:'';
 document.body.style.setProperty('--wash',floor?inks[floor]:'#151214');guide();
 }
};
function tower(){
 return `<div class="structure"><div class="spire">♢</div>${rooms.map((list,c)=>c?`<button data-room="${c}" style="${scene(c)};--inset:${Math.abs(c-4)*2.2}%"><i>${romans[c]}</i>${icon(c)}<strong>${floors[c]}</strong><span>${list.length}　›</span></button>`:'').reverse().join('')}</div>`;
}
function openPanel(x){
 gate.close();dispose();dispose=()=>{};
 desk.innerHTML=`<div class="cap"><button data-place="${+x?'special':'home'}">←　${+x?'特别馆藏':'大厅'}</button><h2 id="deskTitle">${pages[x]}</h2><button aria-label="关闭" id="exitDesk">✕</button></div><section id="pane"></section>`;
 if(!desk.open)desk.showModal();
 $('exitDesk').onclick=()=>desk.close();
 const pane=$('pane');
 const content={tower,special,settings,guest,host,time:timeline,draw:randomBook,new:()=>strip(dated.slice(0,6)),map:()=>'',1:elysia,2:novel,3:finance,4:engineering};
 pane.innerHTML=content[x]();desk.scrollTop=0;
 if(['host','guest','settings'].includes(x))window.elyEntry?.(pane);
 if(x==='map')atlas(pane);
 if(x==='time')showYear(dated[0].date.slice(0,4));
 if(x==='3')review(0);
 if(x==='4')machine();
 if(x==='1')demo();
}
desk.onclose=()=>{if(!desk.open){dispose();dispose=()=>{}}};
function randomBook(){
 const b=catalog[Math.floor(Math.random()*catalog.length)];
 return `<div class="fortune">${cover(b)}<small>${floors[b.c]}　·　${b.folder}</small><h2>${esc(b.t)}</h2><p>${esc(b.d)}</p>${link(b,'打开这本书　→')}${menu('draw','再抽一本')}</div>`;
}
function host(){
 return `<div class="portrait"><img src="assets/smile.png" alt="爱莉捧花"><div><small>LIBRARIAN　/　NO. 000</small><h2>海天</h2>馆长　·　浙江大学　·　机械工程<p>我常常在一门课还没学明白的时候，又对下一件事好奇起来。于是有了这座图书馆，给那些做完的实验、写到一半的故事和过些日子想回来反驳的观点，留一个找得到的地方。</p><a href="https://github.com/Sun-Elysiachlorotica" target="_blank" rel="noopener">GitHub ↗</a>　${menu('special','个人作品 ↗')}</div></div>
 <h3>馆长特性</h3><div class="traits">${['广泛而不精的好奇心','对资本市场的过度关注','粉色妖精小姐的忠实信徒','间歇性产生大量奇怪的想法'].map(t=>'<span>✦　'+t+'</span>').join('')}</div>`;
}
function guest(){
 const read=prefs.read,amount=c=>read.filter(id=>B(id)?.c===c).length;
 const stats=[['初来乍到',1,1],['求知者',read.length,10],['跨越楼层之人',prefs.visited.length,10],['资本的信徒',amount(7),20],['机械的浪漫',amount(3),rooms[3].length],['见证者',volumes.filter(i=>read.includes(i)).length,6],['粉色妖精的朋友',+!!prefs.secret,1],['图书馆的常客',prefs.days.length,30]];
 return `<div class="pass"><small>VISITOR　/　NO. ${prefs.visitor}</small><h2>${stats.filter(r=>r[1]>=r[2]).at(-1)[0]}</h2>到访 ${prefs.days.length} 天　·　阅读 ${read.length} 本　·　收藏 ${prefs.saved.length} 本</div><h3>访客成就　${stats.filter(r=>r[1]>=r[2]).length} / 8</h3>
 <div class="traits">${stats.map(([t,v,n],i)=>`<span class="${v>=n?'earned':''}">${v>=n?'✦':'◇'}　${t}　${Math.min(v,n)}/${n}<small>${['踏进图书馆','打开十本不同的书','探索全部楼层','阅读经济金融馆藏','读遍机械工程层','打开小说全部六卷','试试多摸几次爱莉的头','累计到访三十天'][i]}</small></span>`).join('')}</div><p>档案仅存在此浏览器，按打开的不同书目计数。</p>${strip(prefs.recent.slice(0,5).map(B))}`;
}
function timeline(){
 return `<div class="tabs">${[...new Set(dated.map(b=>b.date.slice(0,4)))].map(y=>`<button data-year="${y}">${y} 年</button>`).join('')}</div><p>按原帖发表时间排列，仅展示有确切日期的馆藏。</p><div id="months"></div>`;
}
function showYear(y){
 const list=dated.filter(b=>b.date.startsWith(y));
 desk.querySelectorAll('[data-year]').forEach(el=>mark(el,el.dataset.year===y));
 $('months').innerHTML=`<h2>${y}　·　${list.length} 篇</h2><p>${[...new Set(list.map(b=>b.folder))].map(f=>[f,list.filter(b=>b.folder===f).length]).sort((a,b)=>b[1]-a[1]).map(([f,n])=>f+' '+n).join('　')}</p>`+list.map(b=>link(b,`<time>${b.date.slice(5)}</time>${esc(b.t)}`)).join('');
}

function special(){
 return '<div class="exhibits">'+[1,2,3,4].map(i=>menu(i,`<div class="scenery" style="${scene([0,10,9,7,3][i])}"><small>EXHIBIT　0${i}</small><h2>${pages[i]}</h2>${['','桌宠演示与下载','六卷架空历史小说','从练习到复盘','转动齿轮，翻阅图纸'][i]}　↗</div>`)).join('')+'</div>';
}
function elysia(){
 return `<div class="portrait pink"><button id="pose"><img src="assets/smile.png" alt="点击切换桌宠动作"></button><div><small>ELYSIABUDDY　·　WINDOWS</small><h2>爱莉的信箱</h2><p id="caption">想给我写封信吗？♪</p><div class="tabs">${['捧花','飞吻','欢呼'].map((t,i)=>`<button data-pose="${i}">${t}</button>`).join('')}</div></div></div>
 <h3>从桌面角落到一封信</h3><p>摸摸头，双击写信，或选一块屏幕一起看。上方是表情演示。桌面版支持本地语音合成，聊天需自行配置服务，开启看屏会把选区发给所选服务。</p>
 ${strip([B(6759678)])}<p>v1.0.0　小笺重绘版<br>v1.1.0　捧花原版、动作原声与专属声线</p>
 <a class="primary" href="https://github.com/Sun-Elysiachlorotica/ElysiaBuddy/releases/latest" target="_blank" rel="noopener">下载 Windows 版 ↗</a>　<a href="https://github.com/Sun-Elysiachlorotica/ElysiaBuddy" target="_blank" rel="noopener">项目与使用说明 ↗</a>
 <p>非官方同人项目。角色、立绘与原声归相应权利人所有。</p>`;
}
function demo(){
 let i=0;
 const pose=n=>{i=n;$('pose').firstChild.src='assets/'+['smile','kiss','cheer'][i]+'.png';$('caption').textContent=['想给我写封信吗？♪','给认真读书的你一份小奖励。','今天也很出色呀！'][i];desk.querySelectorAll('[data-pose]').forEach(e=>mark(e,+e.dataset.pose===i))};
 $('pose').onclick=()=>pose((i+1)%3);
 desk.querySelectorAll('[data-pose]').forEach(e=>e.onclick=()=>pose(+e.dataset.pose));pose(0);
}
function novel(){
 const dates=['1939.08.31','1939.09.18','1939.10.01','1939.11.11','1939.12.25','1940.02.03'];
 return `<div class="scenery" style="${scene(9)}"><small>FICTION　/　1939 — 1940</small><h2>把世界大战压缩成一场局部战争</h2></div>
 <p>1939 年 8 月 31 日夜，主角进入德国决策层。每一天，他都能在既有事件中加入一次干预。能让一场战争停在局部吗？下列事件、关系与路线均按小说设定绘制。</p>
 <div class="volumes">${volumes.map((id,i)=>link(B(id),`<div class="binding" style="${scene([9,2,8,7,6,1][i])}"><small>VOL. ${romans[i+1]}</small><b>${B(id).t.split(' · ')[1]}</b><span>${dates[i]}</span></div>`)).join('')}</div>
 <h3>欧洲局势　·　故事地点示意</h3>
 <svg viewBox="0 0 620 225" class="geo" role="img" aria-label="欧洲城市位置与外交路线示意图">
 <path fill="#a6824726" stroke="#ab8b52" d="M65 217L110 180 58 158 147 142 180 108 243 91 255 32 276 28 278 85 333 74 373 58 434 15 600 6 620 222 350 222 309 202 250 209 210 185 173 222Z M235 6L294 0 351 0 308 46 276 54 260 20 224 37Z M64 37L83 53 96 93 52 102 31 93 61 75 43 59Z"/>
 <path d="M320 86L250 115 300 24 193 180 142 153M250 115L83 83M250 115L509 56" fill="none" stroke="#e1b971" stroke-dasharray="4 4"/>
 ${[[320,86,'但泽'],[250,115,'柏林'],[300,24,'斯德哥尔摩'],[193,180,'巴塞尔'],[142,153,'巴黎'],[83,83,'伦敦'],[509,56,'莫斯科']].map(([x,y,t])=>`<circle cx="${x}" cy="${y}" r="4"/><text x="${x+7}" y="${y+6}">${t}</text>`).join('')}</svg>
 <p>但泽危机引爆波兰战事。瑞典和瑞士牵线，斯德哥尔摩公约留下了法国的空椅。伦敦未签字，莫斯科成为下一轮出访的关键。</p>
 <h3>中央决策委员会　·　人物关系</h3><div class="tree">元首　→　施佩尔代理<br>│<br>布劳希奇 · 陆军　／　沙赫特 · 财政　／　托特 · 工程<br>魏茨泽克 · 外交　／　居特纳 · 司法　／　施佩尔 · 建设</div>
 <p>鲍曼不在六席之中，却逐项标注了哪些决议需要公司执行。</p>${strip([B(493),B(496)])}`;
}
const studies=[...byGroup(1006),...byGroup(1005),...rooms[6]];
function finance(){
 return `<div class="scenery" style="${scene(7)}"><small>MARKET JOURNAL</small><h2>当时与后来</h2></div><p>研究记录仅反映写作时的个人判断。复盘笔记只保存在此浏览器。</p>
 <select id="study" aria-label="选择研究文章">${studies.map((b,i)=>`<option value="${i}">${esc(b.t)}</option>`).join('')}</select><div id="review"></div>`;
}
function review(i){
 const b=studies[i];
 $('review').innerHTML=`<h3>当时的判断　${b.date||''}</h3>${strip([b])}<p>${esc(b.d)}…</p><label>我的复盘<textarea rows="6" placeholder="哪些假设得到了验证？还有什么被忽略了？">${esc(prefs.notes[b.id]||'')}</textarea></label><small id="savedNote"></small>`;
 $('review').querySelector('textarea').oninput=e=>{prefs.notes[b.id]=e.target.value;persist();$('savedNote').textContent='已存入本机浏览器'};
 $('study').onchange=e=>review(+e.target.value);
}
function engineering(){
 return '<h3>直齿轮　·　三维结构示意</h3><canvas id="gear" width="800" height="360"></canvas><p>拖动旋转，观察轮齿、轮毂和轴孔。示意模型不用于加工。</p>'+[301,302,303,304].map(g=>'<h3>'+groupNames.get(g)+'</h3>'+strip(byGroup(g))).join('');
}
function machine(){
 const cv=$('gear'),ctx=cv.getContext('2d'),faces=[];
 // Extrude a toothed annulus with a recessed web and a through bore.
 const N=160,ring=(r,z)=>Array.from({length:N},(_,i)=>{
 let a=i*Math.PI*2/N,d=r||(i%8>=2&&i%8<=5?143:122);
 return [Math.cos(a)*d,Math.sin(a)*d,z]});
 const loops=[[0,-24],[0,24],[105,24],[105,10],[55,10],[55,32],[29,32],[29,-32],[55,-32],[55,-10],[105,-10],[105,-24]].map(a=>ring(...a));
 loops.forEach((l,k)=>l.forEach((p,i)=>{const t=loops[(k+1)%loops.length],j=(i+1)%N;faces.push([p,l[j],t[j],t[i]])}));
 let a=.42,b=-.52;
 function draw(){
 const rot=([x,y,z])=>{let u=x*Math.cos(a)-z*Math.sin(a),v=x*Math.sin(a)+z*Math.cos(a);return [u,y*Math.cos(b)-v*Math.sin(b),y*Math.sin(b)+v*Math.cos(b)]};
 ctx.clearRect(0,0,800,360);
 for(const f of faces.map(v=>v.map(rot)).sort((l,r)=>l.reduce((s,p,i)=>s+p[2]-r[i][2],0))){
 const [x,y,z]=f[0],u=f[1].map((v,i)=>v-f[0][i]),v=f[3].map((v,i)=>v-f[0][i]);
 const X=u[1]*v[2]-u[2]*v[1],Y=u[2]*v[0]-u[0]*v[2],Z=u[0]*v[1]-u[1]*v[0];
 const light=Math.abs((X*.45-Y*.7+Z*.54)/(Math.hypot(X,Y,Z)||1));
 ctx.fillStyle='hsl(37 49% '+(15+light*58)+'%)';ctx.strokeStyle=ctx.fillStyle;ctx.beginPath();f.forEach(([x,y])=>ctx.lineTo(400+x,180+y));ctx.closePath();ctx.fill();ctx.stroke();
 }}
 dragSurface(cv,(dx,dy)=>{a+=dx*.011;b+=dy*.011;draw()});draw();
}
function dragSurface(el,move,tap){
 let pt;
 el.onpointerdown=e=>{pt=[e.clientX,e.clientY,0];el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{if(!pt)return;const x=e.clientX-pt[0],y=e.clientY-pt[1];pt=[e.clientX,e.clientY,pt[2]+Math.hypot(x,y)];move(x,y)};
 el.onpointerup=e=>{if(pt&&pt[2]<5)tap?.(e);pt=null};el.onpointercancel=()=>pt=null;
}

function atlas(pane){
 pane.innerHTML=`<div class="tabs"><input id="starSearch" placeholder="查找书名或主题" aria-label="图谱搜索"><button id="plus">＋</button><button id="minus">−</button><button id="center">复位</button></div><canvas id="sky"></canvas><p>拖动星图，滚轮缩放。点击星点查看馆藏与关联书目。金线表示跨层主题，同色线表示同一文件夹。</p><div id="starInfo"></div>`;
 const cv=$('sky'),ctx=cv.getContext('2d'),nodes=[],edges=[];
 const bridges=['刻蚀|沉积|半导体|中微公司|北方华创|拓荆科技','光通信|天孚通信|新易盛|光迅科技','机器人|机械臂|机械传动|伺服','MEMS|传感器','证券投资学|期权|波动率|巴菲特|投资练习','电路|晶体管|芯片','过紧日子|高校节约','信号|频谱|向量|神经网络|模型对比','佳节|助手|爱莉|编程','机械工程|工程计算|中间轴|工位改造','公决|历史|战争|冷战'].map(x=>new RegExp(x));
 let x=0,y=0,z=1,selected;
 const centers=[];
 rooms.slice(1).forEach((list,k)=>{
  const a=k*Math.PI/5-Math.PI/2,R=k===9?109:72;
  const cx=Math.cos(a)*295,cy=Math.sin(a)*196;
  centers.push([cx,cy,k+1]);
  const bucket=new Map();
  for(const b of list){if(!bucket.has(b.group))bucket.set(b.group,[]);bucket.get(b.group).push(b)}
  let j=0;
  for(const bs of bucket.values()){
   const angle=j++/bucket.size*2*Math.PI+k*.67;
   const u=cx+R*.65*Math.cos(angle),v=cy+R*.65*Math.sin(angle);
   bs.forEach((b,i)=>{
    const rr=i?(k===9?6:10)*Math.sqrt(i):0;
    nodes.push({b,x:u+rr*Math.cos(i*2.4),y:v+rr*Math.sin(i*2.4)});
    if(i)edges.push([bs[0].id,b.id,false]);
   });
  }
 });
 const map=new Map(nodes.map(n=>[n.b.id,n]));
 // Separate coincident points while keeping their folder clusters intact.
 for(let step=0;step<14;step++)for(let i=0;i<nodes.length;i++){
   const a=nodes[i];
   for(let j=0;j<i;j++){
     const b=nodes[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);
     if(d>=12||!d)continue;
     const t=(12-d)*.5/d;
     a.x+=t*dx;a.y+=t*dy;b.x-=t*dx;b.y-=t*dy;
   }
 }
 for(const re of bridges){
 const matches=catalog.filter(b=>re.test(b.t+b.folder));
 for(const b of matches){const other=matches.find(t=>t.c!==b.c);if(other)edges.push([b.id,other.id,true])}
 }
 function draw(){
 const w=cv.clientWidth,h=cv.clientHeight;
 cv.width=w*2;cv.height=h*2;ctx.scale(2,2);
 const s=Math.min(w/820,h/650)*z;
 ctx.save();ctx.translate(w/2+x,h/2+y);ctx.scale(s,s);
 ctx.strokeStyle='#bb95584a';ctx.fillStyle='#debd80';ctx.lineWidth=.7/s;
 for(const r of [72,78,130,240,310,316]){
  ctx.beginPath();ctx.ellipse(0,0,r*1.35,r*.92,0,0,Math.PI*2);ctx.stroke();
 }
 for(let i=0;i<120;i++){
   const t=i*Math.PI/60;
   ctx.beginPath();ctx.moveTo(Math.cos(t)*407,Math.sin(t)*277);ctx.lineTo(Math.cos(t)*422,Math.sin(t)*287);ctx.stroke();
 }
 ctx.globalAlpha=.42;
 for(let i=0;i<480;i++)ctx.fillRect(Math.sin(7*i)*480,Math.sin(13.1*i)*330,1.4,1.4);
 ctx.restore();
 for(const n of nodes){n.X=w/2+x+n.x*s;n.Y=h/2+y+n.y*s}
 for(const [i,j,cross] of edges){
 const a=map.get(i),b=map.get(j);
 ctx.globalAlpha=[i,j].includes(selected)?.95:cross?.16:.4;ctx.strokeStyle=cross?'#e3bb78':tones[a.b.c];ctx.beginPath();ctx.moveTo(a.X,a.Y);ctx.lineTo(b.X,b.Y);ctx.stroke();
 }
 ctx.globalAlpha=1;
 for(const n of nodes){
 ctx.fillStyle=tones[n.b.c];ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=n.b.id===selected?20:5;ctx.beginPath();ctx.arc(n.X,n.Y,n.b.id===selected?6:Math.min(4,2.2*s+.7),0,Math.PI*2);ctx.fill();
 }
 ctx.shadowBlur=0;ctx.textAlign='center';ctx.font='bold 13px serif';ctx.lineWidth=4;ctx.strokeStyle='#0c0e14';
 centers.forEach(([u,v,c])=>{const args=[floors[c],w/2+x+s*u,h/2+y+s*v+5];ctx.fillStyle=tones[c];ctx.strokeText(...args);ctx.fillText(...args)});
 }
 cv.addEventListener('pointermove',e=>{
   const hovered=nodes.find(n=>Math.hypot(n.X-e.offsetX,n.Y-e.offsetY)<7);
   cv.title=hovered?.b.t||'';cv.style.cursor=hovered?'pointer':'grab';
 });
 function choose(id,center=false){
 selected=id;const n=map.get(id);
 if(center){const s=Math.min(cv.clientWidth/820,cv.clientHeight/650)*(z=2.6);x=-s*n.x;y=-s*n.y}
 draw();
 const friends=[...new Set(edges.filter(e=>e[0]===id||e[1]===id).sort((a,b)=>b[2]-a[2]).map(e=>e[0]===id?e[1]:e[0]))];
 $('starInfo').innerHTML=strip([n.b])+'<h3>关联馆藏</h3>'+strip(friends.map(B));
 }
 dragSurface(cv,(dx,dy)=>{x+=dx;y+=dy;draw()},e=>{
 const r=cv.getBoundingClientRect(),dist=n=>Math.hypot(n.X-e.clientX+r.left,n.Y-e.clientY+r.top);
 const n=nodes.reduce((a,b)=>dist(a)<dist(b)?a:b);if(dist(n)<26)choose(n.b.id);
 });
 function zoom(d,u=0,v=0){let old=z;z=Math.max(.65,Math.min(10,z*d));x=u+(x-u)*z/old;y=v+(y-v)*z/old;draw()}
 cv.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.82:1.22,e.offsetX-cv.clientWidth/2,e.offsetY-cv.clientHeight/2)};
 $('plus').onclick=()=>zoom(1.4);$('minus').onclick=()=>zoom(.72);$('center').onclick=()=>{x=y=0;z=1;draw()};
 $('starSearch').oninput=e=>{
 const matches=catalog.filter(b=>normalize(b.t+b.folder).includes(normalize(e.target.value)));
 if(!matches.length){$('starInfo').textContent='没有匹配的馆藏';return}
 choose(matches[0].id,true);
 if(matches.length>1)$('starInfo').insertAdjacentHTML('afterbegin','<div class="tabs">'+matches.slice(0,8).map(b=>`<button data-star="${b.id}">${esc(b.t)}</button>`).join('')+'</div>');
 };
 $('starInfo').onclick=e=>{if(e.target.dataset.star)choose(+e.target.dataset.star,true)};
 const ro=new ResizeObserver(draw);ro.observe(cv);dispose=()=>ro.disconnect();choose(503);
}
function settings(){
 const flags={skip:'下次跳过邀请函',still:'减少动画',quiet:'隐藏爱莉',light:'浅色阅读纸',sfx:'翻书声'};
 return `<div class="options">${Object.entries(flags).map(([key,name])=>`<label>${name}<input type="checkbox" data-pref="${key}" ${prefs[key]?'checked':''}></label>`).join('')}
 <label>正文字号<input type="range" min="14" max="30" step="2" id="fontSize" value="${prefs.size||18}"></label>
 <label>昼夜光线<select id="skyMode">${['随当地时间','白昼','夜晚'].map((t,i)=>`<option value="${i}" ${i==prefs.skyMode?'selected':''}>${t}</option>`).join('')}</select></label>
 <label>环境音<select id="sound">${['关闭','窗外雨声','壁炉炭火'].map((t,i)=>`<option value="${i}" ${i===ambient?'selected':''}>${t}</option>`).join('')}</select></label></div>
 <p>环境音只在本次访问播放。收藏、阅读位置和笔记保存在当前浏览器。</p>${menu('welcome','重看邀请函　↗')}`;
}
let ambient=0,audioContext,sourceNode;
function noise(type){
 const ac=audioContext??=new AudioContext();ac.resume();
 const flip=type===3;
 if(!flip){sourceNode?.stop();ambient=type;if(!type)return}
 const src=ac.createBufferSource(),len=~~(ac.sampleRate*(flip?.36:9)),buf=ac.createBuffer(1,len,ac.sampleRate),a=buf.getChannelData(0);
 let low=0,spark=0;
 for(let i=0;i<len;i++){
 const v=Math.random()*2-1;low=low*.976+v*.024;
 if(Math.random()<.00024)spark=Math.random()*.18;
 spark*=.987;
 a[i]=flip?v*.065*Math.sin(Math.PI*i/len)**3:type===1?v*.014+low*.22:low*.31+spark*v;
 }
 src.buffer=buf;src.loop=!flip;src.connect(ac.destination);src.start();if(!flip)sourceNode=src;
}
let taps=0,speechTimer,dragged=false;
function positionPet(px,py){
 if(pet.hidden||!pet.offsetWidth)return;
 const x=Math.max(6,Math.min(innerWidth-pet.offsetWidth-7,px));
 const y=Math.max(22,Math.min(innerHeight-pet.offsetHeight-6,py));
 pet.style.left=x+'px';pet.style.top=y+'px';pet.style.bottom=pet.style.right='auto';
 pet.classList.toggle('leftPet',x<innerWidth/2-pet.offsetWidth/2);
 pet.classList.toggle('highPet',y<150);
}
function recallPet(){
 if(prefs.petXY)positionPet(prefs.petXY[0]*innerWidth,prefs.petXY[1]*innerHeight);
}
window.addEventListener('resize',recallPet);
function guide(){
 pet.hidden=!!prefs.quiet;
 pet.innerHTML='<button id="hush" aria-label="隐藏爱莉">×</button><button id="hello" aria-label="与爱莉互动"><img src="assets/smile.png" alt="爱莉"></button><div id="speech" hidden></div>';
 $('hush').onclick=()=>{prefs.quiet=true;persist();pet.hidden=true;notify('可在设置里重新显示爱莉')};
 const hello=$('hello');
 hello.firstChild.draggable=false;hello.firstChild.onload=recallPet;
 hello.title='单击摸头，双击打开司书台，长按陪读，拖动停靠';
 window.bindEly?.(hello);
 hello.onpointerdown=e=>{
   dragged=false;
   const x=e.clientX,y=e.clientY,left=pet.offsetLeft,top=pet.offsetTop;
   hello.setPointerCapture(e.pointerId);
   hello.onpointermove=m=>{
     const dx=m.clientX-x,dy=m.clientY-y;
     if(Math.hypot(dx,dy)<5&&!dragged)return;
     dragged=true;positionPet(left+dx,top+dy);
   };
   hello.onlostpointercapture=()=>{
     hello.onpointermove=null;
     if(dragged){positionPet(pet.offsetLeft+pet.offsetWidth/2<innerWidth/2?7:innerWidth,pet.offsetTop);prefs.petXY=[pet.offsetLeft/innerWidth,pet.offsetTop/innerHeight];persist();}
   };
 };
 hello.onclick=e=>{
 if((dragged||hello.held)&&e.detail)return;
 taps++;const hidden=taps%5===0;
 if(hidden){prefs.secret=true;persist()}
 window.patEly?.(hidden);
 $('hello').firstChild.src='assets/'+(hidden?'kiss':taps%2?'cheer':'smile')+'.png';
 $('speech').hidden=false;
 $('speech').textContent=hidden?'找到了！你是粉色妖精的朋友啦 ♪':hour<6||hour>=23?'这么晚了，也要记得休息呀。':['今天，要拆开哪一封信呢？','小小的芯片里也有大大的世界。','抬头看一眼星空吧。','这么多齿轮，你都看懂了吗？','要和机械臂打个招呼吗？','遇到报错，也别忘了喝水。','一起看看这条产业链吧。','今天也要记得控制风险哦 ♪','旧书里会藏着谁的故事呢？','这次，又有什么样的故事在等着我们呢？','一起翻翻过去写的信吧。'][floor];
 clearTimeout(speechTimer);speechTimer=setTimeout(()=>{if($('speech'))$('speech').hidden=true},4500);
 };
}
function mood(){
 document.body.classList.toggle('still',!!prefs.still);
 document.body.classList.toggle('night',+prefs.skyMode===2||(!+prefs.skyMode&&(hour<6||hour>=18)));
}
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.dataset.pref){prefs[t.dataset.pref]=t.checked;if(t.dataset.pref==='quiet')guide();if(t.dataset.pref==='sfx'&&t.checked)noise(3)}
 else if(t.id==='skyMode')prefs.skyMode=+t.value;
 else if(t.id==='fontSize')prefs.size=+t.value;
 else if(t.id==='sound')noise(+t.value);
 else return;
 mood();persist();
});
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn)return;
 const d=btn.dataset;
 if(d.read)gate.close();
 if(d.room)enter(+d.room);
 if(d.year)showYear(d.year);
 if(d.place){
 if(d.place==='home'){
 if(gate.open&&!prefs.still){gate.classList.add('unseal');setTimeout(()=>{gate.classList.remove('unseal');enter()},460)}
 else enter();
 }else if(d.place==='welcome')invite();else openPanel(d.place);
 }
},true);

window.onReading=b=>{
 visit(b.c);if(!prefs.read.includes(b.id))prefs.read.push(b.id);
 if(prefs.sfx&&navigator.userActivation.hasBeenActive)noise(3);
};
let ready=0,saveTimer;
window.keepPlace=()=>{
 if(current&&ready===current.id&&!current.p){
 const range=paper.scrollHeight-paper.clientHeight;
 prefs.places[current.id]={ratio:range>0?paper.scrollTop/range:1};
 persist();
 }
};
window.restorePlace=b=>{
 ready=b.id;
 const ratio=prefs.places[b.id]?.ratio||0;
 paper.scrollTop=ratio>.99?0:ratio*Math.max(0,paper.scrollHeight-paper.clientHeight);
};
paper.addEventListener('scroll',()=>{clearTimeout(saveTimer);saveTimer=setTimeout(window.keepPlace,180)});
window.addEventListener('pagehide',window.keepPlace);
const fresh=dated.slice(0,6);
window.progressMark=b=>{
 const ratio=prefs.places[b.id]?.ratio;
 return `${fresh.includes(b)?'<em class="fresh">新</em>':''}${ratio?'<div class="meter" title="已读 '+Math.round(ratio*100)+'%" style="width:'+Math.min(100,ratio*100)+'%"></div>':''}`;
};
window.viewPDF=async(b,url)=>{
 paper.innerHTML=`<div id="pdfbar"><button id="prior">上一页</button><input id="jumpPage" type="number" aria-label="跳至页码" min="1" value="1"><span id="pageNo">加载中</span><button id="after">下一页</button><button id="magnify">放大</button><a target="_blank" rel="noopener" href="${url}">原件 ↗</a></div><div id="sheet"></div>`;
 const sheet=$('sheet');
 try{
 const pdfjs=await import('./vendor/pdf.min.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc=new URL('vendor/pdf.worker.min.mjs',document.baseURI).href;
 const doc=await pdfjs.getDocument({url,isEvalSupported:false}).promise;
 if(!sheet.isConnected){doc.destroy();return}
 let n=prefs.places[b.id]?.page||1;
 $('jumpPage').max=doc.numPages;
 $('jumpPage').onchange=e=>pageAt(Math.round(+e.target.value)||1).catch(fallback);
 $('magnify').onclick=e=>{e.target.textContent=sheet.classList.toggle('large')?'适宽':'放大'};
 async function pageAt(i){
 n=Math.max(1,Math.min(doc.numPages,i));
 const num=n;
 sheet.extractText=null;
 $('prior').disabled=n===1;$('after').disabled=n===doc.numPages;
 $('jumpPage').value=n;$('pageNo').textContent='/ '+doc.numPages;
 const pg=await doc.getPage(n);
 const canvas=document.createElement('canvas'),viewport=pg.getViewport({scale:Math.min(2.6,1860/pg.getViewport({scale:1}).width)});
 canvas.width=viewport.width;canvas.height=viewport.height;
 await pg.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
 if(n!==num||!sheet.isConnected)return;
 sheet.replaceChildren(canvas);paper.scrollTop=0;
 sheet.extractText=async()=>(await pg.getTextContent()).items.map(x=>x.str).join(' ');
 prefs.places[b.id]={page:n,ratio:n/doc.numPages};persist();
 reader.style.setProperty('--prog',100*n/doc.numPages+'%');
 }
 $('prior').onclick=()=>pageAt(n-1).catch(fallback);$('after').onclick=()=>pageAt(n+1).catch(fallback);
 await pageAt(n);
 }catch{fallback()}
 function fallback(){
 if(sheet.isConnected)paper.innerHTML=`<div class="pdf"><a href="${url}" target="_blank" rel="noopener">打开原始 PDF ↗</a><iframe src="${url}" title="PDF"></iframe></div>`;
 }
};
mood();render();route();
if(!location.hash&&!prefs.skip)invite();
