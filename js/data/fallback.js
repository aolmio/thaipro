const BUNDLED=['thcore','arn','wpn'];
const LOADED={};
const loadScript=src=>LOADED[src]||(LOADED[src]=new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=()=>res();s.onerror=()=>{delete LOADED[src];s.remove();rej(new Error('could not load '+src))};document.head.appendChild(s)}));
async function bundledPack(id){
if(!BUNDLED.includes(id))return null;
try{await loadScript(`data/${id}.js`)}catch{return null}
const d=window.TTM_BACKUP&&window.TTM_BACKUP[id];
return d?{ents:d.ents,total:d.total,url:'bundled backup'}:null}
async function fallbackPack(src){
return await cloudPack(src.id)||await bundledPack(src.id)}
const fontCss=id=>new Promise(res=>{if($('#fb-'+id))return res(true);const l=document.createElement('link');l.id='fb-'+id;l.rel='stylesheet';l.href=`data/fonts/${id}.css`;l.onload=()=>res(true);l.onerror=()=>{l.remove();res(false)};document.head.appendChild(l)});
async function fontFallback(id){
if(id==='figtree')return;
if(await fontCss(id))return;
if(await cloudFont(id))await fonts.apply(id)}
