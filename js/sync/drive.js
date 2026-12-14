const cloudCfg={get:()=>({gid:'',cfUrl:'',cfToken:'',auto:true,...store.get('ttm.cloud',{})}),set(v){store.set('ttm.cloud',{...this.get(),...v})}};
const GIS='https://accounts.google.com/gsi/client';
const DRIVE_FOLDER='Thai Tone Master';
const Drive={
name:'Google Drive',token:'',exp:0,folder:'',ids:{},
restore(){try{const s=JSON.parse(sessionStorage.getItem('ttm.gtok')||'null');if(s){this.token=s.token;this.exp=s.exp}}catch{}},
ready(){return!!this.token&&Date.now()<this.exp},
async connect(){
const id=cloudCfg.get().gid;
if(!id)throw new Error('Add your Google OAuth client ID first');
if(!/^https?:$/.test(location.protocol))throw new Error('Google sign-in needs https or localhost');
await loadScript(GIS);
await new Promise((res,rej)=>{google.accounts.oauth2.initTokenClient({client_id:id,scope:'https://www.googleapis.com/auth/drive.file',callback:r=>{if(r.error)return rej(new Error(r.error));this.token=r.access_token;this.exp=Date.now()+(Number(r.expires_in)-60)*1000;try{sessionStorage.setItem('ttm.gtok',JSON.stringify({token:this.token,exp:this.exp}))}catch{}res()},error_callback:e=>rej(new Error(e.type||'sign-in failed'))}).requestAccessToken()})},
disconnect(){if(this.token&&window.google)google.accounts.oauth2.revoke(this.token,()=>{});this.token='';this.exp=0;this.folder='';this.ids={};try{sessionStorage.removeItem('ttm.gtok')}catch{}},
async api(url,opt={}){
const r=await fetch(url,{...opt,headers:{...(opt.headers||{}),Authorization:'Bearer '+this.token}});
if(r.status===401){this.token='';throw new Error('Google session expired, connect again')}
if(!r.ok)throw new Error('Google Drive HTTP '+r.status);
return r},
async find(q){const r=await this.api('https://www.googleapis.com/drive/v3/files?orderBy=createdTime&fields=files(id)&q='+encodeURIComponent(q+' and trashed=false'));const d=await r.json();return d.files&&d.files[0]?d.files[0].id:''},
dir(){
if(this.folder)return Promise.resolve(this.folder);
return this.dirP||(this.dirP=(async()=>{
let id=await this.find(`name='${DRIVE_FOLDER}' and mimeType='application/vnd.google-apps.folder'`);
if(!id){const r=await this.api('https://www.googleapis.com/drive/v3/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:DRIVE_FOLDER,mimeType:'application/vnd.google-apps.folder'})});id=(await r.json()).id}
return this.folder=id})().finally(()=>{this.dirP=null}))},
async fileId(name){if(this.ids[name])return this.ids[name];const d=await this.dir(),id=await this.find(`name='${name}.json' and '${d}' in parents`);if(id)this.ids[name]=id;return id},
async read(name){const id=await this.fileId(name);if(!id)return null;return(await this.api(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`)).json()},
async write(name,obj){
const body=JSON.stringify(obj),id=await this.fileId(name);
if(id){await this.api(`https://www.googleapis.com/upload/drive/v3/files/${id}?uploadType=media`,{method:'PATCH',headers:{'Content-Type':'application/json'},body});return}
const meta=JSON.stringify({name:name+'.json',parents:[await this.dir()]}),b='ttm'+Date.now().toString(36);
const r=await this.api('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${b}--`});
this.ids[name]=(await r.json()).id}};
Drive.restore();
