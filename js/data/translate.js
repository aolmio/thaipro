const online=()=>navigator.onLine!==false;
async function gt(q,sl,tl,x){
const r=await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t${x||''}&q=${encodeURIComponent(q)}`,{signal:AbortSignal.timeout?AbortSignal.timeout(9000):undefined});
if(!r.ok)throw new Error('http');return r.json()}
let lastErr='';
async function jget(u){const r=await fetch(u,{signal:AbortSignal.timeout?AbortSignal.timeout(9000):undefined});if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}
async function mt(q,sl,tl){
const e=encodeURIComponent(q),tries=[
async()=>{const d=await jget(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&q=${e}`);return{t:d[0].map(x=>x[0]||'').join('').trim(),s:d[2]||''}},
async()=>{const d=await jget(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q.slice(0,480))}&langpair=${sl==='auto'?'Autodetect':sl}|${tl}`);if(d.responseStatus&&Number(d.responseStatus)!==200)throw new Error(String(d.responseDetails||'MyMemory error'));return{t:((d.responseData&&d.responseData.translatedText)||'').trim(),s:(d.responseData&&d.responseData.detectedLanguage)||''}},
async()=>{const d=await jget(`https://lingva.ml/api/v1/${sl}/${tl}/${e}`);return{t:(d.translation||'').trim(),s:''}}];
for(const f of tries){try{const r=await f();if(r.t&&r.t.toLowerCase()!==q.toLowerCase())return r}catch(x){lastErr=String((x&&x.message)||x)}}
return null}
const OD={};
const tmo=(p,ms,d)=>Promise.race([Promise.resolve(p),new Promise(r=>setTimeout(()=>r(d),ms))]);
async function odAvail(sl,tl){if(!('Translator' in self))return'unsupported';try{return await tmo(Translator.availability({sourceLanguage:sl,targetLanguage:tl}),1500,'unavailable')}catch{return'unavailable'}}
async function odGet(sl,tl,mk){
if(!('Translator' in self))return null;
const k=sl+'|'+tl;if(OD[k])return OD[k];
try{const a=await tmo(Translator.availability({sourceLanguage:sl,targetLanguage:tl}),1500,'unavailable');
if(a==='available'||(mk&&(a==='downloadable'||a==='downloading'))){
OD[k]=await Translator.create({sourceLanguage:sl,targetLanguage:tl,monitor(m){m.addEventListener('downloadprogress',e=>toast(`Downloading ${sl} to ${tl}: ${Math.round(e.loaded*100)}%`))}});return OD[k]}}catch{}
return null}
async function detect(q){
try{if('LanguageDetector' in self&&(await tmo(LanguageDetector.availability(),1500,''))==='available'){const d=OD.det||(OD.det=await tmo(LanguageDetector.create(),4000,null)),r=d&&await tmo(d.detect(q),3000,null);if(r&&r[0]&&r[0].detectedLanguage&&r[0].detectedLanguage!=='und')return r[0].detectedLanguage}}catch{}
return /^[\x00-ɏ\s\p{P}\p{N}]+$/u.test(q)?'en':null}
const remember=async(key,v)=>{await idb.put('tr',key,{...v,ts:Date.now()});return v};
function offlineWords(q){
const ws=q.toLowerCase().match(/[\p{L}']+/gu)||[];if(!ws.length)return null;
let hit=0;const out=[];
ws.forEach(w=>{const t=REV[w]||REV[w.replace(/(ing|ed|es|s)$/,'')];if(t){hit++;out.push(t)}});
if(!hit||hit<ws.length*.5)return null;
return{th:out.join(' '),src:'en',via:'wordbyword'}}
async function toThai(q){
const key=nrm(q),pb=PB[key];
if(pb)return{th:pb.th,src:pb.src,via:'phrasebook'};
const sv=await idb.get('tr',key);
if(sv&&sv.th)return{th:sv.th,src:sv.src,via:'saved'};
const sl=await detect(q);
if(sl){const t=await odGet(sl,'th');if(t){try{const th=(await tmo(t.translate(q),8000,'')).trim();if(th)return await remember(key,{th,src:sl,via:'device'})}catch{}}}
lastErr='';
{const r=await mt(q,'auto','th');if(r&&thN(r.t))return await remember(key,{th:r.t,src:r.s||sl||'auto',via:'online'})}
return offlineWords(q)}
async function backEn(th){
if(PBR[th])return PBR[th];
const key='th>en|'+th,sv=await idb.get('tr',key);
if(sv&&sv.en)return sv.en;
const t=await odGet('th','en');
if(t){try{const en=(await tmo(t.translate(th),8000,'')).trim();if(en){idb.put('tr',key,{en,ts:Date.now()});return en}}catch{}}
{const r=await mt(th,'th','en');if(r){idb.put('tr',key,{en:r.t,ts:Date.now()});return r.t}}
return''}
