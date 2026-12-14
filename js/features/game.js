const GOAL=50;
const G0={xp:0,days:{},mast:{},bd:{},disc:{},best:{blitz:0,combo:0},cor:0,fc:0};
function gstate(){const g=store.get('ttm.g',null)||{};return{...G0,...g,days:g.days||{},mast:g.mast||{},bd:g.bd||{},disc:g.disc||{},best:{...G0.best,...(g.best||{})}}}
function lvl(xp){let l=1,n=60;while(xp>=n){xp-=n;l++;n=Math.round(n*1.25)}return{l,cur:xp,need:n}}
const RK=[['mid','',1,0],['mid','',0,0],['mid','่',1,0],['mid','้',1,0],['mid','๊',1,0],['mid','๋',1,0],['high','',1,0],['high','',0,0],['high','่',1,0],['high','้',1,0],['low','',1,0],['low','',0,0],['low','',0,1],['low','่',1,0],['low','้',1,0]];
const rkey=r=>r[1]?r[0]+r[1]:r[0]+'||'+(r[2]?1:0)+(r[0]==='low'&&!r[2]?'|'+r[3]:'');
const rlabel=r=>{const c=r[0][0].toUpperCase()+r[0].slice(1);return r[1]?`${c} · ${MK[r[1]]}`:`${c} · ${r[2]?'live':'dead'+(r[0]==='low'?(r[3]?' long':' short'):'')}`};
const rtone=r=>toneOf(r[0],r[1],!!r[2],r[3]);
const BADGES=[['f1','First answer','Get one right',g=>g.cor>=1],['c5','Combo 5','Five right in a row',g=>g.best.combo>=5],['c15','Combo 15','Fifteen right in a row',g=>g.best.combo>=15],['rh','Rule hunter','Meet all 15 rules',g=>RK.every(r=>g.disc[rkey(r)]||g.mast[rkey(r)])],['ts','Tone sage','Three stars on every rule',g=>RK.every(r=>(g.mast[rkey(r)]||0)>=6)],['b15','Blitz 15','15 right in one Blitz',g=>g.best.blitz>=15],['b30','Blitz 30','30 right in one Blitz',g=>g.best.blitz>=30],['fe','Sharp eye','10 font answers right',g=>g.fc>=10],['l5','Level 5','Reach level 5',g=>lvl(g.xp).l>=5],['dg','Daily goal','Reach 50 XP in one day',g=>Object.values(g.days).some(x=>x>=GOAL)]];
function award(n,o={}){
const g=gstate(),k=dk(),pl=lvl(g.xp).l;
g.xp+=n;g.days[k]=(g.days[k]||0)+n;
Object.keys(g.days).sort().slice(0,-60).forEach(x=>delete g.days[x]);
if(o.combo>g.best.combo)g.best.combo=o.combo;
if(o.blitz>g.best.blitz)g.best.blitz=o.blitz;
if(o.rule){const m=g.mast[o.rule]||0;g.mast[o.rule]=o.ok?Math.min(8,m+1):Math.max(0,m-1)}
if(o.disc)g.disc[o.disc]=1;
if(o.ok){g.cor++;if(o.font)g.fc++}
const msgs=[];
if(lvl(g.xp).l>pl)msgs.push('Level '+lvl(g.xp).l);
BADGES.forEach(b=>{if(!g.bd[b[0]]&&b[3](g)){g.bd[b[0]]=k;msgs.push('Badge: '+b[1])}});
store.set('ttm.g',g);log.bump('g');
if(msgs.length)toast(msgs.join(' · '));
return g}

function profHtml(){
const g=gstate(),L=lvl(g.xp),td=g.days[dk()]||0,st=streak(log.get());
return`<div class="row" style="gap:14px;margin-bottom:12px"><b>Lv ${L.l}</b><div style="flex:1;min-width:120px"><div class="pg" style="margin:0" role="progressbar" aria-valuenow="${L.cur}" aria-valuemax="${L.need}"><i style="width:${L.cur/L.need*100}%"></i></div></div><span class="wa">${g.xp} XP · ${Math.min(td,GOAL)}/${GOAL} today${td>=GOAL?' ✓':''} · ${st} day streak</span></div>`}

function mapHtml(){
const g=gstate();
const tiles=RK.map(r=>{const k=rkey(r),m=g.mast[k]||0,st=Math.min(3,Math.floor(m/2)),t=rtone(r);return`<div class="tile t-${t}" style="${g.disc[k]||m?'':'opacity:.45'}"><span><b>${esc(rlabel(r))}</b><small>${'★'.repeat(st)}${'☆'.repeat(3-st)} · ${T[t][1]}</small></span></div>`}).join('');
const got=BADGES.filter(b=>g.bd[b[0]]).length;
const bs=BADGES.map(b=>`<span class="pill" style="${g.bd[b[0]]?'':'opacity:.4'}" title="${esc(b[2])}">${g.bd[b[0]]?'★ ':''}${esc(b[1])}</span>`).join('');
return`<details style="margin-top:18px"><summary class="btn sm" style="display:inline-block;cursor:pointer">Rule mastery and badges (${got}/${BADGES.length})</summary><div class="grid" style="margin-top:12px">${tiles}</div><div class="row" style="margin-top:12px">${bs}</div><p class="wa" style="margin-top:10px">Stars grow with right answers on a rule and drop with wrong ones. Weak rules come up more often in Challenge, Blitz and Match.</p></details>`}
const hintText=r=>r[0]==='mid'?(r[1]?'Mid class: each mark has its own tone. Ek, Tho, Tri, Chattawa in order give low, falling, high, rising.':'Mid class without a mark: live is mid, dead is low.'):r[0]==='high'?(r[1]?'High class with a mark: Ek gives low and Tho gives falling, like mid class.':'High class without a mark: live rises, dead is low.'):(r[1]?'Low class with a mark: Ek gives falling, Tho gives high.':'Low class without a mark: live is mid. Dead short is high, dead long is falling.');
const CH={m:'explore',cur:null,ans:true,combo:0,sc:0,tot:0,hint:false,left:60,iv:null,run:false,end:0,fb:null,seq:0,bc:0,xp:0,res:null,mt:null};
function cstop(){clearInterval(CH.iv);CH.iv=null}
function rpick(){const g=gstate(),w=RK.map(r=>Math.max(1,6-(g.mast[rkey(r)]||0)));let x=Math.random()*w.reduce((a,b)=>a+b,0),i=0;for(;i<RK.length-1;i++){x-=w[i];if(x<0)break}return RK[i]}
function cnext(){
let r,n=0;do{r=rpick()}while(CH.cur&&rkey(CH.cur.r)===rkey(r)&&++n<8);
CH.cur={r,t:rtone(r)};CH.ans=false;CH.hint=false;CH.fb=null;CH.seq++;runCalc()}
function exOf(r){return CEX[rkey(r)]}
function cAns(v){
if(CH.ans||!CH.cur||(CH.m==='blitz'&&!CH.run))return;
const r=CH.cur.r,ok=v===CH.cur.t;CH.ans=true;CH.tot++;
let xp;
if(ok){CH.combo++;CH.sc++;xp=Math.max(2,6+Math.min(CH.combo,10)-(CH.hint?5:0))}else{CH.combo=0;xp=1}
CH.bc=Math.max(CH.bc,CH.combo);CH.xp+=xp;
award(xp,{ok,rule:rkey(r),combo:CH.combo});
if(CH.m==='blitz'){cnext();return}
CH.fb={ok,v,xp};
runCalc();
const ex=exOf(r);if(ex)spk(ex[0]);
if(ok){const q=CH.seq;setTimeout(()=>{if(q===CH.seq&&CH.ans&&CH.m==='chal'&&cur()==='calc')cnext()},2200)}}
function cstart(){
CH.m='blitz';CH.run=true;CH.left=60;CH.combo=0;CH.sc=0;CH.tot=0;CH.bc=0;CH.xp=0;CH.res=null;CH.cur=null;cstop();CH.end=Date.now()+60000;
CH.iv=setInterval(()=>{if(cur()!=='calc'||CH.m!=='blitz'){cstop();CH.run=false;return}const l=Math.max(0,Math.ceil((CH.end-Date.now())/1000)),e=$('#c-time'),b=$('#c-bar');CH.left=l;if(e)e.textContent=l;if(b)b.style.width=Math.max(0,(CH.end-Date.now())/600)+'%';if(l<=0)cend()},200);
cnext()}
function cend(){
cstop();CH.run=false;
const g=gstate(),nb=CH.sc>g.best.blitz,bonus=Math.floor(CH.sc/2);
award(bonus,{blitz:CH.sc});
CH.res={sc:CH.sc,tot:CH.tot,bc:CH.bc,xp:CH.xp+bonus,nb};CH.cur=null;runCalc()}
function newMatch(){
const g=gstate(),rules=TK.map(t=>{const L=RK.filter(r=>rtone(r)===t),w=L.map(r=>Math.max(1,6-(g.mast[rkey(r)]||0)));let x=Math.random()*w.reduce((a,b)=>a+b,0),i=0;for(;i<L.length-1;i++){x-=w[i];if(x<0)break}return L[i]});
CH.mt={rules:shuffle(rules),tones:shuffle(TK),sel:null,ok:new Set(),miss:0,fin:0,flash:null}}
function mTap(v){
const M=CH.mt;if(!M||M.fin||M.ok.has(v))return;
if(!M.sel||M.sel[0]===v[0]){M.sel=M.sel===v?null:v;cGame();return}
const a=M.sel[0]==='r'?M.sel:v,b=M.sel[0]==='r'?v:M.sel,rk=a.slice(2),tn=b.slice(2),r=M.rules.find(x=>rkey(x)===rk),good=rtone(r)===tn;
M.sel=null;
if(good){M.ok.add(a);M.ok.add(b);CH.combo++;CH.bc=Math.max(CH.bc,CH.combo);award(6+Math.min(CH.combo,10),{ok:1,rule:rk,combo:CH.combo});const ex=exOf(r);if(ex)spk(ex[0]);
if(M.ok.size===M.rules.length*2){M.fin=Math.max(3,12-M.miss*3);award(M.fin,{});CH.sc++}}
else{CH.combo=0;M.miss++;award(1,{ok:0,rule:rk});M.flash=[a,b]}
cGame();M.flash=null}
function cGame(){
const st=$('#c-steps'),rs=$('#c-res');
if(CH.m==='match'){
if(!CH.mt)newMatch();
const M=CH.mt,card=(k,id,html,cls)=>{const v=k+':'+id,on=M.sel===v,ok=M.ok.has(v),fl=M.flash&&M.flash.includes(v);return`<button class="opt ${cls||''}${on?' on':''}${ok?' ok':''}${fl?' shake ng':''}" data-a="mtap" data-v="${esc(v)}" ${ok?'disabled':''}>${html}</button>`};
st.innerHTML=`<label class="lb">Match each rule with the tone it makes</label><div class="mt" style="margin-top:10px"><div>${M.rules.map(r=>card('r',rkey(r),`<span class="cl-${r[0]}">${esc(rlabel(r))}</span>`)).join('')}</div><div>${M.tones.map(t=>card('t',t,`<span class="cut t-${t}">${T[t][0]} ${T[t][1]}</span> <span class="th">${T[t][2]}</span>`)).join('')}</div></div>`;
$$('#c-steps .mt > div').forEach(d=>{d.style.display='grid';d.style.gap='8px'});
rs.innerHTML=M.fin?`<div class="pop"><div class="res" style="margin:0">Round clear +${M.fin} XP</div><div class="wa">${M.miss?M.miss+' slip'+(M.miss>1?'s':''):'No slips, perfect round'}. Each match played the example word aloud.</div><div class="row" style="margin-top:12px"><button class="btn p" data-a="mnew">Next round</button></div></div>`:`<div class="row"><span class="pill">${M.ok.size/2}/${M.rules.length} matched</span><span class="pill">Combo ×${CH.combo}${CH.combo>=3?' 🔥':''}</span><span class="pill">Slips ${M.miss}</span></div><p class="sub" style="margin-top:12px">Tap a rule on the left, then the tone it makes on the right. Matches raise your combo.</p>`;
return}
if(CH.m==='blitz'&&!CH.run){
st.innerHTML=`<label class="lb">Blitz</label><p class="sub">Answer as many tones as you can in 60 seconds. Each right answer in a row raises your combo and XP. Best: <b>${gstate().best.blitz}</b></p><div class="row"><button class="btn p" data-a="cstart">Start</button></div>`;
rs.innerHTML=CH.res?`<div class="pop"><div class="res" style="margin:0">Score ${CH.res.sc} of ${CH.res.tot}</div><div class="wa">Best combo ${CH.res.bc} · ${CH.res.xp} XP earned${CH.res.nb?' · new best!':''}</div></div>`:'<div class="empty">Your result shows here.</div>';return}
if(!CH.cur){cnext();return}
const r=CH.cur.r,t=CH.cur.t,c=r[0][0].toUpperCase()+r[0].slice(1),fb=CH.fb,blitz=CH.m==='blitz';
const facts=[`<span class="pill cl-${r[0]}">${c} class</span>`,r[1]?`<span class="pill">${MK[r[1]]} <span class="th">${r[1]}</span></span>`:'<span class="pill">No tone mark</span>'];
if(!r[1]){facts.push(`<span class="pill">${r[2]?'Live syllable':'Dead syllable'}</span>`);if(!r[2]&&r[0]==='low')facts.push(`<span class="pill">${r[3]?'Long vowel':'Short vowel'}</span>`)}
st.innerHTML=`<label class="lb">${blitz?`Time <b id="c-time">${CH.left}</b>s`:'What tone is this?'}</label>${blitz?`<div class="pg"><i id="c-bar" style="width:${Math.max(0,(CH.end-Date.now())/600)}%"></i></div>`:''}<div class="row" style="margin-bottom:6px">${facts.join('')}</div><div class="opts${fb&&!fb.ok?' shake':''}">${TK.map((k,i)=>`<button class="opt t-${k}${fb&&k===t?' ok':fb&&k===fb.v?' ng':''}" data-a="cans" data-v="${k}" ${CH.ans?'disabled':''}><kbd>${i+1}</kbd>${T[k][0]} ${T[k][1]}</button>`).join('')}</div>${!blitz&&!CH.ans?`<div class="row"><button class="btn sm" data-a="chint">${CH.hint?'Hint shown':'Hint (-5 XP)'}</button></div>`:''}${CH.hint&&!CH.ans?`<div class="wa" style="margin-top:8px">${esc(hintText(r))}</div>`:''}`;
const stat=`<div class="row" style="margin-bottom:10px"><span class="pill">Combo ×${CH.combo}${CH.combo>=3?' 🔥':''}</span><span class="pill">${CH.sc}/${CH.tot}</span>${blitz?'':`<span class="pill">Best combo ${gstate().best.combo}</span>`}</div>`;
if(blitz||!fb){rs.innerHTML=stat+`<div class="empty">${blitz?'Go fast. Keys 1 to 5 work.':'Pick a tone. Keys 1 to 5 work.'}</div>`;return}
const ex=exOf(r);
rs.innerHTML=stat+`<div class="pop t-${t}"><div class="res" style="margin:0">${fb.ok?'Correct +'+fb.xp+' XP':'Not quite, +1 XP'}: ${T[t][0]} ${T[t][1]} · <span class="th">${T[t][2]}</span></div><div style="color:var(--mu);margin:6px 0 12px">${esc(ruleText(r[0],r[1],!!r[2],r[3],t))}</div>${contour([t])}${ex?`<div class="row" style="margin-top:12px"><span class="th" style="font-size:2.4rem;font-weight:800">${ex[0]}</span><span style="color:var(--mu)">${ex[1]}</span><button class="btn ic" data-a="spkw" data-v="${ex[0]}" aria-label="Play">&#9835;</button></div>`:''}<div class="row" style="margin-top:12px"><button class="btn p" data-a="cnext">Next (Enter)</button></div></div>`}
