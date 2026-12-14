function paintSync(){
const e=$('#y-status');if(!e)return;
e.textContent=(syncMsg||'Not synced in this session.')+(lastSync?` Last success: ${new Date(lastSync).toLocaleString()}.`:'');
$('#y-gstate').textContent=Drive.ready()?'Connected':'Not connected';
$('#y-cstate').textContent=Cloudflare.ready()?'Configured':'Not configured'}
function runSync(){
const c=cloudCfg.get();
$('#y-gid').value=c.gid;$('#y-url').value=c.cfUrl;$('#y-tok').value=c.cfToken;$('#y-auto').checked=c.auto;
if(c.gid&&/^https?:$/.test(location.protocol)&&online())loadScript(GIS).catch(()=>{});
paintSync()}
const SYNC_A={
async gcon(){cloudCfg.set({gid:$('#y-gid').value.trim()});try{await Drive.connect();toast('Google Drive connected');await syncNow()}catch(e){toast(e.message)}paintSync()},
gdis(){Drive.disconnect();toast('Google Drive disconnected');paintSync()},
async csave(){
const u=$('#y-url').value.trim(),t=$('#y-tok').value.trim();
if(!/^https:\/\/\S+$/i.test(u)&&!/^http:\/\/(localhost|127\.0\.0\.1)/i.test(u))return toast('Enter the https address of your Worker');
if(!t)return toast('Enter your sync token');
cloudCfg.set({cfUrl:u,cfToken:t});await syncNow();paintSync()},
cforget(){cloudCfg.set({cfUrl:'',cfToken:''});runSync();toast('Cloudflare settings removed')},
syncnow(){syncNow()},
backexp(){exportAll()},
backimp(){$('#y-file').click()}};
async function exportAll(){
toast('Preparing backup…');
const packs=[];for(const s of sources()){const ents=await packData(s.id);if(ents.length)packs.push({id:s.id,ents})}
const out={ttmBackup:1,progress:snapshot(),tr:Object.fromEntries(await idb.all('tr')),gl:Object.fromEntries(await idb.all('gl')),packs};
const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'})),download:'thai-tone-master-backup.json'});
a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
async function importAll(file){
try{
const d=JSON.parse(await file.text());
if(!d.ttmBackup)throw new Error('not a backup file');
applySnap(mergeSnap(snapshot(),d.progress));applyPrefs();
for(const s of['tr','gl'])await idb.putMany(s,Object.entries(d[s]||{}));
for(const p of d.packs||[]){const src=sources().find(x=>x.id===p.id);if(src)await packSave(src,p.ents.filter(e=>e&&THW.test(e.w)),'backup file',p.ents.length)}
badge();chips();scheduleSync();toast('Backup restored')}
catch(e){toast('Could not restore: '+e.message)}}
