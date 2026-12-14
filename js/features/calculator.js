function cExplore(){
const o=(k,v,l)=>`<button class="btn ${CS[k]===v?'sel':''}" data-a="cset" data-k="${k}" data-v="${v}" ${k==='mk'&&v&&'๊๋'.includes(v)&&CS.cl&&CS.cl!=='mid'?'disabled':''}>${l}</button>`;
let h=`<label class="lb">1 · Consonant class</label><div class="row">${[['mid','Mid กลาง'],['high','High สูง'],['low','Low ต่ำ']].map(x=>o('cl',x[0],x[1])).join('')}</div>
<label class="lb" style="margin-top:16px">2 · Tone mark</label><div class="row">${[['none','None'],['่','Ek ่'],['้','Tho ้'],['๊','Tri ๊'],['๋','Chattawa ๋']].map(x=>o('mk',x[0]==='none'?'none':x[0],x[1])).join('')}</div>`;
if(CS.mk==='none')h+=`<label class="lb" style="margin-top:16px">3 · Syllable type</label><div class="row">${o('ty','1','Live คำเป็น')}${o('ty','0','Dead คำตาย')}</div>`;
if(CS.mk==='none'&&CS.ty==='0'&&CS.cl==='low')h+=`<label class="lb" style="margin-top:16px">4 · Vowel length</label><div class="row">${o('ln','0','Short สั้น')}${o('ln','1','Long ยาว')}</div>`;
$('#c-steps').innerHTML=h;
const mk=CS.mk==='none'?'':CS.mk,ready=CS.cl&&CS.mk&&(CS.mk!=='none'||(CS.ty&&(CS.ty==='1'||CS.cl!=='low'||CS.ln)));
if(!ready){$('#c-res').innerHTML='<div class="empty">Answer the steps to see the tone. Each new rule you meet earns XP.</div>';return}
const live=CS.ty==='1',len=+CS.ln,t=toneOf(CS.cl,mk,live,len);
const key=mk?CS.cl+mk:CS.cl+'||'+(live?1:0)+(CS.cl==='low'&&!live?'|'+len:''),ex=CEX[key];
const fresh=!gstate().disc[key];
if(fresh){award(3,{disc:key});$('#c-prof').innerHTML=profHtml();$('#c-map').innerHTML=mapHtml()}
$('#c-res').innerHTML=`<div class="pop t-${t}"><div class="res" style="margin:0">${T[t][0]} ${T[t][1]} · <span class="th">${T[t][2]}</span></div><div style="color:var(--mu);margin:6px 0 12px">${esc(ruleText(CS.cl,mk,live,len,t))}</div>${contour([t])}${ex?`<div class="row" style="margin-top:12px"><span class="th" style="font-size:2.4rem;font-weight:800">${ex[0]}</span><span style="color:var(--mu)">${ex[1]}</span><button class="btn ic" data-a="spkw" data-v="${ex[0]}" aria-label="Play">&#9835;</button><button class="btn sm" data-a="analyzew" data-v="${ex[0]}">Analyze</button></div>`:''}</div>`}
function runCalc(){
$('#c-prof').innerHTML=profHtml();
$('#c-seg').innerHTML=[['explore','Explore'],['chal','Challenge'],['blitz','Blitz 60s'],['match','Match']].map(([k,l])=>`<button role="tab" aria-selected="${k===CH.m}" data-a="cmode" data-v="${k}">${l}</button>`).join('');
$('#c-map').innerHTML=mapHtml();
if(CH.m==='explore')cExplore();else cGame()}
