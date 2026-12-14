function updEn(){const e=$('#a-en');if(e&&R&&R.words)e.innerHTML=enHtml(R)}
async function build(input,res,my){
const toks=parse(res.th),fl=toks.flatMap(t=>t.sy||[]);
if(my!==aSeq)return false;
if(!fl.length){R={err:2};view();return false}
const r=R={input,th:res.th,src:res.src,via:res.via,en:res.src==='en'?input:(res.en||''),toks,flat:fl,words:wordsOf(toks),committed:false};
flat=fl;sel=0;view();
if(!r.en&&r.src!=='en')backEn(r.th).then(en=>{if(r!==R||!en)return;r.en=en;updEn();if(r.committed)hist.save(r)});
pool(r.words,4,async x=>{const g=await glossOf(x.w);if(r!==R)return;x.g=g||false;renderWords()}).then(()=>{if(r===R)updEn()});
return true}
async function analyze(now){
const raw=$('#a-in').value.trim(),my=++aSeq;
clearTimeout(recT);
if(!raw){R=null;flat=[];view();return}
const text=raw.slice(0,1000);
let ok;
if(isTh(text))ok=await build(text,{th:text,src:'th',via:'thai'},my);
else{
$('#a-out').innerHTML='<div class="empty card">Translating…</div>';
const res=await toThai(text);
if(my!==aSeq)return;
if(!res){R={err:1};view();return}
ok=await build(text,res,my)}
if(!ok||my!==aSeq)return;
if(now)commit();else recT=setTimeout(commit,2500)}
function commit(){
if(!R||R.err||R.committed)return;
R.committed=true;hist.save(R,true);log.bump('n');chips()}
async function openEntry(e){
$('#a-in').value=e.input;sel=0;const my=++aSeq;clearTimeout(recT);go('analyze');
if(await build(e.input,{th:e.th,src:e.src,via:'history',en:e.en},my)&&my===aSeq)commit()}
function chips(){
const b=(x,t)=>`<button class="btn th" data-a="analyzew" data-v="${esc(x)}">${esc(t||x)}</button>`;
$('#a-ex').innerHTML=`<span class="wa" style="min-width:90px">Thai</span>`+EX.map(x=>b(x)).join('');
$('#a-ex2').innerHTML=`<span class="wa" style="min-width:90px">Other languages</span>`+EXS.map(x=>b(x[0])).join('');
const h=hist.get().slice(0,6);
$('#a-rc').innerHTML=h.length?`<span class="wa" style="min-width:90px">Recent</span>`+h.map(x=>`<button class="btn" data-a="hopen" data-v="${esc(x.id)}">${esc(x.input.length>24?x.input.slice(0,24)+'…':x.input)}</button>`).join(''):''}

function sents(){
if(SENT)return SENT;
const out=[],seen=new Set(),add=(t,m,src)=>{t=String(t||'').trim();if(t.length<3||seen.has(t))return;seen.add(t);out.push({t,m:m||'',src})};
DM.forEach((v,w)=>{if(v.x)add(v.x,w+' · '+v.m,'Example')});
EXS.forEach(x=>add(x[1],x[0],'Phrasebook'));EX.forEach(x=>add(x,'','Starter'));
SENT=out;return out}
function suggest(q){
q=q.trim();
if(!q||q.length>60)return null;
const th=isTh(q),ql=q.toLowerCase(),words=[],ws=new Set(),all=[...Object.entries(LEX),...DM.entries()];
const addw=(w,m)=>{if(w!==q&&!ws.has(w)&&words.length<10){ws.add(w);words.push({w,m})}};
if(th){all.forEach(([w,v])=>{if(w.startsWith(q))addw(w,v.m)});all.forEach(([w,v])=>{if(w.includes(q))addw(w,v.m)})}
else{
const parts=v=>[v.m,...(v.a||[])].map(x=>String(x).toLowerCase().replace(/^to /,'').trim());
all.forEach(([w,v])=>{if(parts(v).some(p=>p.startsWith(ql)))addw(w,v.m)});
all.forEach(([w,v])=>{if(parts(v).some(p=>p.includes(ql)))addw(w,v.m)})}
const pool=hist.get().map(h=>({t:h.th,m:h.input!==h.th?h.input:'',src:'History'})).concat(sents()),sl=[];
pool.forEach(x=>{
if(th){if(x.t!==q&&x.t.includes(q))sl.push({...x,p:x.t.startsWith(q)?0:1})}
else if(((x.m||'')+' '+x.src).toLowerCase().includes(ql))sl.push({...x,p:1})});
sl.sort((a,b)=>a.p-b.p||a.t.length-b.t.length);
return{words,sents:sl.slice(0,6)}}
function sugRender(){
const el=$('#a-sug');
if(!el)return;
const r=suggest($('#a-in').value);
if(!r||(!r.words.length&&!r.sents.length)){el.innerHTML='';return}
el.innerHTML=`<div class="card" style="padding:10px 12px;margin:8px 0">${r.words.length?`<div class="wa" style="margin-bottom:6px">Complete with a word</div><div class="row">${r.words.map(x=>`<button class="btn sm" data-a="sugw" data-v="${esc(x.w)}"><span class="th">${esc(x.w)}</span> <span class="wa">${esc(String(x.m).slice(0,24))}</span></button>`).join('')}</div>`:''}${r.sents.length?`<div class="wa" style="margin:10px 0 6px">Sentences</div>${r.sents.map(x=>`<button class="btn sm" style="display:block;width:100%;text-align:left;margin-bottom:6px" data-a="sugs" data-v="${esc(x.t)}"><span class="th" style="font-size:1.1rem">${esc(x.t)}</span> <span class="wa">${esc(x.m||x.src)}</span></button>`).join('')}`:''}</div>`}
let sgT;
async function warm(){
const ws=new Set();hist.get().forEach(e=>parse(e.th).forEach(t=>t.sy&&ws.add(t.o||t.w)));
const L=[...ws];let n=0;
await pool(L,4,async w=>{await glossOf(w);n++;if(n%5===0)toast(`Saving meanings ${n}/${L.length}`)});
return L.length}
