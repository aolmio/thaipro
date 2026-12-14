const providers=()=>[Drive,Cloudflare].filter(p=>p.ready());
const rawSet=store.set.bind(store);
const DEL_KEYS={'ttm.srs':'srs','ttm.hist':'hist','ttm.src':'src'};
const idsOf=(k,v)=>k==='ttm.srs'?Object.keys(v||{}):(v||[]).map(x=>x.id);
let syncT=0,syncing=null,lastSync=store.get('ttm.lastSync',0),syncMsg='';
store.set=(k,v)=>{
if(!SYNC_KEYS.includes(k))return rawSet(k,v);
const old=store.get(k,null);
if(JSON.stringify(old)===JSON.stringify(v))return;
const now=Date.now();
if(DEL_KEYS[k]){
const del=store.get('ttm.del',{}),g=DEL_KEYS[k],keep=new Set(idsOf(k,v)),m=del[g]||(del[g]={});
idsOf(k,old).forEach(id=>{if(!keep.has(id))m[id]=now});
rawSet('ttm.del',del)}
if(k==='ttm.srs')for(const[w,c]of Object.entries(v)){const p=old&&old[w];if(!p||JSON.stringify(p)!==JSON.stringify(c))c.u=now}
if(k==='ttm.log'&&!Object.keys(v).length)rawSet('ttm.logEpoch',now);
if(PREF_KEYS.includes(k)&&old!==null)rawSet('ttm.prefAt',now);
rawSet(k,v);
scheduleSync()};
function scheduleSync(){
clearTimeout(syncT);
if(!cloudCfg.get().auto||!providers().length)return;
syncT=setTimeout(()=>syncNow(true,false),30000)}
function snapshot(){
const data={};
SYNC_KEYS.forEach(k=>{const v=store.get(k,null);if(v!==null)data[k]=v});
const d=store.get('ttm.del',{});
return{v:1,data,del:{srs:d.srs||{},hist:d.hist||{},src:d.src||{}},logEpoch:store.get('ttm.logEpoch',0),prefAt:store.get('ttm.prefAt',0)}}
function applySnap(s){
for(const[k,v]of Object.entries(s.data))rawSet(k,v);
rawSet('ttm.del',s.del);rawSet('ttm.logEpoch',s.logEpoch);rawSet('ttm.prefAt',s.prefAt)}
const b64=blob=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(blob)});
async function packData(id){
const raw=await idb.get('meta','raw:'+id);
if(raw)return raw;
const out=[];DM.forEach((v,w)=>{if(v.s===id)out.push({w,m:v.m,a:v.a||[],r:v.r||'',x:v.x||''})});
return out}
async function cloudPack(id){
for(const p of providers()){try{const d=await p.read('pack-'+id);if(d&&Array.isArray(d.ents)&&d.ents.length)return{ents:d.ents.filter(e=>e&&THW.test(e.w)),total:d.total,url:p.name+' backup'}}catch{}}
return null}
async function saveFont(d){
for(const[u,data]of Object.entries(d.files)){if(!/^data:/.test(data)||!(await idb.put('fonts',u,{b:await(await fetch(data)).blob()})))return false}
await idb.put('meta','fcss:'+d.id,{css:d.css,urls:d.urls,size:d.size,ts:d.ts});
return true}
async function cloudFont(id){
for(const p of providers()){try{const d=await p.read('font-'+id);if(d&&await saveFont(d))return true}catch{}}
return false}
async function syncCache(p){
const remote=await p.read('cache')||{};
const out={};let dirty=false;
for(const s of['tr','gl']){
const local=new Map(await idb.all(s)),far=remote[s]||{},add=[];
for(const[k,v]of Object.entries(far)){const l=local.get(k);if(!l||(v.ts||0)>(l.ts||0)){local.set(k,v);add.push([k,v])}}
if(add.length)await idb.putMany(s,add);
if([...local].some(([k,v])=>!far[k]||(v.ts||0)>(far[k].ts||0)))dirty=true;
out[s]=Object.fromEntries(local)}
if(dirty)await p.write('cache',out)}
async function syncSources(p){
const index=await p.read('index')||{};
index.packs=index.packs||{};index.fonts=index.fonts||{};
let dirty=false;
for(const src of sources()){
const m=await idb.get('meta','pack:'+src.id),at=index.packs[src.id]||0;
if(m&&m.ts>at){const ents=await packData(src.id);if(ents.length){await p.write('pack-'+src.id,{id:src.id,name:src.name,total:m.total,ents});index.packs[src.id]=m.ts;dirty=true}}
else if(!m&&at){const d=await p.read('pack-'+src.id);if(d&&d.ents)await packSave(src,d.ents.filter(e=>e&&THW.test(e.w)),p.name+' backup',d.total)}}
for(const id of Object.keys(FM)){
const m=await idb.get('meta','fcss:'+id),at=index.fonts[id]||0;
if(m&&!at){const files={};for(const u of m.urls){const r=await idb.get('fonts',u);if(r&&r.b)files[u]=await b64(r.b)}
if(Object.keys(files).length===m.urls.length){await p.write('font-'+id,{id,css:m.css,urls:m.urls,size:m.size,ts:m.ts,files});index.fonts[id]=m.ts;dirty=true}}
else if(!m&&at){const d=await p.read('font-'+id);if(d&&await saveFont(d))fonts.has.add(id)}}
if(dirty)await p.write('index',index)}
function applyPrefs(){
ROMS=store.get('ttm.rom','simple');CB=store.get('ttm.cb',false);RATE=Number(store.get('ttm.rate',.85))||.85;
P.best=store.get('ttm.best',0);F.best=store.get('ttm.fbest',0);V.src=store.get('ttm.vsrc','all');V.dk=null;
$('#rsys').value=ROMS;$('#spd').value=String(RATE);$('#cbt').setAttribute('aria-pressed',String(CB));
const f=store.get('ttm.font','sarabun');fillFonts();$('#font').value=f;applyFont(f);
const l=store.get('ttm.light',null);if(l!==null)theme(l)}
function syncNow(quiet,full=true){
if(syncing)return syncing;
const list=providers();
if(!list.length){if(!quiet)toast('Connect Google Drive or Cloudflare first');return Promise.resolve()}
if(!online()){if(!quiet)toast('Connect to the internet to sync');return Promise.resolve()}
clearTimeout(syncT);
syncMsg='Syncing…';paintSync();
return syncing=(async()=>{
const done=[],failed=[],ok=[];
let remote=[];
for(const p of list){try{remote.push(await p.read('progress'));ok.push(p)}catch(e){failed.push(`${p.name}: ${e.message}`)}}
const merged=remote.reduce((a,b)=>mergeSnap(a,b),snapshot());
applySnap(merged);applyPrefs();badge();chips();
const text=JSON.stringify(merged);
for(const[i,p]of ok.entries()){try{if(JSON.stringify(remote[i])!==text)await p.write('progress',merged);if(full){await syncCache(p);await syncSources(p)}done.push(p.name)}catch(e){failed.push(`${p.name}: ${e.message}`)}}
if(done.length){lastSync=Date.now();rawSet('ttm.lastSync',lastSync)}
syncMsg=failed.length?failed.join(' · '):'Synced with '+done.join(' and ');
if(!quiet||failed.length)toast(syncMsg);
const v=cur();if(v==='history')runHist();if(v==='review')runReview();if(v==='offline')runOff();paintSync()})().catch(e=>{syncMsg=e.message;toast('Sync failed: '+e.message);paintSync()}).finally(()=>{syncing=null})}
