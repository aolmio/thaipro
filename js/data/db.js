const idb={d:null,open(){return this.d||(this.d=new Promise((res,rej)=>{const r=indexedDB.open('ttm',2);r.onupgradeneeded=()=>{['tr','gl','fonts','meta','dict'].forEach(s=>{if(!r.result.objectStoreNames.contains(s))r.result.createObjectStore(s)})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))},
async tx(s,m,f){const db=await this.open();return new Promise((res,rej)=>{const t=db.transaction(s,m),o=t.objectStore(s),q=f(o);t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})},
get(s,k){return this.tx(s,'readonly',o=>o.get(k)).catch(()=>undefined)},
put(s,k,v){return this.tx(s,'readwrite',o=>o.put(v,k)).catch(()=>undefined)},
del(s,k){return this.tx(s,'readwrite',o=>o.delete(k)).catch(()=>undefined)},
clear(s){return this.tx(s,'readwrite',o=>o.clear()).catch(()=>undefined)},
putMany(s,rows){return this.tx(s,'readwrite',o=>{rows.forEach(([k,v])=>o.put(v,k))}).then(()=>true).catch(()=>false)},
all(s){return this.open().then(db=>new Promise(res=>{const out=[],c=db.transaction(s,'readonly').objectStore(s).openCursor();c.onsuccess=()=>{const x=c.result;if(x){out.push([x.key,x.value]);x.continue()}else res(out)};c.onerror=()=>res(out)})).catch(()=>[])},
count(s){return this.tx(s,'readonly',o=>o.count()).then(v=>v||0).catch(()=>0)}};
