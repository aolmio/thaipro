function refresh(){const v=cur();if(v==='analyze')view();else if(v==='review')runReview();else if(v==='ref')runRef();else if(v==='calc')runCalc()}
function net(){const on=online();$('#net').innerHTML=`<i style="background:${on?'var(--ac)':'var(--t-rising)'}"></i>${on?'Online':'Offline'}`;$('#nd').style.background=on?'var(--ac)':'var(--t-rising)'}
const TABS=[['analyze','Analyze'],['calc','Calculator'],['ref','Reference'],['practice','Practice'],['vocab','Vocab'],['fonts','Font Compare'],['review','Review'],['history','History'],['offline','Offline'],['sync','Backup & sync']];
const PRIMARY=['analyze','practice','vocab','review'];
const SHORT={calc:'Calculator',ref:'Reference',fonts:'Fonts',history:'History',offline:'Offline',sync:'Sync'};
const ico=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const ICONS={analyze:'M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14zm5-2 5 5',calc:'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',ref:'M4 5c3-1.5 5-1.5 8 0 3-1.5 5-1.5 8 0v14c-3-1.5-5-1.5-8 0-3-1.5-5-1.5-8 0zM12 5v14',practice:'M5 12l5 5 9-10',vocab:'M7 4h12v13H7zM4 8v12h12',fonts:'M4 19 9 5l5 14M6 14h6M17 11v8M14.5 12.5c1-2 6-2 5 1.5',review:'M19 9a7.5 7.5 0 1 0 .5 5M20 4v5h-5',history:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 4v4l3 2',offline:'M12 4v11m-4-4 4 4 4-4M5 20h14',sync:'M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9a4.5 4.5 0 0 0 1 9z',more:'M5 12h.01M12 12h.01M19 12h.01'};
const navMore=open=>{$('#nav').classList.toggle('open',open);$('#more').setAttribute('aria-expanded',String(open))};
function go(t){
if(!TABS.some(x=>x[0]===t))t='analyze';
$$('.panel').forEach(p=>p.classList.toggle('on',p.id==='v-'+t));
$$('#nav .tab').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));
if(location.hash!=='#'+t)history.replaceState(null,'','#'+t);
if(t==='analyze')view();if(t==='calc')runCalc();if(t==='ref')runRef();
if(t==='practice'&&P.ans)pNext();if(t==='review')runReview();
if(t==='sync')runSync();
$('#where').textContent=TABS.find(x=>x[0]===t)[1];$('#more').classList.toggle('cur',!PRIMARY.includes(t));navMore(false);
if(t==='history')runHist();if(t==='offline')runOff();if(t==='fonts')runFonts();if(t==='vocab')runVocab();if(t!=='calc'){cstop();CH.run=false}
window.scrollTo(0,0)}
const cur=()=>$$('.panel.on')[0].id.slice(2);
const copy=(t,m)=>{navigator.clipboard&&t&&navigator.clipboard.writeText(t).then(()=>toast(m||'Copied'))};
const A={
pick(v){sel=+v;view()},
wpick(v){const w=R&&R.words&&R.words.find(x=>x.w===v);if(w){sel=w.i;view()}},
wspk:v=>spk(v),
wadd(v){const x=R&&R.words&&R.words.find(y=>y.w===v);if(x){srs.add(x.w,tn(x.sy),x.g&&x.g.m||'');toast('Added to review')}},
spkone(){spk(flat[sel]&&flat[sel].txt)},spkall(){spk(R&&R.th)},spkw:v=>spk(v),
spkslow(){if(R&&R.flat)speakList(R.flat.map(s=>s.txt))},
wslow(v){const x=R&&R.words&&R.words.find(y=>y.w===v);if(x)speakList(x.sy.map(s=>s.txt))},
mpall(v){speakList(MP[+v].map(x=>x.w))},
rec(){recStart()},
inst(){if(deferred){deferred.prompt();deferred=null}},
addall(){if(!R||!R.words)return;R.words.forEach(x=>srs.add(x.w,tn(x.sy),x.g&&x.g.m||''));toast('Added to review')},
copyrom(){if(R&&R.toks)copy(R.toks.map(t=>t.x||t.sy.map(fr).join('-')).join(' '))},
cpth(){copy(R&&R.th)},
agoo(){analyze(true)},
sugw(v){$('#a-in').value=v;$('#a-sug').innerHTML='';sel=0;analyze(true)},sugs(v){$('#a-in').value=v;$('#a-sug').innerHTML='';sel=0;analyze(true)},
aclr(){$('#a-sug').innerHTML='';$('#a-in').value='';sel=0;analyze(true);$('#a-in').focus()},
analyzew(v){$('#a-in').value=v;sel=0;go('analyze');analyze(true)},
cset(v,b){const k=b.dataset.k;CS[k]=CS[k]===v?'':v;if(k==='cl'&&v!=='mid'&&'๊๋'.includes(CS.mk))CS.mk='';if(k==='mk'){CS.ty='';CS.ln=''}if(k==='ty')CS.ln='';runCalc()},
rtab(v){rTab=v;runRef()},
pmode(v){P.mode=v;$('#p-seg').querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b.dataset.v===v));pNext()},
pans(v){pAns(v)},pnext(){pNext()},pspk(){if(P.cur)spk(P.cur.w||P.cur.c)},
reveal(){if(rcur){rev=true;runReview()}},grade:v=>grade(+v),
sdel(v){const d=srs.get();delete d[v];srs.set(d);if(rcur===v)rcur=null;rq=rq.filter(x=>x!==v);runReview()},
sexp(){const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([JSON.stringify(srs.get(),null,1)],{type:'application/json'})),download:'thai-review.json'});a.click();URL.revokeObjectURL(a.href)},
simp(){$('#s-file').click()},
sclr(){if(confirm('Delete every review word?')){srs.set({});rq=[];rcur=null;runReview()}},
hopen(v){const e=hist.get().find(x=>x.id===v);if(e)openEntry(e)},
hdel(v){hist.set(hist.get().filter(x=>x.id!==v));runHist();chips()},
hclr(){if(confirm('Delete all history and activity records?')){hist.set([]);log.set({});runHist();chips()}},
hexp(){const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([JSON.stringify({v:1,hist:hist.get(),log:log.get(),srs:srs.get(),best:P.best},null,1)],{type:'application/json'})),download:'thai-tone-master-data.json'});a.click();URL.revokeObjectURL(a.href)},
himp(){$('#h-file').click()},
async fdl(){if(!online())return toast('Connect to the internet to save fonts');toast('Saving fonts…');const r=await fonts.all(true);for(const i of Object.keys(FM))if(!(await idb.get('meta','fcss:'+i))&&await cloudFont(i))fonts.has.add(i);
toast(r.n?`Saved ${r.n} fonts (${mb(r.bytes)})`:'Fonts already saved or could not be reached');runOff()},
async fclr(){for(const i of Object.keys(FM))await idb.del('meta','fcss:'+i);await idb.clear('fonts');fonts.has.clear();toast('Saved fonts removed');runOff()},
async odl(v){const[s,t]=v.split('|');toast('Starting download…');const x=await odGet(s,t,true);toast(x?'Language pack ready':'Download failed');runOff()},
async cltr(){await idb.clear('tr');toast('Saved translations cleared');runOff()},
async clgl(){await idb.clear('gl');toast('Saved meanings cleared');runOff()},
async perst(){let ok=false;try{ok=await navigator.storage.persist()}catch{}toast(ok?'Storage protected':'The browser declined');runOff()},
async warmh(){if(!online())return toast('Connect to the internet to save meanings');toast('Saving meanings…');const n=await warm();toast(`Meanings saved for ${n} words`);runOff()},
cmode(v){cstop();CH.run=false;CH.m=v;CH.cur=null;CH.fb=null;CH.combo=0;CH.sc=0;CH.tot=0;CH.bc=0;CH.mt=null;CH.res=null;runCalc()},
cstart(){cstart()},cans(v){cAns(v)},cnext(){cnext()},chint(){if(!CH.ans&&!CH.hint){CH.hint=true;cGame()}},
mtap(v){mTap(v)},mnew(){CH.mt=null;cGame()},
ftab(v){F.m=v;F.sc=0;F.tot=0;F.st=0;runFonts()},fflt(v){F.flt=v;fView()},fans(v){fAns(v)},fnext(){fNext()},fagain(){runFonts()},
fuse(v){store.set('ttm.font',v);$('#font').value=v;applyFont(v);fList()},
fflip(v){const o=store.get('ttm.fstyle',{}),n=genOf(v)==='looped'?'loopless':'looped';if(n===FM[v].gen)delete o[v];else o[v]=n;store.set('ttm.fstyle',o);fillFonts();fList()},
async pdl(v){const x=sources().find(y=>y.id===v);if(!x)return;if(!online())return toast('Connect to the internet to download');toast('Downloading…');try{const n=await packInstall(x);toast(`Saved ${n} words`)}catch(e){toast('Could not download: '+(e&&e.message||'failed'))}runOff()},
async pclr(v){await packDrop(v);toast('Words removed');runOff()},
async pdrop(v){await packDrop(v);store.set('ttm.src',store.get('ttm.src',[]).filter(x=>x.id!==v));runOff()},
padd(){const u=(prompt('Address of a JSON, CSV or TSV word list (https://…)','https://')||'').trim();if(!/^https:\/\/\S+$/i.test(u))return;const x={id:'u'+Date.now().toString(36),name:u.replace(/^https:\/\//,'').slice(0,60),urls:[u]};store.set('ttm.src',store.get('ttm.src',[]).concat([x]));A.pdl(x.id)},
pfile(){$('#k-file').click()},
vmode(v){V.m=v;V.cur=null;V.mt=null;V.sc=0;V.tot=0;V.st=0;V.flip=false;runVocab()},
vans(v){if(V.m==='say')vSayAns(v);else vAns(v)},
vflip(){V.flip=true;vCards()},
vgrade(v){const c=V.cur&&V.cur.c;if(!c)return;const ok=v==='1';vw.bump(c.w,ok);V.tot++;if(ok){V.sc++;V.st++}else V.st=0;award(ok?4:1,{ok,combo:V.st});if(!ok)srs.add(c.w,tn(vsy(c.w)),c.m,false);V.cur=null;vBody()},
vnext(){vBody()},vspk(){const c=V.cur&&V.cur.c;if(c)spk(c.w)},vslow(){const c=V.cur&&V.cur.c;if(c)speakList(vsy(c.w).map(y=>y.txt))},
vadd(){const c=V.cur&&V.cur.c;if(c){srs.add(c.w,tn(vsy(c.w)),c.m);toast('Added to review')}},
vaddw(v){const x=vdeck().find(y=>y.w===v);if(x){srs.add(x.w,tn(vsy(x.w)),x.m);toast('Added to review')}},
vtap(v){vTap(v)},vmnew(){V.mt=null;vMatch()},
goof(){go('offline')},
async upd(){
if(!/^https?:$/.test(location.protocol))return toast('Updates work when the app is opened from its web address');
if(!online())return toast('Connect to the internet to check for updates');
toast('Checking for updates…');
try{
const files=await appFetch(),h=hashOf(files.map(f=>f.txt).join('')),old=store.get('ttm.ver','');
try{const g=await navigator.serviceWorker.getRegistration();if(g)await g.update()}catch{}
if(old&&old===h)return toast('You already have the latest version');
try{const c=await caches.open('ttm-shell-v3');await Promise.all(files.map(f=>c.put(f.u,new Response(f.txt,{headers:{'Content-Type':f.type}}))))}catch{}
store.set('ttm.ver',h);
toast('Updated. Reloading…');setTimeout(()=>location.reload(),700)}
catch(e){toast('Could not check: '+(e&&e.message||'failed'))}},
async dlall(){
toast('Preparing offline data…');
try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist()}catch{}
await Promise.all([odGet('en','th',true),odGet('th','en',true)]);
if(online()){
try{await fonts.all(false)}catch{}
try{await warm()}catch{}}
try{await autoPacks();await Promise.all([...BUNDLED.map(i=>fetch(`data/${i}.js`)),...FL.map(f=>fetch(`data/fonts/${f[0]}.css`))])}catch{}
toast('Offline data saved');runOff()}};
document.addEventListener('click',e=>{
const t=e.target.closest('[data-t]');if(t&&t.closest('#nav'))return go(t.dataset.t);
const b=e.target.closest('[data-a]');if(b&&A[b.dataset.a])A[b.dataset.a](b.dataset.v,b)});
document.addEventListener('input',e=>{
if(e.target.id==='a-in'){clearTimeout(sgT);sgT=setTimeout(sugRender,180);sel=0;clearTimeout(aT);const v=e.target.value.trim();aT=setTimeout(()=>analyze(false),isTh(v)?250:900)}
if(e.target.id==='v-q'){V.q=e.target.value.trim();vBrowseList()}
if(e.target.id==='f-txt'){F.txt=e.target.value;fList()}
if(e.target.id==='h-q'){hQ=e.target.value.trim();histList()}
if(e.target.id==='r-q'){rQ=e.target.value.trim();const p=e.target.selectionStart;runRef();const n=$('#r-q');n.focus();n.setSelectionRange(p,p)}});
$('#a-in').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();clearTimeout(aT);analyze(true)}});
document.addEventListener('change',e=>{if(e.target.id==='w-src'){V.src=e.target.value;store.set('ttm.vsrc',V.src);V.dk=null;V.cur=null;V.mt=null;vBody()}});
document.addEventListener('keydown',e=>{
if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
const v=cur();
if(v==='practice'){const n=+e.key;if(n>=1&&n<=$$('#p-opts .opt').length&&!P.ans)$$('#p-opts .opt')[n-1].click();if((e.key==='Enter'||e.key===' ')&&P.ans&&!$('#p-next').hidden){e.preventDefault();pNext()}}
if(v==='calc'&&CH.m!=='explore'&&CH.m!=='match'){const n=+e.key,b=$$('#c-steps .opt');if(!CH.ans&&n>=1&&n<=b.length)b[n-1].click();else if(CH.ans&&CH.m==='chal'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();cnext()}}
if(v==='fonts'&&F.m!=='view'){const n=+e.key,b=$$('#f-game .ft');if(!F.ans&&n>=1&&n<=b.length)b[n-1].click();else if(F.ans&&(e.key==='Enter'||e.key===' ')){e.preventDefault();fNext()}}
if(v==='vocab'){const o=$$('#w-body .opt');if(['mean','rev','listen','say','fill'].includes(V.m)){const n=+e.key;if(!V.ans&&n>=1&&n<=o.length)o[n-1].click();else if(V.ans&&(e.key==='Enter'||e.key===' ')){e.preventDefault();vBody()}}else if(V.m==='cards'&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(V.flip)A.vgrade('1');else A.vflip()}}
if(v==='review'&&rcur){if(!rev&&(e.key===' '||e.key==='Enter')){e.preventDefault();A.reveal()}else if(rev&&'123'.includes(e.key))grade(+e.key-1)}});
$('#s-file').addEventListener('change',e=>{
const f=e.target.files[0];if(!f)return;const r=new FileReader();
r.onload=()=>{try{const inc=JSON.parse(r.result),d=srs.get();let n=0;Object.values(inc).forEach(c=>{if(!c||typeof c.w!=='string')return;const x=d[c.w];if(x){x.ok+=c.ok||0;x.ng+=c.ng||0;x.iv=Math.max(x.iv,c.iv||0)}else d[c.w]={w:c.w,t:c.t||'',m:c.m||'',iv:c.iv||0,due:c.due||day(),ok:c.ok||0,ng:c.ng||0};n++});srs.set(d);runReview();toast(`Merged ${n} words`)}catch{toast('That file is not a valid review export')}};
r.readAsText(f);e.target.value=''});
$('#h-file').addEventListener('change',e=>{
const f=e.target.files[0];if(!f)return;const r=new FileReader();
r.onload=()=>{try{
const d=JSON.parse(r.result),m=new Map(hist.get().map(x=>[x.id,x]));
(d.hist||[]).forEach(x=>{if(x&&x.id&&x.th){const o=m.get(x.id);if(!o||(x.ts||0)>o.ts)m.set(x.id,{...x,ts:x.ts||Date.now()})}});
hist.set([...m.values()].sort((a,b)=>b.ts-a.ts).slice(0,500));
const l=log.get();
Object.entries(d.log||{}).forEach(([k,v])=>{const z=l[k]||(l[k]={n:0,a:0,c:0});['n','a','c'].forEach(p=>{z[p]=Math.max(z[p]||0,(v&&v[p])||0)})});
log.set(l);
const s=srs.get();
Object.values(d.srs||{}).forEach(c=>{if(c&&typeof c.w==='string'&&!s[c.w])s[c.w]={w:c.w,t:c.t||'',m:c.m||'',iv:c.iv||0,due:c.due||day(),ok:c.ok||0,ng:c.ng||0}});
srs.set(s);badge();runHist();chips();toast('Imported')}catch{toast('That file is not a valid export')}};
r.readAsText(f);e.target.value=''});
$('#font').addEventListener('change',e=>{store.set('ttm.font',e.target.value);applyFont(e.target.value);if(cur()==='fonts'&&F.m==='view')fList()});
$('#k-file').addEventListener('change',e=>{
const f=e.target.files[0];if(!f)return;const r=new FileReader();
r.onload=async()=>{try{let d;try{d=JSON.parse(r.result)}catch{d=parseTable(r.result)}const en=normEntries(d);if(!en.length)throw 0;const x={id:'f'+Date.now().toString(36),name:f.name.slice(0,60),urls:[]};store.set('ttm.src',store.get('ttm.src',[]).concat([x]));const n=await packSave(x,en,'',en.length);toast(`Imported ${n} words`)}catch{toast('No Thai words found in that file')}runOff()};
r.readAsText(f);e.target.value=''});
document.addEventListener('click',e=>{const d=$('.set');if(d&&d.open&&!e.target.closest('.set'))d.open=false});
function theme(l){document.documentElement.dataset.theme=l?'light':'dark';$('#theme').textContent=l?'Dark':'Light';store.set('ttm.light',l)}
$('#theme').addEventListener('click',()=>theme(document.documentElement.dataset.theme!=='light'));
$('#nav').innerHTML=`<div class="brand"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#fff"/><path d="M6 21c5 4 8 3 11-3s5-9 9-7" fill="none" stroke="#0c3b33" stroke-width="3.5" stroke-linecap="round"/><circle cx="26" cy="11" r="3.2" fill="#ffb000"/></svg><span>Tone Master</span></div>`+TABS.map(([k,l])=>`<button class="tab ${PRIMARY.includes(k)?'pri':'sec'}" role="tab" data-t="${k}" aria-label="${esc(l)}">${ico(ICONS[k])}<span>${esc(SHORT[k]||l)}</span>${k==='review'?'<i hidden></i>':''}</button>`).join('')+`<button class="more" id="more" aria-expanded="false">${ico(ICONS.more)}<span>More</span></button>`;
[['analyze','Learn'],['practice','Practise'],['history','Your data']].forEach(([k,l])=>{const d=document.createElement('div');d.className='navgroup';d.textContent=l;$('#nav [data-t='+k+']').before(d)});
$('.ex').open=matchMedia('(min-width:1180px)').matches;
$('#more').addEventListener('click',()=>navMore(!$('#nav').classList.contains('open')));
document.addEventListener('click',e=>{if(!e.target.closest('#nav'))navMore(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){navMore(false);$('.set').open=false}});
Object.assign(A,SYNC_A);
document.addEventListener('change',e=>{if(e.target.id==='y-auto')cloudCfg.set({auto:e.target.checked});if(e.target.id==='y-file'&&e.target.files[0]){importAll(e.target.files[0]);e.target.value=''}});
$('#p-seg').innerHTML=PM.map(([k,l])=>`<button role="tab" aria-selected="${k===P.mode}" data-a="pmode" data-v="${k}">${l}</button>`).join('');
fillFonts();applyFont(store.get('ttm.font','sarabun'));fonts.need(['figtree']);
theme(store.get('ttm.light',window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches));
window.addEventListener('hashchange',()=>go(location.hash.slice(1)));
window.addEventListener('offline',()=>{net();if(cur()==='offline')runOff()});
window.addEventListener('online',()=>{net();if(cloudCfg.get().auto)syncNow(true);autoPacks();fonts.all(false).then(()=>{if(cur()==='offline')runOff()});if(cur()==='offline')runOff()});
(async()=>{await loadDict();if(cloudCfg.get().auto&&providers().length&&online())await syncNow(true);await autoPacks();await refreshOwn();if(cur()==='offline')runOff();if(online())setTimeout(()=>fonts.all(false).then(()=>{if(cur()==='offline')runOff()}),5000)})();
$('#rsys').value=ROMS;
$('#rsys').addEventListener('change',e=>{ROMS=e.target.value;store.set('ttm.rom',ROMS);refresh()});
$('#spd').value=String(RATE);
if(!$('#spd').value)$('#spd').value='0.85';
$('#spd').addEventListener('change',e=>{RATE=Number(e.target.value);store.set('ttm.rate',RATE)});
$('#cbt').setAttribute('aria-pressed',String(CB));
$('#cbt').addEventListener('click',e=>{CB=!CB;store.set('ttm.cb',CB);e.currentTarget.setAttribute('aria-pressed',String(CB));refresh()});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;if(cur()==='offline')runOff()});
(document.fonts?document.fonts.ready:Promise.resolve()).then(pwa);
if(/^https?:$/.test(location.protocol)&&online()&&!store.get('ttm.ver','')){appFetch().then(f=>store.set('ttm.ver',hashOf(f.map(x=>x.txt).join('')))).catch(()=>{})}
net();chips();badge();go(location.hash.slice(1));
