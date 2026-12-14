const Cloudflare={
name:'Cloudflare',
ready(){const c=cloudCfg.get();return!!(c.cfUrl&&c.cfToken)},
async api(name,opt={}){
const c=cloudCfg.get();
const r=await fetch(`${c.cfUrl.replace(/\/+$/,'')}/v1/${name}`,{...opt,cache:'no-store',headers:{...(opt.headers||{}),Authorization:'Bearer '+c.cfToken}});
if(r.status===404&&!opt.method)return null;
if(r.status===401)throw new Error('Cloudflare token was rejected');
if(!r.ok)throw new Error('Cloudflare HTTP '+r.status);
return r},
async read(name){const r=await this.api(name);return r?r.json():null},
async write(name,obj){await this.api(name,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(obj)})}};
