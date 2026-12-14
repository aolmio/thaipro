async function packDrop(id){
const rows=await idb.all('dict'),ks=rows.filter(r=>r[1]&&r[1].s===id).map(r=>r[0]);
if(ks.length)await idb.tx('dict','readwrite',o=>{ks.forEach(k=>o.delete(k))});
ks.forEach(k=>DM.delete(k));await idb.del('meta','pack:'+id);await idb.del('meta','raw:'+id);buildRev();RP=null}

let rTab='con',rQ='';
const MNE={
mid:{th:'ไก่ จิก เด็ก ตาย บน ปาก โอ่ง',rom:'Kài jìk dèk taai bon pàak òng',en:'A chicken pecks a child to death on the mouth of a water jar.',key:[['ไก่','ก'],['จิก','จ'],['เด็ก','ด'],['ตาย','ต'],['บน','บ'],['ปาก','ป'],['โอ่ง','อ']],tip:'ฎ and ฏ look like fancy versions of ด and ต.'},
high:{th:'ผี ฝาก ถุง ข้าว สาร ให้ ฉัน',rom:'Phǐi fàak thǔng khâao sǎan hâi chǎn',en:'A ghost leaves a bag of uncooked rice for me.',key:[['ผี','ผ'],['ฝาก','ฝ'],['ถุง','ถ ฐ'],['ข้าว','ข ฃ'],['สาร','ส ศ ษ'],['ให้','ห'],['ฉัน','ฉ']],tip:'All three S letters (ส, ศ, ษ) are high class. ฐ goes with ถ, and ฃ (no longer used) goes with ข.'}};
const mneHtml=cl=>{const m=MNE[cl];return m?`<div class="rule cl-${cl}"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;align-items:flex-start"><div><b class="th" style="font-size:1.35rem;line-height:1.7">${m.th}</b><div style="font-weight:600">${m.rom}</div><div class="wa">${m.en}</div></div><button class="btn ic" data-a="spkw" data-v="${m.th}" aria-label="Play ${cl} class mnemonic">&#9835;</button></div><div class="row" style="margin:10px 0">${m.key.map(([w,c])=>`<span style="background:var(--sf);border-radius:12px;padding:4px 10px;text-align:center"><span class="th">${w}</span><br><b class="th" style="font-size:1.2rem">${c}</b></span>`).join('')}</div><div>${m.tip}</div></div>`:''};
const RT=[['con','Consonants'],['vow','Vowels'],['mat','Tone matrix'],['mp','Minimal pairs'],['rul','Rules']];
function runRef(){
$('#r-seg').innerHTML=RT.map(([k,l])=>`<button role="tab" aria-selected="${k===rTab}" data-a="rtab" data-v="${k}">${l}</button>`).join('');
let h='';
if(rTab==='con'){
const q=rQ.toLowerCase(),L=CONS.filter(c=>!q||c.c===rQ||c.n.toLowerCase().includes(q)||c.m.toLowerCase().includes(q)||c.cl===q);
h=`<input type="search" id="r-q" placeholder="Search a letter, name, meaning or class" value="${esc(rQ)}" style="margin-bottom:14px">`;
['mid','high','low'].forEach(cl=>{const l=L.filter(c=>c.cl===cl);if(l.length)h+=`<h3 style="margin:16px 0 8px" class="cl-${cl} cut">${cl[0].toUpperCase()+cl.slice(1)} class · ${l.length}</h3>${mneHtml(cl)}<div class="grid">${l.map(c=>`<button class="tile cl-${cl}" data-a="spkw" data-v="${c.c}"><span class="g">${c.c}</span><span><b>${c.n}</b><small>${c.i||'–'} initial · ${c.f==='-'?'no':c.f} final · ${c.m}</small></span></button>`).join('')}</div>`});
if(!L.length)h+='<div class="empty">No match.</div>'}
if(rTab==='vow'){
h=`<p class="sub">Shown on ก. Tap to hear. Short vowels in a closed-off syllable make it dead; long ones keep it live.</p>`;
[0,1].forEach(n=>{h+=`<h3 style="margin:16px 0 8px" class="cut" style="--c:var(--t-${n?'low':'falling'})">${n?'Long':'Short'} vowels</h3><div class="grid">${VT.filter(v=>v[2]===n&&v[1]!=='ว').map(v=>{const g=v[0]+'ก'+v[1];return`<button class="tile ${n?'t-low':'t-falling'}" data-a="spkw" data-v="${g}"><span class="g">${g}</span><span><b>${v[3]}</b><small>${n?'long':'short'}</small></span></button>`}).join('')}</div>`})}
if(rTab==='mat'){
const cols=[['Live',0,'',1,0],['Dead short',0,'',0,0],['Dead long',0,'',0,1],['Ek ่',0,'่'],['Tho ้',0,'้'],['Tri ๊',0,'๊'],['Chattawa ๋',0,'๋']];
h=`<div class="card sc"><table><thead><tr><th class="l">Class</th>${cols.map(c=>`<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${['mid','high','low'].map(cl=>`<tr><td class="l cut cl-${cl}">${cl}</td>${cols.map(c=>{if(c[2]&&'๊๋'.includes(c[2])&&cl!=='mid')return'<td>—</td>';if(!c[2]&&cl!=='low'&&c[4])return'<td>—</td>';const t=toneOf(cl,c[2],!!c[3],c[4]);return`<td class="t-${t} cut">${T[t][0]} ${T[t][1]}</td>`}).join('')}</tr>`).join('')}</tbody></table></div><p class="sub" style="margin-top:12px">Dead short and dead long only differ for low class. Tri and Chattawa appear almost only on mid-class letters.</p><div class="grid" style="margin-top:12px">${TK.map(t=>`<div class="card t-${t}"><b class="cut">${T[t][0]} ${T[t][1]} <span class="th">${T[t][2]}</span></b>${contour([t])}</div>`).join('')}</div>`}
if(rTab==='rul'){
h=[['t-mid','Mid class mirrors the marks','Ek gives low, Tho gives falling, Tri gives high, Chattawa gives rising. No surprises.'],['t-falling','Low class jumps up','Ek gives falling and Tho gives high, one step above what mid class does.'],['t-high','Dead low-class syllables','Short vowel gives high, long vowel gives falling. Every other dead syllable is low.'],['t-rising','High class live syllables','No mark and a live ending gives rising. Think of หมา (dog) and ขา (leg).'],['t-low','Leading ห','ห before ม น ง ว ล ย ร ญ is silent and lifts the syllable to high class: หมา, หนาว, หวาน.'],['t-mid','Leading อ','อ before ย is silent and makes it mid class. Only four words: อยู่ อย่า อยาก อย่าง.'],['t-high','Live or dead','Live means a long vowel, ำ ไ ใ เา, or an ending of น ม ง ย ว. Dead means a short vowel alone or an ending of ก ด บ.']].map(r=>`<div class="rule ${r[0]}"><b>${r[1]}</b><br>${r[2]}</div>`).join('')}
if(rTab==='mp'){
h='<p class="sub">Same consonant and vowel, different tone. Only the pitch changes the meaning. Tap a word to hear it.</p>'+MP.map((g,gi)=>`<div class="card" style="margin-bottom:12px"><div class="row" style="justify-content:space-between;margin-bottom:10px"><b class="th" style="font-size:1.2rem">${g.map(x=>esc(x.w)).join(' · ')}</b><button class="btn sm" data-a="mpall" data-v="${gi}">Play all</button></div><div class="grid">${g.map(x=>`<button class="tile t-${x.t}" data-a="spkw" data-v="${esc(x.w)}"><span class="g">${esc(x.w)}</span><span><b>${esc(fr(x.s))}</b><small>${T[x.t][0]} ${T[x.t][1]} · ${esc(x.m)}</small></span></button>`).join('')}</div></div>`).join('')}
$('#r-body').innerHTML=h}
