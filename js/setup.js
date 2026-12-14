const WORKER="const MAX=25*1024*1024;\nexport default{\nasync fetch(req,env){\nconst cors={'Access-Control-Allow-Origin':env.ALLOWED_ORIGIN||'*','Access-Control-Allow-Methods':'GET,PUT,OPTIONS','Access-Control-Allow-Headers':'Authorization,Content-Type','Access-Control-Max-Age':'86400'};\nconst reply=(body,status=200)=>new Response(body,{status,headers:{...cors,'Content-Type':'application/json','Cache-Control':'no-store'}});\nconst fail=(msg,status)=>reply(JSON.stringify({error:msg}),status);\nif(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});\nif(!env.SYNC_TOKEN||!env.TTM)return fail('Worker is missing SYNC_TOKEN or the TTM binding',500);\nconst enc=new TextEncoder();\nconst [a,b]=await Promise.all([req.headers.get('Authorization')||'','Bearer '+env.SYNC_TOKEN].map(x=>crypto.subtle.digest('SHA-256',enc.encode(x))));\nconst va=new Uint8Array(a),vb=new Uint8Array(b);\nif(va.reduce((n,x,i)=>n|(x^vb[i]),0))return fail('Unauthorized',401);\nconst m=new URL(req.url).pathname.match(/^\\/v1\\/([a-z0-9_-]{1,64})$/i);\nif(!m)return fail('Not found',404);\nif(req.method==='GET'){const v=await env.TTM.get(m[1],'stream');return v?reply(v):fail('Not found',404)}\nif(req.method==='PUT'){\nconst body=await req.arrayBuffer();\nif(body.byteLength>MAX)return fail('Too large',413);\nawait env.TTM.put(m[1],body);\nreturn reply('{\"ok\":true}')}\nreturn fail('Method not allowed',405)}};\n";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch{return d}};
const set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const state=get('ttm.setup',{done:{},user:'aolmio',repo:'thaipro'});
const say=(id,msg,ok)=>{const e=$(id);e.textContent=msg;e.className='out '+(ok===true?'ok':ok===false?'no':'')};
const who=()=>({user:encodeURIComponent($('#user').value.trim()||'aolmio'),repo:encodeURIComponent($('#repo').value.trim()||'thaipro')});
const fill=t=>t.replace('{user}',who().user).replace('{repo}',who().repo);
const origin=()=>`https://${who().user.toLowerCase()}.github.io`;
function links(){
$$('[data-href]').forEach(a=>{a.href=fill(a.dataset.href)});
$$('[data-fill]').forEach(e=>{e.textContent=e.dataset.fill==='https://{user}.github.io'?origin():fill(e.dataset.fill)})}
function progress(){
const all=$$('.step>input'),n=all.filter(x=>x.checked).length;
$('#bar').style.width=n/all.length*100+'%';
$('#done').textContent=`${n} of ${all.length} steps done`;
$$('details.sec').forEach(d=>{const c=d.querySelector('.count'),l=[...d.querySelectorAll('.step>input')];if(c)c.textContent=`${l.filter(x=>x.checked).length}/${l.length}`})}
const save=()=>set('ttm.setup',state);
$('#user').value=state.user;$('#repo').value=state.repo;
$$('.step>input').forEach(x=>{x.checked=!!state.done[x.id];x.addEventListener('change',()=>{state.done[x.id]=x.checked;save();progress()})});
['user','repo'].forEach(k=>$('#'+k).addEventListener('input',e=>{state[k]=e.target.value.trim();save();links()}));
$('#worker').value=WORKER;
const cfg=get('ttm.cloud',{});
$('#gid').value=cfg.gid||'';$('#wurl').value=cfg.cfUrl||'';$('#tok').value=cfg.cfToken||'';
document.addEventListener('click',async e=>{
const b=e.target.closest('[data-copy]');if(!b)return;
const k=b.dataset.copy,v=k==='origin'?origin():$('#'+k).value,label=b.textContent;
try{await navigator.clipboard.writeText(v);b.textContent='Copied'}catch{b.textContent='Copy failed'}
setTimeout(()=>{b.textContent=label},1500)});
$('#gen').addEventListener('click',()=>{$('#tok').value=[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x.toString(16).padStart(2,'0')).join('')});
$('#s-gid').addEventListener('click',()=>{
const gid=$('#gid').value.trim();
if(!gid.endsWith('.apps.googleusercontent.com'))return say('#o-gid','A client ID ends with .apps.googleusercontent.com',false);
const ok=set('ttm.cloud',{...get('ttm.cloud',{}),gid});
say('#o-gid',ok?'Saved. The app on this address will use it.':'This browser would not save it.',ok)});
async function testCf(){
const url=$('#wurl').value.trim().replace(/\/+$/,''),tok=$('#tok').value.trim();
if(!/^https:\/\/\S+$/.test(url)||!tok){say('#o-cf','Enter the Worker address and token first.',false);return false}
say('#o-cf','Testing…');
try{const r=await fetch(url+'/v1/index',{headers:{Authorization:'Bearer '+tok},cache:'no-store'});
const ok=r.ok||(r.status===404&&(await r.text()).includes('Not found'));
say('#o-cf',ok?'The Worker is ready.':r.status===401?'The token does not match SYNC_TOKEN.':r.status===500?'Add the TTM binding and SYNC_TOKEN secret, then deploy.':'Unexpected reply: HTTP '+r.status,ok);return ok}
catch{say('#o-cf','Could not reach it. Check the address and ALLOWED_ORIGIN.',false);return false}}
$('#t-cf').addEventListener('click',testCf);
$('#s-cf').addEventListener('click',async()=>{if(await testCf()&&set('ttm.cloud',{...get('ttm.cloud',{}),cfUrl:$('#wurl').value.trim(),cfToken:$('#tok').value.trim()}))say('#o-cf','Saved to the app.',true)});
$('#t-src').addEventListener('click',async()=>{
say('#o-src','Reading…');
try{const r=await fetch('https://raw.githubusercontent.com/aolmio/thcore/main/tone.json',{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);
const d=await r.json();say('#o-src',`Read ${d.length} entries from thcore.`,true)}
catch(e){say('#o-src','Could not read it: '+e.message,false)}});
$('#t-files').addEventListener('click',async()=>{
if(!/^https?:$/.test(location.protocol))return say('#o-files','Open this guide from your GitHub Pages address to run the check.',false);
say('#o-files','Checking…');
try{const txt=await(await fetch('sw.js',{cache:'no-store'})).text(),list=JSON.parse(txt.match(/const CORE=(\[.*?\]);/)[1]).filter(u=>u!=='./');
const bad=(await Promise.all(list.map(async u=>{try{return(await fetch(u,{method:'HEAD',cache:'no-store'})).ok?'':u}catch{return u}}))).filter(Boolean);
say('#o-files',bad.length?'Missing: '+bad.join(', '):`All ${list.length} main files are there.`,!bad.length)}
catch{say('#o-files','sw.js is missing or could not be read.',false)}});
$('#t-say').addEventListener('click',()=>{
if(!('speechSynthesis'in window))return say('#o-say','This browser has no speech support.',false);
const go=()=>{const v=speechSynthesis.getVoices().find(x=>/^th/i.test(x.lang));if(!v)return say('#o-say','No Thai voice found on this device.',false);const u=new SpeechSynthesisUtterance('สวัสดี');u.voice=v;u.lang='th-TH';speechSynthesis.cancel();speechSynthesis.speak(u);say('#o-say','Playing with '+v.name,true)};
if(speechSynthesis.getVoices().length)go();else{say('#o-say','Loading voices…');setTimeout(go,800)}});
$('#t-mic').addEventListener('click',async()=>{
try{const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(t=>t.stop());say('#o-mic','Microphone works.',true)}
catch{say('#o-mic','Blocked or unavailable. Allow it in your browser settings.',false)}});
$('#checks').innerHTML=[['Secure address (https)',window.isSecureContext&&location.protocol!=='file:'],['Offline support',!!navigator.serviceWorker],['On-device storage',!!window.indexedDB],['Speech output','speechSynthesis'in window],['Microphone access',!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)]].map(([n,ok])=>`<li>${n}<b class="${ok?'ok':'no'}">${ok?'Ready':'Not available'}</b></li>`).join('');
links();progress();
