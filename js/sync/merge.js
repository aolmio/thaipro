const PREF_KEYS=['ttm.rom','ttm.cb','ttm.rate','ttm.font','ttm.fstyle','ttm.light','ttm.vsrc'];
const SYNC_KEYS=['ttm.srs','ttm.hist','ttm.log','ttm.g','ttm.vw','ttm.src','ttm.best','ttm.fbest',...PREF_KEYS];
const maxObj=(a={},b={})=>{const o={...a};for(const[k,v]of Object.entries(b))o[k]=Math.max(Number(o[k])||0,Number(v)||0);return o};
const mergeDeep=(a={},b={},keys)=>{const o={...a};for(const[k,v]of Object.entries(b))o[k]=o[k]?maxKeys(o[k],v,keys):v;return o};
const maxKeys=(a,b,keys)=>{const o={...a};keys.forEach(k=>{o[k]=Math.max(a[k]||0,b[k]||0)});return o};
function mergeSrs(a={},b={},del={}){
const o={...a};
for(const[w,c]of Object.entries(b)){const x=o[w];if(!x){o[w]=c;continue}
const d=(c.u||0)-(x.u||0);
if(d>0||(d===0&&(c.ok||0)+(c.ng||0)>(x.ok||0)+(x.ng||0)))o[w]=c}
for(const w of Object.keys(o))if((del[w]||0)>(o[w].u||0))delete o[w];
return o}
function mergeHist(a=[],b=[],del={}){
const m=new Map();
[...a,...b].forEach(x=>{if(!x||!x.id||!x.th)return;const o=m.get(x.id);if(!o||(x.ts||0)>(o.ts||0))m.set(x.id,x)});
return[...m.values()].filter(x=>(del[x.id]||0)<(x.ts||0)).sort((x,y)=>y.ts-x.ts).slice(0,500)}
function mergeGame(a,b){
if(!a)return b;if(!b)return a;
return{...b,...a,xp:Math.max(a.xp||0,b.xp||0),cor:Math.max(a.cor||0,b.cor||0),fc:Math.max(a.fc||0,b.fc||0),days:maxObj(a.days,b.days),mast:maxObj(a.mast,b.mast),disc:{...b.disc,...a.disc},bd:{...b.bd,...a.bd},best:maxObj(a.best,b.best)}}
function mergeSnap(a,b){
if(!b||!b.data)return a;
const del={srs:maxObj(a.del.srs,b.del&&b.del.srs),hist:maxObj(a.del.hist,b.del&&b.del.hist),src:maxObj(a.del.src,b.del&&b.del.src)};
const A1=a.data,B=b.data,data={};
data['ttm.srs']=mergeSrs(A1['ttm.srs'],B['ttm.srs'],del.srs);
data['ttm.hist']=mergeHist(A1['ttm.hist'],B['ttm.hist'],del.hist);
const ea=a.logEpoch||0,eb=b.logEpoch||0;
data['ttm.log']=ea>eb?A1['ttm.log']||{}:eb>ea?B['ttm.log']||{}:mergeDeep(A1['ttm.log'],B['ttm.log'],['n','a','c','g']);
const g=mergeGame(A1['ttm.g'],B['ttm.g']);if(g)data['ttm.g']=g;
data['ttm.vw']=mergeDeep(A1['ttm.vw'],B['ttm.vw'],['ok','ng']);
const src=new Map([...(B['ttm.src']||[]),...(A1['ttm.src']||[])].map(x=>[x.id,x]));
data['ttm.src']=[...src.values()].filter(x=>!del.src[x.id]);
['ttm.best','ttm.fbest'].forEach(k=>{data[k]=Math.max(A1[k]||0,B[k]||0)});
const newer=(b.prefAt||0)>(a.prefAt||0);
PREF_KEYS.forEach(k=>{const v=newer?(B[k]??A1[k]):(A1[k]??B[k]);if(v!=null)data[k]=v});
return{v:1,data,del,logEpoch:Math.max(ea,eb),prefAt:Math.max(a.prefAt||0,b.prefAt||0)}}
