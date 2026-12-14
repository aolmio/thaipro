const APP_FILES=()=>[location.href.split('#')[0].split('?')[0],...$$('script[src],link[rel=stylesheet]').map(e=>e.src||e.href).filter(u=>u.startsWith(location.origin)&&!/\/data\/(fonts\/|thcore|arn|wpn)/.test(u))];
async function appFetch(){return Promise.all(APP_FILES().map(async u=>{const r=await fetch(u,{cache:'reload'});if(!r.ok)throw new Error('HTTP '+r.status);return{u,type:r.headers.get('Content-Type')||'text/plain',txt:await r.text()}}))}
const hashOf=t=>{let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)+t.length};
const mb=n=>(n/1048576).toFixed(1)+' MB';
async function runOff(){
const el=$('#o-body');
el.innerHTML='<div class="empty">Checking…</div>';
const est=navigator.storage&&navigator.storage.estimate?await navigator.storage.estimate().catch(()=>null):null;
const per=navigator.storage&&navigator.storage.persisted?await navigator.storage.persisted().catch(()=>false):false;
const[ntr,ngl,nd]=await Promise.all([idb.count('tr'),idb.count('gl'),idb.count('dict')]);
const fcs=(await Promise.all(Object.keys(FM).map(i=>idb.get('meta','fcss:'+i)))).filter(Boolean),fsz=fcs.reduce((a,c)=>a+(c.size||0),0);
const pks=await Promise.all(sources().map(async x=>({s:x,m:await idb.get('meta','pack:'+x.id)})));
const pairs=await Promise.all([['en','th'],['th','en']].map(async([s,t])=>({s,t,a:await odAvail(s,t)})));
const ST={available:'Ready, works offline',downloading:'Downloading…',unsupported:'Not supported in this browser (recent desktop Chrome)',unavailable:'Not available for this language pair'};
const sw=await swState();
const row=(t,d,b)=>`<div class="orow"><div><b>${t}</b><span class="wa">${d}</span></div><div class="row">${b||''}</div></div>`;
el.innerHTML=row('Connection',online()?'Online':'Offline')+
row('App page',sw.t,(sw.b||'')+'<button class="btn sm p" data-a="upd">Check for update</button>')+
row('Fonts',`${fcs.length} of ${Object.keys(FM).length} font families saved (${mb(fsz)})`,'<button class="btn sm p" data-a="fdl">Download all</button>'+(fcs.length?'<button class="btn sm" data-a="fclr">Remove</button>':''))+
pairs.map(p=>row(`On-device translator ${p.s} → ${p.t}`,p.a==='downloadable'?'Not downloaded yet':ST[p.a]||p.a,p.a==='downloadable'?`<button class="btn sm p" data-a="odl" data-v="${p.s}|${p.t}">Download</button>`:'')).join('')+
row('Saved translations',`${ntr} saved, reused without a connection`,'<button class="btn sm" data-a="cltr">Clear</button>')+
pks.map(({s:x,m})=>row(esc(x.name),m?`${m.n} words saved ${new Date(m.ts).toLocaleDateString()}${/backup/.test(m.url||'')?' (from '+esc(m.url)+')':x.urls&&x.urls.length?'':' (from a file)'}`:'Not downloaded yet',(x.urls&&x.urls.length?`<button class="btn sm p" data-a="pdl" data-v="${esc(x.id)}">${m?'Update':'Download'}</button>`:'')+(m?`<button class="btn sm" data-a="pclr" data-v="${esc(x.id)}">Remove words</button>`:'')+(x.user?`<button class="btn sm" data-a="pdrop" data-v="${esc(x.id)}">Remove source</button>`:''))).join('')+
row('Add a word source','JSON, CSV or TSV list from GitHub or open data with Thai word, English meaning and romanization columns.','<button class="btn sm" data-a="padd">Add web address</button><button class="btn sm" data-a="pfile">Import file</button>')+
row('Saved word meanings',`${ngl} looked-up words saved, ${nd} dictionary words in packs, ${Object.keys(LEX).length} in the app code`,'<button class="btn sm" data-a="warmh">Save meanings for my history</button><button class="btn sm" data-a="clgl">Clear</button>')+
row('Built-in phrasebook',`${EXS.length} phrases in several languages`)+
row('Storage',est&&est.quota?`${mb(est.usage||0)} used of ${mb(est.quota)}. ${per?'Protected from automatic cleanup.':'May be cleaned up by the browser when space is low.'}`:'Not reported by this browser',per?'':'<button class="btn sm" data-a="perst">Protect from cleanup</button>')}
async function swState(){
const ins=deferred?'<button class="btn sm p" data-a="inst">Install app</button>':'';
if(!('serviceWorker' in navigator))return{t:'Service workers are not supported in this browser',b:ins};
if(!/^https?:$/.test(location.protocol))return{t:'Opened as a local file. Keep the file on your device and it opens offline. Host it over https with sw.js beside it to install it as an app.',b:''};
let r=null;try{r=await navigator.serviceWorker.getRegistration()}catch{}
return r&&r.active?{t:'Page cached for offline loading',b:ins}:{t:'sw.js was not found beside this page. Put sw.js in the same folder to enable offline loading from the web.',b:ins}}
