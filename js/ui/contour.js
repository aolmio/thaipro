const DA={mid:'',low:'12 7',falling:'2 8',high:'16 5 3 5',rising:'6 6'};
const smooth=p=>{let d=`M${p[0][0]} ${p[0][1]}`;for(let i=1;i<p.length-1;i++)d+=`Q${p[i][0]} ${p[i][1]} ${(p[i][0]+p[i+1][0])/2} ${(p[i][1]+p[i+1][1])/2}`;const l=p[p.length-1];return d+`L${l[0]} ${l[1]}`};
function contour(tones,sel){
const W=tones.length*112+30,H=140;
let s=`<svg viewBox="0 0 ${W} ${H}"${tones.length>8?` style="min-width:${tones.length*64}px"`:''} role="img" aria-label="Pitch contour: ${tones.map(t=>T[t][0]).join(', ')}">`;
[['H',20],['M',70],['L',120]].forEach(([l,y])=>s+=`<line x1="26" x2="${W-4}" y1="${y}" y2="${y}" stroke="var(--ln)" stroke-dasharray="3 5"/><text x="4" y="${y+4}" fill="var(--mu)" font-size="11">${l}</text>`);
tones.forEach((t,k)=>{const x0=40+k*112,p=T[t][3].map((v,i)=>[x0+i*21,20+(1-v)*100]),top=Math.max(14,Math.min(...p.map(q=>q[1]))-8);
s+=`<g class="t-${t}" opacity="${sel==null||sel===k?1:.3}"><path d="${smooth(p)}" fill="none" stroke="var(--c)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"${CB&&DA[t]?` stroke-dasharray="${DA[t]}"`:''}/><circle cx="${p[4][0]}" cy="${p[4][1]}" r="6" fill="var(--c)"/><text x="${x0+42}" y="${top}" text-anchor="middle" fill="var(--c)" font-size="15" font-weight="800">${T[t][1]}</text></g>`});
return s+'</svg>'}
