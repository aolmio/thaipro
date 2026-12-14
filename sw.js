const C='ttm-shell-v2';
const CORE=["./", "index.html", "setup.html", "css/base.css", "css/layout.css", "css/components.css", "css/features.css", "js/core/util.js", "js/data/db.js", "js/data/thai.js", "js/ui/contour.js", "js/ui/speech.js", "js/data/progress.js", "js/data/words.js", "js/data/translate.js", "js/data/dictionary.js", "js/data/fallback.js", "js/ui/fonts.js", "js/features/analyze.js", "js/features/recorder.js", "js/features/analyze-run.js", "js/features/calculator-data.js", "js/features/game.js", "js/features/calculator.js", "js/features/fontcompare.js", "js/features/vocab.js", "js/features/reference.js", "js/features/practice.js", "js/features/review.js", "js/features/history.js", "js/features/offline.js", "js/core/pwa.js", "js/sync/merge.js", "js/sync/drive.js", "js/sync/cloudflare.js", "js/sync/sync.js", "js/sync/ui.js", "js/app.js", "data/thcore.js", "data/arn.js", "data/wpn.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data&&e.data.cache)e.waitUntil(caches.open(C).then(c=>c.add(e.data.cache)).catch(()=>{}))});
self.addEventListener('fetch',e=>{
const r=e.request;
if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin||r.headers.has('Authorization'))return;
e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match(r.url.split('#')[0]))))});
