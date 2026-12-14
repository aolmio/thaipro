const F={m:'view',flt:'all',txt:'ขอบคุณ ภาษาไทย',cur:null,ans:true,sc:0,tot:0,st:0,best:store.get('ttm.fbest',0),seq:0};
const gname={looped:'Looped (traditional)',loopless:'Loopless (modern)',other:'Display'};
const fMsg=()=>online()?'<div class="empty">Not enough fonts loaded. Try again in a moment.</div>':'<div class="empty">Fonts are not saved on this device yet. Connect once and save them in the Offline tab.</div>';
function fList(){
const el=$('#f-list');if(!el)return;
const ids=FL.map(f=>f[0]).filter(i=>F.flt==='all'||genOf(i)===F.flt),ov=store.get('ttm.fstyle',{}),use=store.get('ttm.font','sarabun');
el.innerHTML=ids.map(id=>{const f=FM[id],g=genOf(id);return`<div class="card" style="margin-bottom:10px"><div class="row" style="justify-content:space-between"><b>${esc(f.fam)}</b><span class="pill">${gname[g]}${ov[id]?' (yours)':''}${fonts.has.has(id)?' · saved':''}</span></div><div style="font-family:${fam(id)};font-size:2.4rem;font-weight:700;line-height:1.5;padding:6px 0;overflow-wrap:anywhere">${esc(F.txt||'ก')}</div><div class="row"><button class="btn sm${use===id?' p':''}" data-a="fuse" data-v="${id}">${use===id?'In use':'Use in app'}</button><button class="btn sm" data-a="fflip" data-v="${id}">Mark as ${g==='looped'?'loopless':'looped'}</button></div></div>`}).join('')}
function fView(){
$('#f-body').innerHTML=`<div class="card"><label class="lb" for="f-txt">Your text</label><input id="f-txt" type="text" value="${esc(F.txt)}"><div class="row" style="margin-top:10px">${[['all','All'],['looped','Looped'],['loopless','Loopless'],['other','Display']].map(([k,l])=>`<button class="btn sm${F.flt===k?' sel':''}" data-a="fflt" data-v="${k}">${l}</button>`).join('')}</div></div><div id="f-list" style="margin-top:12px"></div><p class="sub" style="margin-top:12px">Looped or loopless labels follow each font's known design. If you disagree with one, flip it and the games use your choice.</p>`;
fList();fonts.need(FL.map(f=>f[0])).then(fList)}


const FR=10;
let SP=null;
const CF=[['บ','ป'],['ข','ช'],['ผ','ฝ'],['พ','ฟ'],['ด','ค'],['ธ','ร'],['ม','ฆ'],['ว','ร'],['ถ','ภ'],['ล','ส'],['น','ม'],['ต','ด'],['อ','ฮ'],['ก','ภ'],['ซ','ฐ']];
const MKR=/[่-๋]/g,MKS=['่','้','๊','๋'];
function similar(w,n){
SP=SP||[...new Set([...Object.keys(LEX),...MP.flat().map(x=>x.w),...FW,...[...DM.keys()].filter(k=>k.length<=8)])];
const base=w.replace(MKR,''),out=[];
SP.forEach(x=>{if(x===w||Math.abs(x.length-w.length)>1)return;let d=2;if(x.length===w.length){d=0;for(let i=0;i<x.length;i++)if(x[i]!==w[i])d++}if(d===1||x.replace(MKR,'')===base)out.push(x)});
const res=shuffle(out).slice(0,n),seen=new Set([w,...res]);
let g=0;
while(res.length<n&&g++<300){
const ch=[...w],i=Math.floor(Math.random()*ch.length),c=ch[i],p=CF.find(q=>q.includes(c));
if(p)ch[i]=p[0]===c?p[1]:p[0];else if(MKS.includes(c))ch[i]=pick(MKS.filter(m=>m!==c));else if(i>0&&Math.random()<.4)ch.splice(i,0,pick(MKS));else continue;
const t=ch.join('');
if(!seen.has(t)){seen.add(t);res.push(t)}}
return res}
function runFonts(){
$('#f-seg').innerHTML=[['view','Compare'],['g1','Head text: find it in headless'],['g2','Headless text: find it in head']].map(([k,l])=>`<button role="tab" aria-selected="${k===F.m}" data-a="ftab" data-v="${k}">${l}</button>`).join('');
if(F.m==='view'){F.seq++;return fView()}
F.round=0;F.sc=0;F.tot=0;F.st=0;
$('#f-body').innerHTML='<div class="card" id="f-game"></div>';
fNext()}
function fScore(){const e=$('#f-sc');if(e)e.textContent=`Score ${F.sc}/${F.tot} · Streak ${F.st}`}
async function fNext(){
const my=++F.seq,box=$('#f-game');if(!box)return;
if(F.round>=FR){fEnd();return}
F.cur=null;F.ans=false;
box.innerHTML='<div class="empty">Loading fonts…</div>';
const a=F.m==='g1'?'looped':'loopless',b=a==='looped'?'loopless':'looped',w=pick(FW.concat(MP.flat().map(x=>x.w)));
const sh=await fontPool(a,1),op=await fontPool(b,5);
if(my!==F.seq)return;
if(!sh.length||op.length<4){box.innerHTML=fMsg();return}
const texts=[w,...similar(w,op.length-1)],k=Math.min(op.length,texts.length);
const opts=shuffle(op.slice(0,k).map((id,i)=>({id,t:texts[i]})));
F.cur={w,shown:sh[0],opts,a,b};F.round++;
box.innerHTML=`<div class="row" style="justify-content:space-between"><span class="wa">Round ${F.round} of ${FR}</span><span class="wa" id="f-sc"></span></div><div class="pg"><i style="width:${(F.round-1)/FR*100}%"></i></div>
<div class="wa" style="text-align:center">${a==='looped'?'This text is in a font with heads':'This text is in a headless font'}</div>
<div class="th" style="font-family:${fam(sh[0])};font-weight:700;font-size:clamp(3rem,10vw,5rem);line-height:1.3;text-align:center;padding:6px 0">${esc(w)}</div>
<div class="sub" style="text-align:center">Tap the same text. These ${b==='loopless'?'headless':'head'} fonts show similar but different texts.</div>
<div class="fgc" style="margin-top:12px;grid-template-columns:repeat(auto-fill,minmax(140px,1fr))">${opts.map((o,i)=>`<button class="ft" data-a="fans" data-v="${i}" style="font-family:${fam(o.id)}">${esc(o.t)}<small style="display:block;font:600 .7rem 'TTM UI';color:var(--mu)">${i+1}</small></button>`).join('')}</div>
<div id="f-fb" class="wa" style="margin-top:14px;text-align:center" aria-live="polite"></div>
<div class="row" style="justify-content:center;margin-top:10px"><button class="btn p" id="f-nx" data-a="fnext" hidden>${F.round>=FR?'See result':'Next (Enter)'}</button></div>`;
fScore()}
function fAns(v){
if(F.ans||!F.cur)return;F.ans=true;F.tot++;
const c=F.cur,i=+v,ok=c.opts[i].t===c.w;
$$('#f-game .ft').forEach((b,j)=>{b.disabled=true;b.insertAdjacentHTML('beforeend',`<small style="display:block;font:600 .7rem 'TTM UI';color:var(--mu)">${esc(FM[c.opts[j].id].fam)}</small>`);if(c.opts[j].t===c.w)b.classList.add('ok');else if(j===i)b.classList.add('ng')});
if(ok){F.sc++;F.st++}else F.st=0;
award(ok?8:1,{ok,font:1,combo:F.st});
$('#f-fb').innerHTML=`${ok?'Correct':'Not quite'}: the text was <b class="th">${esc(c.w)}</b>. The others were similar: ${c.opts.filter(o=>o.t!==c.w).map(o=>`<span class="th">${esc(o.t)}</span>`).join(' · ')}`;
$('#f-nx').hidden=false;fScore();
const q=F.seq;if(ok&&F.round<FR)setTimeout(()=>{if(q===F.seq&&F.ans&&cur()==='fonts')fNext()},1800)}
function fEnd(){
const nb=F.sc>F.best;if(nb){F.best=F.sc;store.set('ttm.fbest',F.best)}
const bonus=F.sc>=8?10:F.sc>=5?5:2;award(bonus,{});
$('#f-game').innerHTML=`<div class="pop" style="text-align:center"><div class="big" style="font-size:3rem">${F.sc}/${FR}</div><div class="sub">${F.sc>=8?'Sharp eyes':F.sc>=5?'Getting there':'Keep comparing the letter shapes'} · +${bonus} XP${nb?' · new best':''} · best ${F.best}</div><div class="row" style="justify-content:center;margin-top:14px"><button class="btn p" data-a="fagain">Play again</button></div></div>`}
