let rq=[],rcur=null,rev=false;
function runReview(){
const d=Object.values(srs.get()).sort((a,b)=>a.due-b.due),due=srs.due();
$('#s-sum').textContent=`${d.length} words · ${due.length} due`;
if(!rq.length&&!rcur&&due.length)rq=due.map(c=>c.w);
const card=$('#s-card');
if(!rcur&&rq.length){rcur=rq.shift();rev=false}
if(rcur&&!srs.get()[rcur])rcur=null;
if(!rcur){card.innerHTML=`<div class="empty">${d.length?'Nothing due. Come back tomorrow or practice to add more.':'No words yet. Analyze a word or play Practice and they show up here.'}</div>`}
else{const c=srs.get()[rcur],w=parse(c.w)[0],ss=w&&w.sy?w.sy:[];
card.innerHTML=`<div class="big th">${esc(c.w)}</div><div class="row" style="justify-content:center"><button class="btn ic" data-a="spkw" data-v="${esc(c.w)}" aria-label="Play">&#9835;</button></div>
${rev?`<div style="text-align:center"><div class="res" style="color:var(--tx)">${ss.length?ss.map(y=>`<span class="t-${y.tone}" style="color:var(--c)">${T[y.tone][0]} ${T[y.tone][1]}</span>`).join(' · '):esc(c.t)} · ${esc(ss.map(fr).join('-'))}</div><div style="color:var(--mu)">${esc(c.m)}</div>${ss.length?contour(ss.map(y=>y.tone)):''}</div><div class="row" style="justify-content:center;margin-top:12px"><button class="btn" data-a="grade" data-v="0">Again (1)</button><button class="btn p" data-a="grade" data-v="1">Good (2)</button><button class="btn" data-a="grade" data-v="2">Easy (3)</button></div>`:`<p class="sub" style="text-align:center;margin:8px auto 14px">Say the tone aloud, then reveal.</p><div class="row" style="justify-content:center"><button class="btn p" data-a="reveal">Reveal (Space)</button></div>`}`}
$('#s-body').innerHTML=d.length?d.map(c=>`<tr><td class="l th" style="font-size:1.2rem;font-weight:700">${esc(c.w)} <span style="font:400 .8rem 'TTM UI';color:var(--mu)">${esc(c.m)}</span></td><td>${esc(c.t)}</td><td>${c.ok}</td><td>${c.ng}</td><td>${c.due<=day()?'Today':'in '+(c.due-day())+'d'}</td><td><button class="btn sm" data-a="sdel" data-v="${esc(c.w)}" aria-label="Remove">✕</button></td></tr>`).join(''):'<tr><td colspan="6" class="empty">Empty</td></tr>';
badge()}
function grade(g){
const d=srs.get(),c=d[rcur];if(!c)return;
if(g===0){c.ng++;c.iv=1;c.due=day();rq.push(rcur)}
else{c.ok++;c.iv=g===1?(c.iv<1?1:c.iv<3?3:Math.round(c.iv*2.2)):Math.max(4,Math.round(Math.max(c.iv,1)*3));c.due=day()+c.iv}
srs.set(d);rcur=null;runReview()}
