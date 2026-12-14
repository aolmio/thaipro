function iconUrl(z){try{const c=document.createElement('canvas');c.width=c.height=z;const g=c.getContext('2d');g.fillStyle='#0c3b33';g.fillRect(0,0,z,z);g.fillStyle='#ffb000';g.font=`800 ${z*.62}px Sarabun,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('ก',z/2,z*.54);return c.toDataURL('image/png')}catch{return''}}
function pwa(){
try{
const i1=iconUrl(192),i2=iconUrl(512),base=location.href.split('#')[0];
const mf={name:'Thai Tone Master',short_name:'Tone Master',start_url:base,scope:base.replace(/[^/]*$/,''),display:'standalone',background_color:'#f2f5f3',theme_color:'#0c3b33',icons:[{src:i1,sizes:'192x192',type:'image/png'},{src:i2,sizes:'512x512',type:'image/png'}]};
const l=document.createElement('link');l.rel='manifest';l.href=URL.createObjectURL(new Blob([JSON.stringify(mf)],{type:'application/manifest+json'}));document.head.appendChild(l);
const a=document.createElement('link');a.rel='apple-touch-icon';a.href=i1;document.head.appendChild(a)}catch{}
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(r=>{if(r.active)r.active.postMessage({cache:location.href.split('#')[0]})}).catch(()=>{})}
