const BASE_SRC=[
{id:'thcore',name:'thcore (aolmio/thcore)',urls:['https://raw.githubusercontent.com/aolmio/thcore/main/tone.json','https://cdn.jsdelivr.net/gh/aolmio/thcore@main/tone.json','https://aolmio.github.io/thcore/tone.json']},
{id:'arn',name:'LEXiTRON top 5000 words (GitHub amornj/arn-thai)',urls:['https://raw.githubusercontent.com/amornj/arn-thai/main/thai_words.json','https://cdn.jsdelivr.net/gh/amornj/arn-thai@main/thai_words.json']},
{id:'wpn',name:'Thai loanword dictionary, CC-BY 4.0 (GitHub wannaphong)',urls:['https://raw.githubusercontent.com/wannaphong/thai-english-transliteration-dictionary/main/dict.tsv','https://cdn.jsdelivr.net/gh/wannaphong/thai-english-transliteration-dictionary@main/dict.tsv']}];
const sources=()=>BASE_SRC.concat(store.get('ttm.src',[]).map(x=>({...x,user:true})));
const THW=/^[ก-ฺเ-๎]+$/;
const pk=(o,ks)=>{for(const k of ks){const v=o[k];if(v!=null&&String(v).trim()!=='')return String(v)}return''};
function normEntries(data){
let arr=Array.isArray(data)?data:data&&(data.words||data.entries||data.data||data.items);
if(!Array.isArray(arr)&&data&&typeof data==='object')arr=Object.entries(data).map(([k,v])=>typeof v==='object'&&v?{thai:k,...v}:{thai:k,meaning:String(v)});
if(!Array.isArray(arr))return[];
const out=[];
arr.forEach(o=>{
if(Array.isArray(o))o={thai:o[0],meaning:o[1],transliteration:/^(true|false|none)$/i.test(o[2]||'')?'':o[2]};
if(o&&String(o.check).toLowerCase()==='false')return;
if(!o||typeof o!=='object')return;
const w=pk(o,['thai','word','th','Thai','headword','entry','w']).trim().split(/[(),;/]/)[0].trim();
if(!THW.test(w))return;
const parts=pk(o,['meaning','english','en','definition','gloss','translation','m']).replace(/[^\x20-\x7EÀ-ɏ]/g,'').split(/\s*[\/;,]\s*/).map(x=>x.replace(/^\([^)]*\)\s*/,'').trim().slice(0,60)).filter(Boolean);
if(!parts.length)return;
const ex=pk(o,['sample','example','sentence','example_th']).trim();
out.push({w,m:parts[0],a:parts.slice(1,3),r:pk(o,['transliteration','romanization','roman','rom','pronunciation']).split('•')[0].trim(),x:/[\u0E01-\u0E4E]/.test(ex)&&ex.length>=4&&ex.length<=140?ex:''})});
return out}

function parseTable(txt){
const lines=txt.split(/\r?\n/).filter(l=>l.trim()),sep=lines[0]&&lines[0].includes('\t')?'\t':',';
const rows=lines.map(l=>l.split(sep).map(c=>c.replace(/^"|"$/g,'').trim()));
if(rows.length>1&&rows[0].length>1&&!/[฀-๿]/.test(rows[0].join(''))){const h=rows[0].map(x=>x.toLowerCase());return rows.slice(1).map(r=>{const o={};h.forEach((k,i)=>{o[k]=r[i]});return o})}
return rows}
async function packGet(src){
let err;
for(const u of src.urls||[]){
try{
const r=await fetch(u,{signal:AbortSignal.timeout?AbortSignal.timeout(20000):undefined});
if(!r.ok)throw new Error('HTTP '+r.status);
const txt=await r.text();let d;
try{d=JSON.parse(txt)}catch{d=parseTable(txt)}
const e=normEntries(d);
if(!e.length)throw new Error('no Thai entries found');
return{ents:e,url:u,total:Array.isArray(d)?d.length:e.length}}catch(x){err=x}}
const b=await fallbackPack(src);
if(b&&b.ents.length)return b;
throw err||new Error('no source address')}
async function packSave(src,ents,url,total){
const map=new Map();
ents.forEach(e=>{const o=map.get(e.w);if(!o)map.set(e.w,{m:e.m,a:e.a.slice(),r:e.r,x:e.x||'',s:src.id});else if(!o.x&&e.x)o.x=e.x;else if(e.m!==o.m&&o.a.length<3&&!o.a.includes(e.m))o.a.push(e.m)});
const rows=[...map.entries()].map(([k,v])=>{const ex=DM.get(k);if(ex&&ex.s&&ex.s!==src.id){const a=[...new Set([...(ex.a||[]),v.m,...v.a].filter(x=>x&&x!==ex.m))].slice(0,3);return[k,{...ex,a,r:ex.r||v.r,x:ex.x||v.x||''}]}return[k,v]});
if(!(await idb.putMany('dict',rows)))throw new Error('could not store the words');
rows.forEach(([k,v])=>DM.set(k,v));
await idb.put('meta','raw:'+src.id,ents);
await idb.put('meta','pack:'+src.id,{n:rows.length,total,ts:Date.now(),url});
buildRev();RP=null;
return rows.length}
const packInstall=async src=>{const g=await packGet(src);return packSave(src,g.ents,g.url,g.total)};
async function refreshOwn(){const src=BASE_SRC[0],m=await idb.get('meta','pack:'+src.id);if(!online()||!m||Date.now()-m.ts<36e5)return;try{const g=await packGet(src);if(/^https:/.test(g.url))await packSave(src,g.ents,g.url,g.total)}catch{}}
async function loadDict(){const rows=await idb.all('dict');rows.forEach(([k,v])=>DM.set(k,v));buildRev();RP=null}
async function autoPacks(){
for(const src of sources()){if(!(src.urls||[]).length||await idb.get('meta','pack:'+src.id))continue;try{const n=await packInstall(src);toast(`Dictionary pack saved: ${n} words`)}catch{}}}
async function wikt(w){
try{
const d=await jget('https://en.wiktionary.org/api/rest_v1/page/definition/'+encodeURIComponent(w));
const L=d.th||[];let p='';const defs=[];
L.forEach(b=>{if(!p)p=b.partOfSpeech||'';(b.definitions||[]).forEach(x=>{const t=String(x.definition||'').replace(/<[^>]*>/g,'').replace(/&[#\w]+;/g,' ').replace(/\s+/g,' ').trim();if(t&&defs.length<4&&!/^(alternative|obsolete|misspelling|romanization|variant)/i.test(t))defs.push(t.split(/[;:.]/)[0].trim().slice(0,70))})});
const f=defs.filter(Boolean);
return f.length?{m:f[0],a:f.slice(1,3),p:p.toLowerCase()}:null}catch{return null}}
async function glossOf(w){
const d=DM.get(w);
if(d)return{m:d.m,a:d.a||[],p:'',r:d.r};
if(LEX[w])return LEX[w];
const sv=await idb.get('gl',w);
if(sv&&sv.m)return sv;
const keep=g=>{idb.put('gl',w,g);return g};
const wk=await wikt(w);
if(wk)return keep(wk);
try{
const x=await gt(w,'th','en','&dt=bd'),m=((x[0]&&x[0][0]&&x[0][0][0])||'').trim();
if(m&&m.toLowerCase()!==w){const a=[];let p='';
if(x[1]){p=(x[1][0]&&x[1][0][0])||'';x[1].forEach(b=>(b[1]||[]).forEach(y=>{if(y.toLowerCase()!==m.toLowerCase()&&a.length<4&&!a.includes(y))a.push(y)}))}
return keep({m,a,p})}}catch{}
{const r=await mt(w,'th','en');if(r&&r.t.toLowerCase()!==w)return keep({m:r.t,a:[],p:''})}
const t=await odGet('th','en');
if(t){try{const m=(await tmo(t.translate(w),8000,'')).trim();if(m&&m.toLowerCase()!==w)return keep({m,a:[],p:''})}catch{}}
return null}
