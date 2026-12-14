const day=()=>Math.floor(Date.now()/864e5);
const dk=()=>new Date().toLocaleDateString('en-CA');
const srs={get:()=>store.get('ttm.srs',{}),set:d=>store.set('ttm.srs',d),
add(w,t,m,ok){const d=this.get();let c=d[w];if(!c)c=d[w]={w,t,m:m||'',iv:0,due:day()+(ok?1:0),ok:0,ng:0};if(m&&!c.m)c.m=m;if(ok===true)c.ok++;if(ok===false){c.ng++;c.due=day();c.iv=1}this.set(d);badge()},
due(){return Object.values(this.get()).filter(c=>c.due<=day())}};
const badge=()=>{const n=srs.due().length,b=$('#nav [data-t=review] i');if(b){b.textContent=n;b.hidden=!n}};
const log={get:()=>store.get('ttm.log',{}),set(v){store.set('ttm.log',v)},bump(k){const l=this.get(),d=dk(),e=l[d]||(l[d]={n:0,a:0,c:0});e[k]=(e[k]||0)+1;this.set(l)}};
const nrm=s=>s.trim().replace(/\s+/g,' ').toLowerCase().replace(/[.!?。！？]+$/,'');
const hist={get:()=>store.get('ttm.hist',[]),set(v){store.set('ttm.hist',v)},
save(r,touch){const id=nrm(r.input),h=this.get(),o=h.find(x=>x.id===id),e={id,ts:touch||!o?Date.now():o.ts,input:r.input,src:r.src,th:r.th,en:r.en||'',via:r.via,n:r.words.length};
const rest=h.filter(x=>x.id!==id);rest.push(e);rest.sort((a,b)=>b.ts-a.ts);this.set(rest.slice(0,500))}};
