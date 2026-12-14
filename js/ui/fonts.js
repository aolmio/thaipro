const FL=[['sarabun','Sarabun','400;700;800','looped'],['kanit','Kanit','400;600','loopless'],['prompt','Prompt','400;600','loopless'],['mitr','Mitr','400;500','other'],['itim','Itim','','looped'],['notosans','Noto Sans Thai','400;700','loopless'],['notolooped','Noto Sans Thai Looped','400;700','looped'],['plex','IBM Plex Sans Thai','400;700','loopless'],['plexlooped','IBM Plex Sans Thai Looped','400;700','looped'],['anuphan','Anuphan','400;700','loopless'],['bai','Bai Jamjuree','400;700','loopless'],['chakra','Chakra Petch','400;700','loopless'],['k2d','K2D','400;700','loopless'],['krub','Krub','400;700','loopless'],['mali','Mali','400;700','looped'],['pridi','Pridi','400;700','looped'],['trirong','Trirong','400;700','looped'],['maitree','Maitree','400;700','looped'],['taviraj','Taviraj','400;700','looped'],['sriracha','Sriracha','','looped'],['charm','Charm','400;700','looped']];
const FM={};
FL.forEach(f=>{FM[f[0]]={id:f[0],fam:f[1],w:f[2],gen:f[3]}});
FM.figtree={id:'figtree',fam:'Figtree',w:'400;600;800',gen:'ui'};
const genOf=id=>(store.get('ttm.fstyle',{})[id])||FM[id].gen;
const furl=f=>`https://fonts.googleapis.com/css2?family=${f.fam.replace(/ /g,'+')}${f.w?':wght@'+f.w:''}&display=swap`;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fonts={
urls:{},has:new Set(),okm:{},lp:{},
async apply(id){
const m=await idb.get('meta','fcss:'+id);if(!m)return false;
let css=m.css;const made=[];
for(const u of m.urls){const r=await idb.get('fonts',u);if(!r||!r.b){made.forEach(x=>URL.revokeObjectURL(x));return false}const o=URL.createObjectURL(r.b);made.push(o);css=css.split(u).join(o)}
const old=$('#ff-'+id);if(old)old.remove();
(this.urls[id]||[]).forEach(x=>URL.revokeObjectURL(x));this.urls[id]=made;
const st=document.createElement('style');st.id='ff-'+id;st.textContent=css;document.head.appendChild(st);this.has.add(id);return true},
link(id){const f=FM[id];if(!f)return Promise.resolve();if(this.lp[id])return this.lp[id];return this.lp[id]=new Promise(res=>{const l=document.createElement('link');l.id='fl-'+id;l.rel='stylesheet';l.href=furl(f);let done=false;const end=ok=>{if(done)return;done=true;if(ok)res();else fontFallback(id).then(()=>res(),()=>res())};l.onload=()=>end(true);l.onerror=()=>end(false);document.head.appendChild(l);setTimeout(()=>end(!!l.sheet),6000)})},
async need(ids){for(const id of ids){if(!FM[id]||$('#ff-'+id))continue;if($('#fl-'+id)){await this.link(id);continue}if(!(await this.apply(id)))await this.link(id)}},
async download(id){
const f=FM[id],css=await(await fetch(furl(f))).text();
const blocks=[...css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*(@font-face\s*\{[^}]*\})/g)].filter(m=>m[1]==='thai'||m[1]==='latin').map(m=>m[2]);
if(!blocks.length)throw new Error('css');
const urls=[...new Set(blocks.flatMap(b=>[...b.matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1])))];
let size=0;
await pool(urls,3,async u=>{const r=await fetch(u);if(!r.ok)throw Object.assign(new Error('font'),{fatal:1});const b=await r.blob();if(!(await idb.put('fonts',u,{b})))throw Object.assign(new Error('store'),{fatal:1});size+=b.size});
await idb.put('meta','fcss:'+id,{css:blocks.join('\n'),urls,size,ts:Date.now()});
this.has.add(id);return size},
async all(loud){
let n=0,bytes=0;
for(const id of Object.keys(FM)){
if(await idb.get('meta','fcss:'+id)){this.has.add(id);continue}
try{bytes+=await this.download(id);n++;if(loud)toast(`Saved font ${n}: ${FM[id].fam}`)}catch{}}
return{n,bytes}},
async ready(id){
if(this.okm[id])return true;
try{const r=await tmo(document.fonts.load(`700 24px "${FM[id].fam}"`,'ก'),4000,[]);if(r.length){this.okm[id]=true;return true}}catch{}
return false}};
function applyFont(id){const f=id!=='figtree'&&FM[id]?FM[id]:FM.sarabun;document.documentElement.style.setProperty('--thai',`'${f.fam}',sans-serif`);fonts.need([f.id])}
function fillFonts(){
const cur=store.get('ttm.font','sarabun'),g=(t,l)=>{const o=FL.filter(f=>genOf(f[0])===t).map(f=>`<option value="${f[0]}">${esc(f[1])}</option>`).join('');return o?`<optgroup label="${l}">${o}</optgroup>`:''};
$('#font').innerHTML=g('looped','Traditional (looped)')+g('loopless','Modern (loopless)')+g('other','Display');
$('#font').value=cur}
async function fontPool(gen,n){
const all=shuffle(FL.map(f=>f[0]).filter(i=>genOf(i)===gen&&true)),out=[];
const probe=async ids=>{const r=await Promise.all(ids.map(async id=>{await fonts.need([id]);return await fonts.ready(id)?id:null}));r.forEach(x=>{if(x&&out.length<n)out.push(x)})};
await probe(all.slice(0,n+2));
if(out.length<n)await probe(all.slice(n+2));
return out}
