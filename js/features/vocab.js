const V={m:'cards',src:store.get('ttm.vsrc','all'),cur:null,ans:true,sc:0,tot:0,st:0,seq:0,flip:false,mt:null,q:'',dk:null,dkey:''};
const VMODES=[['cards','Cards'],['mean','Meaning'],['fill','Fill the blank'],['rev','Thai from English'],['listen','Listen'],['say','Pronounce'],['match','Match'],['browse','Browse']];
const vw={get:()=>store.get('ttm.vw',{}),bump(w,ok){const d=this.get(),e=d[w]||(d[w]={ok:0,ng:0});if(ok)e.ok++;else e.ng++;store.set('ttm.vw',d)}};
function vdeck(){
const key=V.src+'|'+DM.size;
if(V.dk&&V.dkey===key)return V.dk;
const mp=new Map(),add=(w,v,s)=>{if(w.length>12)return;const o=mp.get(w);if(o){if(!o.x&&v.x)o.x=v.x;if(!o.r&&v.r)o.r=v.r;return}mp.set(w,{w,m:v.m,a:v.a||[],r:v.r||'',s,x:v.x||''})};
if(V.src==='all'||V.src==='seed')Object.entries(LEX).forEach(([w,v])=>add(w,v,'seed'));
DM.forEach((v,w)=>{if(V.src==='all'||V.src===v.s)add(w,v,v.s)});
V.dk=[...mp.values()];V.dkey=key;return V.dk}
function vsy(w){let t;try{t=parse(w)}catch{return[]}return t.flatMap(x=>x.sy||[])}
const vrom=sy=>sy.map(fr).join('-');
function frP(y){const p=ROMS;ROMS='pai';try{return fr(y)}finally{ROMS=p}}
function vpick(ex,d){
d=d||vdeck();
if(!d.length)return null;
const st=vw.get(),wt=d.map(x=>{const e=st[x.w]||{ok:0,ng:0};return x.w===ex?0:Math.max(.5,1+e.ng*3-Math.min(e.ok,3)*.5)});
let r=Math.random()*wt.reduce((a,b)=>a+b,0),i=0;
for(;i<d.length-1;i++){r-=wt[i];if(r<0)break}
return d[i]}
const vEmpty=()=>'<div class="empty card">Not enough words yet. Connect once and the dictionary packs download by themselves, or open the Offline tab to download them.<div class="row" style="justify-content:center;margin-top:12px"><button class="btn p" data-a="goof">Open Offline tab</button></div></div>';
function runVocab(){
$('#w-seg').innerHTML=VMODES.map(([k,l])=>`<button role="tab" aria-selected="${k===V.m}" data-a="vmode" data-v="${k}">${l}</button>`).join('');
const cnt={};DM.forEach(v=>{cnt[v.s]=(cnt[v.s]||0)+1});
$('#w-top').innerHTML=profHtml()+`<label class="lb" for="w-src">Word source</label><select id="w-src" style="margin-bottom:14px"><option value="all">All sources (${vdeckCount()})</option><option value="seed">Starter words (${Object.keys(LEX).length})</option>${sources().map(x=>`<option value="${esc(x.id)}">${esc(x.name)} (${cnt[x.id]||0})</option>`).join('')}</select>`;
$('#w-src').value=V.src;
if(!$('#w-src').value){V.src='all';$('#w-src').value='all'}
vBody()}
function vdeckCount(){const o=V.src;V.src='all';const n=vdeck().length;V.src=o;V.dk=null;return n}
function vFoot(){return`<div class="row" style="justify-content:center;margin-top:10px"><span class="wa">Score ${V.sc}/${V.tot} · Streak ${V.st}</span></div>`}
function vBody(){
V.seq++;
const b=$('#w-body');if(!b)return;
if(V.m==='browse')return vBrowse();
if(V.m==='match')return vMatch();
if(V.m==='cards')return vCards();
if(V.m==='say')return vSay();
if(V.m==='fill')return vFill();
vQuiz()}
function vCards(){
const d=vdeck();
if(d.length<1){$('#w-body').innerHTML=vEmpty();return}
if(!V.cur||V.cur.mode!=='cards'){V.cur={mode:'cards',c:vpick()};V.flip=false}
const c=V.cur.c,sy=vsy(c.w);
$('#w-body').innerHTML=`<div class="card" style="text-align:center"><div class="big th">${esc(c.w)}</div><div class="row" style="justify-content:center"><button class="btn ic" data-a="vspk" aria-label="Play">&#9835;</button><button class="btn sm" data-a="vslow">Slow</button></div>
${V.flip?`<div style="margin-top:14px"><div style="font-size:1.4rem;font-weight:700">${esc(vrom(sy))}</div><div class="row" style="justify-content:center;margin:8px 0">${sy.map(y=>`<span class="tg t-${y.tone}">${T[y.tone][0]} ${T[y.tone][1]}</span>`).join('')}</div>${sy.length?contour(sy.map(y=>y.tone)):''}<div style="font-size:1.2rem;margin-top:8px"><b>${esc(c.m)}</b></div>${c.a.length?`<div class="wa">${c.a.map(esc).join(' · ')}</div>`:''}<div class="row" style="justify-content:center;margin-top:14px"><button class="btn" data-a="vgrade" data-v="0">Again</button><button class="btn p" data-a="vgrade" data-v="1">Got it (Space)</button><button class="btn sm" data-a="vadd">Add to review</button></div></div>`:`<p class="sub" style="margin:12px auto">Say the word and its tone aloud, then flip.</p><div class="row" style="justify-content:center"><button class="btn p" data-a="vflip">Flip (Space)</button></div>`}</div>`+vFoot();
if(!V.flip)spk(c.w)}
function vQuiz(){
const d=vdeck();
if(d.length<4){$('#w-body').innerHTML=vEmpty();return}
const c=vpick(V.cur&&V.cur.c&&V.cur.c.w);
let pool=shuffle(d.filter(x=>x.w!==c.w&&x.m.toLowerCase()!==c.m.toLowerCase()&&(V.m==='mean'||Math.abs(x.w.length-c.w.length)<=2)));
if(pool.length<3)pool=shuffle(d.filter(x=>x.w!==c.w));
const opts=shuffle([c,...pool.slice(0,3)]);
V.cur={mode:V.m,c,opts};V.ans=false;
const head=V.m==='mean'?`<div class="big th">${esc(c.w)}</div>`:V.m==='rev'?`<div class="big" style="font-size:clamp(1.8rem,6vw,2.8rem)">${esc(c.m)}</div>`:`<div class="big">?</div>`;
$('#w-body').innerHTML=`<div class="card">${head}<div class="row" style="justify-content:center">${V.m==='rev'?'':`<button class="btn ic" data-a="vspk" aria-label="Play">&#9835;</button>`}</div><div class="opts" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${opts.map((x,i)=>`<button class="opt" data-a="vans" data-v="${i}"><kbd>${i+1}</kbd>${V.m==='mean'?esc(x.m):`<span class="th" style="font-size:1.6rem">${esc(x.w)}</span>`}</button>`).join('')}</div><div class="fb" id="w-fb" aria-live="polite"></div><div class="row" style="justify-content:center"><button class="btn p" id="w-nx" data-a="vnext" hidden>Next (Enter)</button></div></div>`+vFoot();
if(V.m==='listen')spk(c.w)}
function vAns(i){
if(V.ans||!V.cur||!V.cur.opts)return;V.ans=true;V.tot++;
const{c,opts}=V.cur,ok=opts[+i].w===c.w;
$$('#w-body .opt').forEach((b,j)=>{b.disabled=true;if(opts[j].w===c.w)b.classList.add('ok');else if(j===+i)b.classList.add('ng')});
if(ok){V.sc++;V.st++}else V.st=0;
const sy=vsy(c.w);
vw.bump(c.w,ok);award(ok?6:1,{ok,combo:V.st});
if(!ok)srs.add(c.w,tn(sy),c.m,false);
$('#w-fb').innerHTML=`${ok?'Correct':'Not quite'}: <b class="th">${esc(c.w)}</b> ${esc(vrom(sy))} · ${esc(c.m)}${c.a.length?` (${c.a.map(esc).join(', ')})`:''}${V.m==='fill'?`<div class="th" style="font-size:1.2rem;margin-top:6px">${esc(c.x)}</div>`:''}`;
$('#w-nx').hidden=false;
if(V.m!=='listen'||!ok)spk(V.m==='fill'?c.x:c.w);
const q=V.seq;if(ok)setTimeout(()=>{if(q===V.seq&&V.ans&&cur()==='vocab')vBody()},1500)}
function vSay(){
const d=vdeck().filter(x=>{const n=vsy(x.w).length;return n>=1&&n<=3});
if(d.length<2){$('#w-body').innerHTML=vEmpty();return}
const c=vpick(V.cur&&V.cur.c&&V.cur.c.w,d),sy=vsy(c.w),tones=sy.map(y=>y.tone);
const lab=ts=>sy.map((y,i)=>frP({...y,tone:ts[i]})).join('-')+' · '+ts.map(t=>T[t][1]).join(' ');
const set=new Map([[lab(tones),tones]]);
let g=0;
while(set.size<4&&g++<80){const ts=tones.map(t=>Math.random()<1/tones.length+.3?pick(TK.filter(k=>k!==t)):t);if(ts.join()!==tones.join())set.set(lab(ts),ts)}
const opts=shuffle([...set.keys()]);
V.cur={mode:'say',c,opts,right:lab(tones),tones};V.ans=false;
$('#w-body').innerHTML=`<div class="card"><div class="big th">${esc(c.w)}</div><div class="row" style="justify-content:center"><button class="btn ic" data-a="vspk" aria-label="Play">&#9835;</button><button class="btn sm" data-a="vslow">Slow</button></div><p class="sub" style="text-align:center;margin:8px 0">${esc(c.m)}. Which reading and tone is right?</p><div class="opts" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">${opts.map((x,i)=>`<button class="opt" data-a="vans" data-v="${i}"><kbd>${i+1}</kbd>${esc(x)}</button>`).join('')}</div><div class="fb" id="w-fb" aria-live="polite"></div><div class="row" style="justify-content:center"><button class="btn p" id="w-nx" data-a="vnext" hidden>Next (Enter)</button></div></div>`+vFoot()}
function vSayAns(i){
if(V.ans||!V.cur||V.cur.mode!=='say')return;V.ans=true;V.tot++;
const c=V.cur.c,ok=V.cur.opts[+i]===V.cur.right;
$$('#w-body .opt').forEach((b,j)=>{b.disabled=true;if(V.cur.opts[j]===V.cur.right)b.classList.add('ok');else if(j===+i)b.classList.add('ng')});
if(ok){V.sc++;V.st++}else V.st=0;
vw.bump(c.w,ok);award(ok?7:1,{ok,combo:V.st});
if(!ok)srs.add(c.w,tn(vsy(c.w)),c.m,false);
$('#w-fb').innerHTML=`${ok?'Correct':'Not quite'}: <b class="th">${esc(c.w)}</b> is ${esc(V.cur.right)}${contour(V.cur.tones)}`;
$('#w-nx').hidden=false;spk(c.w);
const q=V.seq;if(ok)setTimeout(()=>{if(q===V.seq&&V.ans&&cur()==='vocab')vBody()},1800)}
function vMatch(){
if(!V.mt){const d=vdeck();if(d.length<6){$('#w-body').innerHTML=vEmpty();return}
const ws=shuffle(d).slice(0,6);V.mt={ws,l:shuffle(ws),r:shuffle(ws),sel:null,ok:new Set(),miss:0,fin:0,flash:null}}
const M=V.mt,cd=(k,x,html)=>{const v=k+':'+x.w,ok=M.ok.has(x.w),on=M.sel===v,fl=M.flash&&M.flash.includes(v);return`<button class="opt${on?' on':''}${ok?' ok':''}${fl?' shake ng':''}" data-a="vtap" data-v="${esc(v)}" ${ok?'disabled':''}>${html}</button>`};
$('#w-body').innerHTML=`<div class="card"><label class="lb">Match each Thai word with its meaning</label><div class="mt" style="margin-top:10px"><div style="display:grid;gap:8px">${M.l.map(x=>cd('l',x,`<span class="th" style="font-size:1.5rem">${esc(x.w)}</span>`)).join('')}</div><div style="display:grid;gap:8px">${M.r.map(x=>cd('r',x,esc(x.m.length>40?x.m.slice(0,40)+'…':x.m))).join('')}</div></div>${M.fin?`<div class="pop" style="margin-top:14px;text-align:center"><div class="res" style="margin:0">Round clear +${M.fin} XP</div><div class="wa">${M.miss?M.miss+' slip'+(M.miss>1?'s':''):'No slips'}</div><div class="row" style="justify-content:center;margin-top:10px"><button class="btn p" data-a="vmnew">Next round</button></div></div>`:`<p class="sub" style="margin-top:12px">${M.ok.size}/6 matched · Slips ${M.miss}. Tap a word, then its meaning. Each match plays the word.</p>`}</div>`;
M.flash=null}
function vTap(v){
const M=V.mt;if(!M||M.fin)return;
const side=v[0],w=v.slice(2);
if(M.ok.has(w))return;
if(!M.sel||M.sel[0]===side){M.sel=M.sel===v?null:v;vMatch();return}
const a=M.sel[0]==='l'?M.sel:v,b=M.sel[0]==='l'?v:M.sel,wa=a.slice(2),wb=b.slice(2);
M.sel=null;
if(wa===wb){M.ok.add(wa);V.st++;V.sc++;V.tot++;vw.bump(wa,true);award(6+Math.min(V.st,10),{ok:1,combo:V.st});spk(wa);if(M.ok.size===M.ws.length){M.fin=Math.max(3,12-M.miss*3);award(M.fin,{})}}
else{M.miss++;V.st=0;V.tot++;vw.bump(wa,false);award(1,{ok:0});M.flash=[a,b];const x=M.ws.find(y=>y.w===wa);if(x)srs.add(x.w,tn(vsy(x.w)),x.m,false)}
vMatch()}
function vFill(){
const all=vdeck(),d=all.filter(x=>x.x&&x.x.includes(x.w));
if(d.length<4){$('#w-body').innerHTML='<div class="empty card">No example sentences saved yet. Open the Offline tab and press Update on the LEXiTRON source to download words with example sentences.<div class="row" style="justify-content:center;margin-top:12px"><button class="btn p" data-a="goof">Open Offline tab</button></div></div>';return}
const c=vpick(V.cur&&V.cur.c&&V.cur.c.w,d);
const pool=shuffle(all.filter(x=>x.w!==c.w&&!c.x.includes(x.w)&&Math.abs(x.w.length-c.w.length)<=2)),pl=pool.length>=3?pool:shuffle(all.filter(x=>x.w!==c.w&&!c.x.includes(x.w)));
const opts=shuffle([c,...pl.slice(0,3)]);
V.cur={mode:'fill',c,opts};V.ans=false;
$('#w-body').innerHTML=`<div class="card"><div class="thbig th" style="text-align:center;padding:10px 0">${esc(c.x.replace(c.w,'＿＿＿'))}</div><p class="sub" style="text-align:center">Which word completes the sentence? Meaning of the missing word: <b>${esc(c.m)}</b></p><div class="opts" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${opts.map((x,i)=>`<button class="opt" data-a="vans" data-v="${i}"><kbd>${i+1}</kbd><span class="th" style="font-size:1.6rem">${esc(x.w)}</span></button>`).join('')}</div><div class="fb" id="w-fb" aria-live="polite"></div><div class="row" style="justify-content:center"><button class="btn p" id="w-nx" data-a="vnext" hidden>Next (Enter)</button></div></div>`+vFoot()}
function vBrowseList(){
const el=$('#v-list');if(!el)return;
const q=V.q.toLowerCase(),L=vdeck().filter(x=>!q||x.w.includes(V.q)||x.m.toLowerCase().includes(q)||x.a.some(a=>a.toLowerCase().includes(q))||(x.r||'').toLowerCase().includes(q)).slice(0,60);
el.innerHTML=L.length?L.map(x=>{const sy=vsy(x.w);return`<div class="hi"><div><span class="th" style="font-size:1.5rem;font-weight:700">${esc(x.w)}</span> <b>${esc(vrom(sy))}</b> <span class="wa">${sy.map(y=>T[y.tone][1]).join(' · ')}</span><div>${esc(x.m)}${x.a.length?` <span class="wa">${x.a.map(esc).join(' · ')}</span>`:''}</div></div><div class="row"><button class="btn ic" data-a="spkw" data-v="${esc(x.w)}" aria-label="Play">&#9835;</button><button class="btn sm" data-a="vaddw" data-v="${esc(x.w)}">Add to review</button></div></div>`}).join(''):'<div class="empty">No match.</div>'}
function vBrowse(){
$('#w-body').innerHTML=`<input type="search" id="v-q" placeholder="Search Thai, English or romanization" value="${esc(V.q)}" style="margin-bottom:12px"><div id="v-list"></div>`;
vBrowseList()}
