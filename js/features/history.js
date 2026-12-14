let hQ='';
function streak(l){let n=0;const d=new Date();for(;;){const k=d.toLocaleDateString('en-CA'),e=l[k];if(e&&(e.n||e.a||e.g)){n++;d.setDate(d.getDate()-1)}else if(n===0&&k===dk())d.setDate(d.getDate()-1);else break}return n}
function histList(){
const q=hQ.toLowerCase(),L=hist.get().filter(x=>!q||x.input.toLowerCase().includes(q)||x.th.includes(hQ)||(x.en||'').toLowerCase().includes(q));
$('#h-list').innerHTML=L.length?L.map(x=>`<div class="hi"><div><div class="th" style="font-size:1.3rem;font-weight:700">${esc(x.th)}</div><div>${esc(x.input)} <span class="pill">${x.src==='th'?'Thai':esc(langName(x.src))}</span></div>${x.en&&x.src!=='en'?`<div class="wa">${esc(x.en)}</div>`:''}<div class="wa">${esc(new Date(x.ts).toLocaleString())} · ${x.n} words</div></div><div class="row"><button class="btn sm" data-a="hopen" data-v="${esc(x.id)}">Open</button><button class="btn sm" data-a="hdel" data-v="${esc(x.id)}" aria-label="Delete">✕</button></div></div>`).join(''):`<div class="empty">${hQ?'No match.':'Nothing yet. Analyze something and it is saved here.'}</div>`}
function runHist(){
const h=hist.get(),l=log.get();
let a=0,c=0,n=0;Object.values(l).forEach(e=>{a+=e.a||0;c+=e.c||0;n+=e.n||0});
const days=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);const k=d.toLocaleDateString('en-CA'),e=l[k]||{};return{k,v:(e.n||0)+(e.a||0),n:e.n||0,a:e.a||0}});
const mx=Math.max(1,...days.map(x=>x.v));
$('#h-top').innerHTML=`<div class="grid">${[['Analyses',n],['Saved phrases',h.length],['Review words',Object.keys(srs.get()).length],['Practice accuracy',a?Math.round(c/a*100)+'%':'–'],['Day streak',streak(l)]].map(([k,v])=>`<div class="card stat"><b>${v}</b><span>${k}</span></div>`).join('')}</div><div class="card" style="margin-top:12px"><label class="lb">Last 14 days</label><div class="bars" role="img" aria-label="Activity over the last 14 days">${days.map(d=>`<div class="bar" title="${d.k}: ${d.n} analyses, ${d.a} answers" style="height:${Math.max(3,d.v/mx*100)}%"></div>`).join('')}</div></div>`;
$('#h-q').value=hQ;histList()}
