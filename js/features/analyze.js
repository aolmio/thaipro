let sel=0,flat=[],R=null,aSeq=0,aT,recT;
const wordsOf=toks=>{let k=0;const seen=new Set(),ws=[];toks.forEach(t=>{if(!t.sy)return;const i=k,key=t.o||t.w;k+=t.sy.length;if(seen.has(key))return;seen.add(key);ws.push({w:key,rd:t.o?t.w:'',sy:t.sy,i})});return ws};
const enHtml=r=>{if(r.src==='en')return'';if(r.en)return`English: ${esc(r.en)}`;const g=r.words.filter(x=>x.g).map(x=>x.g.m);return g.length&&r.words.every(x=>x.g!==undefined)?`Word by word: ${esc(g.join(' · '))}`:''};
const wc=x=>{const g=x.g,on=sel>=x.i&&sel<x.i+x.sy.length;
return`<div class="wc${on?' on':''}"><button class="wsel" data-a="wpick" data-v="${esc(x.w)}" aria-pressed="${on}"><div class="th" style="font-size:1.9rem;font-weight:800;line-height:1.2">${esc(x.w)}</div><div style="font-weight:600">${esc(x.sy.map(fr).join('-'))}</div>${x.rd?`<div class="wa">Read as <span class="th">${esc(x.rd)}</span>, silent letters skipped</div>`:''}<div class="wtones">${x.sy.map(s=>`<span class="tg t-${s.tone}">${T[s.tone][0]} ${T[s.tone][1]}</span>`).join('')}</div></button><div class="wm">${g?esc(g.m):'…'}</div>${g&&g.a&&g.a.length?`<div class="wa">${g.a.map(esc).join(' · ')}</div>`:''}${g&&g.p?`<div class="wa">${esc(g.p)}</div>`:''}<div class="row"><button class="btn ic" data-a="wspk" data-v="${esc(x.w)}" aria-label="Play ${esc(x.w)}">&#9835;</button>${x.sy.length>1?`<button class="btn sm" data-a="wslow" data-v="${esc(x.w)}">Slow</button>`:''}<button class="btn sm" data-a="wadd" data-v="${esc(x.w)}">Add to review</button></div></div>`};
function renderWords(){
const el=$('#a-words');if(!el||!R||!R.words)return;
const ok=R.words.filter(x=>x.g!==false),no=R.words.filter(x=>x.g===false);
el.innerHTML=(ok.length?`<div class="wgrid">${ok.map(wc).join('')}</div>`:'')+(no.length?`<p class="wa" style="margin-top:10px">No dictionary meaning found for: ${no.map(x=>`<span class="th">${esc(x.w)}</span>`).join(' · ')}</p>`:'')}
function view(){
const out=$('#a-out');
if(!R){out.innerHTML=`<div class="five"><h3>One syllable, five tones, five meanings</h3><p class="wa">Tap a word to analyze it, or type your own text.</p><div class="five-g">${[['คา','To be stuck','mid'],['ข่า','Galangal','low'],['ค่า','Value','falling'],['ค้า','To trade','high'],['ขา','Leg','rising']].map(([w,m,t])=>`<button class="five-c t-${t}" data-a="analyzew" data-v="${w}"><span class="g th">${w}</span>${contour([t])}<b>${T[t][0]}</b><span class="wa">${m}</span></button>`).join('')}</div></div>`;return}
if(R.err){out.innerHTML=`<div class="empty card">${R.err===2?'No Thai letters found in the result.':`Could not translate this text${online()?'':' while offline'}${lastErr?` (${esc(lastErr)})`:''}. Check that your network allows translate.googleapis.com or api.mymemory.translated.net, then try again. You can also connect once, or download the on-device translator in the Offline tab. Words and phrases already saved, the built-in phrasebook and single English words work without a connection.`}</div>`;return}
const r=R,fl=r.flat,s=fl[sel]||fl[0];
let k=0;
const strip=r.toks.map(t=>t.x?`<span class="th" style="align-self:center">${esc(t.x)}</span>`:`<div class="wd">${t.sy.map(y=>{const i=k++;return`<button class="sy t-${y.tone}" data-a="pick" data-v="${i}" aria-pressed="${i===sel}"><div class="g">${esc(y.txt)}</div><div class="r">${esc(fr(y))}</div><div class="n">${T[y.tone][0]} ${T[y.tone][1]}</div></button>`}).join('')}</div>`).join('');
const rom=r.toks.map(t=>t.x||t.sy.map(fr).join('-')).join(' ');
out.innerHTML=`<div class="card"><div class="row" style="margin-bottom:10px"><span class="pill">${r.src==='th'?'Thai':esc(langName(r.src))+' → Thai'}</span><span class="pill">${esc(VIA[r.via]||r.via)}</span></div>${r.src!=='th'?`<div class="wa" style="margin-bottom:6px">${esc(r.input)}</div>`:''}<div class="thbig th">${esc(r.th)}</div><div style="font-weight:600;margin-top:4px">${esc(rom)}</div><div class="wa" id="a-en" style="margin-top:6px">${enHtml(r)}</div><div class="row" style="margin-top:12px"><button class="btn ic" data-a="spkall" aria-label="Play sentence">&#9835;</button><button class="btn sm" data-a="spkslow">Play by syllable</button><button class="btn sm" data-a="cpth">Copy Thai</button><button class="btn sm" data-a="copyrom">Copy romanization</button><button class="btn sm" data-a="addall">Add all to review</button></div></div>
<h3 style="margin:20px 0 10px">Tone contour</h3><div class="card hero">${contour(fl.map(x=>x.tone),sel)}</div>
<div class="syls">${strip}</div>
<div class="card t-${s.tone}"><div class="row" style="justify-content:space-between"><div class="th" style="font-size:2.2rem;font-weight:800">${esc(s.txt)}</div><div class="row"><button class="btn ic" data-a="spkone" aria-label="Play syllable">&#9835;</button></div></div>
<dl class="tr" style="margin-top:12px"><dt>Initial</dt><dd><b class="th">${esc(s.init)}</b> · ${s.cl} class${s.why?`<br><span style="color:var(--mu)">${esc(s.why)}</span>`:''}</dd>
<dt>Vowel</dt><dd>${esc(s.vr)} · ${s.len?'long':'short'}${s.lead?` (written with ${s.lead})`:''}</dd>
<dt>Ending</dt><dd>${s.fin?`<b class="th">${s.fin}</b> → ${s.fm||'silent'}`:'none'} · ${s.live?'live':'dead'} syllable</dd>
<dt>Tone mark</dt><dd>${s.mk?`${MK[s.mk]} <span class="th">${s.mk}</span>`:'none'}</dd>
<dt>Reading</dt><dd>${esc(fr(s))}</dd></dl>
<div class="res">${T[s.tone][0]} ${T[s.tone][1]} · <span class="th">${T[s.tone][2]}</span></div>
<div style="color:var(--mu)">${esc(s.irr?s.why:ruleText(s.cl,s.mk,s.live,s.len,s.tone))}</div>
<div class="row" style="margin-top:12px"><button class="btn sm${mic.on?' p':''}" data-a="rec">${mic.on?'Stop recording':'Record my voice'}</button><span class="wa">Say this syllable and compare your pitch with the target tone</span></div>${recHtml(s)}</div>
<h3 style="margin:20px 0 10px">Word breakdown</h3><div id="a-words"></div>`;
renderWords()}
