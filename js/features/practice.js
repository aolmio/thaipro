const WORDS=WS.split(';').map(r=>{const[w,m]=r.split(',');const s=parse(w)[0].sy[0];return{w,m,t:s.tone,s,why:ruleText(s.cl,s.mk,s.live,s.len,s.tone)}});

let RP=null;
function rpool(){
if(RP)return RP;
RP=[];
DM.forEach((v,w)=>{if(RP.length>=3000)return;let t;try{t=parse(w)}catch{return}if(t.length!==1||!t[0].sy||t[0].sy.length!==1||t[0].o)return;const sy=t[0].sy[0];if(sy.irr)return;RP.push({w,m:v.m+(v.r?' · '+v.r:''),t:sy.tone,s:sy,why:ruleText(sy.cl,sy.mk,sy.live,sy.len,sy.tone),net:1})});
return RP}
const allWords=()=>WORDS.concat(rpool());
const FW=['ขอบคุณ','ภาษาไทย','ตัวอักษร','ข้าวผัด','สวัสดี','บ้านเรา','ฟุตบอล','พัฒนา','ชีวิตดี','ซอฟต์แวร์','ปลาทู','ผู้หญิง','อร่อยมาก','ขนมปัง','พี่น้อง','ตลาดเช้า'];
const fam=id=>`'${FM[id].fam}',sans-serif`;
const MPS="คา,to be stuck;ข่า,galangal;ค่า,value;ค้า,to trade;ขา,leg|เสือ,tiger;เสื่อ,mat;เสื้อ,shirt|ไหม,silk;ใหม่,new;ไม่,not;ไม้,wood|ใกล้,near;ไกล,far|ขาว,white;ข่าว,news;ข้าว,rice|หมา,dog;ม้า,horse;มา,come";
const MP=MPS.split('|').map(g=>g.split(';').map(x=>{const[w,m]=x.split(','),s=parse(w)[0].sy[0];return{w,m,t:s.tone,s}}));
const P={mode:'tone',cur:null,ans:true,sc:0,tot:0,st:0,best:store.get('ttm.best',0)};
const PM=[['tone','Read the tone'],['listen','Listen'],['pairs','Minimal pairs'],['class','Letter class'],['net','Internet words']];
const pick=a=>a[Math.floor(Math.random()*a.length)];
function pStats(){$('#p-stats').innerHTML=`<span>Score <b>${P.sc}/${P.tot}</b></span><span>Streak <b>${P.st}</b></span><span>Best <b>${P.best}</b></span>`}
function pNext(){
P.ans=false;$('#p-fb').textContent='';$('#p-next').hidden=true;$('#p-q').style.fontFamily='';
if(P.mode==='pairs'){let g,w;do{g=pick(MP);w=pick(g)}while(P.cur&&P.cur.w===w.w);
P.cur={w:w.w,m:w.m,t:w.t,s:w.s,why:ruleText(w.s.cl,w.s.mk,w.s.live,w.s.len,w.s.tone),set:g};
$('#p-q').textContent='?';$('#p-q').className='big th';
$('#p-opts').innerHTML=g.map((x,i)=>`<button class="opt" data-a="pans" data-v="${esc(x.w)}"><kbd>${i+1}</kbd><span class="th" style="font-size:1.6rem">${esc(x.w)}</span></button>`).join('');
spk(w.w)}
else if(P.mode==='class'){let c;do c=pick(CONS);while(P.cur&&c.c===P.cur.c);P.cur=c;$('#p-q').textContent=c.c;$('#p-q').className='big th';
$('#p-opts').innerHTML=['mid','high','low'].map((k,i)=>`<button class="opt cl-${k}" data-a="pans" data-v="${k}"><kbd>${i+1}</kbd>${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}
else{const base=P.mode==='net'?(rpool().length>=8?rpool():WORDS):allWords();if(P.mode==='net'&&base===WORDS&&!P.warned){P.warned=1;toast('Download the dictionary pack in the Offline tab for Internet words')}let w;do w=pick(base);while(P.cur&&w.w===P.cur.w);P.cur=w;
$('#p-q').textContent=P.mode==='listen'?'?':w.w;$('#p-q').className='big th';
$('#p-opts').innerHTML=TK.map((k,i)=>`<button class="opt t-${k}" data-a="pans" data-v="${k}"><kbd>${i+1}</kbd>${T[k][0]} ${T[k][1]}</button>`).join('');
if(P.mode==='listen')spk(w.w)}
pStats()}
function pAns(v){
if(P.ans||!P.cur)return;P.ans=true;P.tot++;
const c=P.cur,right=P.mode==='class'?c.cl:P.mode==='pairs'?c.w:c.t,ok=v===right;
$$('#p-opts .opt').forEach(b=>{b.disabled=true;if(b.dataset.v===right)b.classList.add('ok');else if(b.dataset.v===v)b.classList.add('ng')});
log.bump('a');award(ok?6:1,{ok});
if(ok){log.bump('c');P.sc++;P.st++;if(P.st>P.best){P.best=P.st;store.set('ttm.best',P.best)}}else P.st=0;
if(P.mode==='class'){$('#p-fb').innerHTML=`${ok?'Correct':'Not quite'}: <b class="th">${c.c}</b> ${c.n} is ${c.cl} class (${c.m.toLowerCase()}).`}
else{$('#p-q').textContent=c.w;$('#p-fb').innerHTML=`${ok?'Correct':'Not quite'}: <b class="th">${c.w}</b> ${esc(fr(c.s))} (${esc(c.m)}). ${esc(c.why)}.${c.set?`<br>Compare: ${c.set.map(x=>`<span class="th">${esc(x.w)}</span> ${T[x.t][0]}`).join(' · ')}`:''}`;srs.add(c.w,T[c.t][0],c.m,ok)}
pStats();
if(ok)setTimeout(()=>{if(P.ans&&$('#v-practice').classList.contains('on'))pNext()},1000);else $('#p-next').hidden=false}
