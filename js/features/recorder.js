const mic={on:false,last:null,stop:null};
function acPitch(buf,sr){
let e=0;for(let i=0;i<buf.length;i++)e+=buf[i]*buf[i];
if(Math.sqrt(e/buf.length)<.012)return 0;
const lo=Math.floor(sr/450),hi=Math.min(Math.floor(sr/70),buf.length-1025),W=1024,r=new Float32Array(hi+2);let mx=0;
for(let L=lo;L<=hi;L++){let s=0,e1=0,e2=0;for(let i=0;i<W;i++){const a=buf[i],b=buf[i+L];s+=a*b;e1+=a*a;e2+=b*b}r[L]=s/Math.sqrt(e1*e2+1e-9);if(r[L]>mx)mx=r[L]}
if(mx<.8)return 0;
for(let L=lo+1;L<hi;L++)if(r[L]>=.9*mx&&r[L]>=r[L-1]&&r[L]>=r[L+1])return sr/L;
return 0}
function pitchCurve(p){
const a=p.findIndex(f=>f>0);let b=-1;p.forEach((f,i)=>{if(f>0)b=i});
if(a<0||b-a<5)return null;
const seg=p.slice(a,b+1),fl=seg.map((f,i)=>{if(f>0)return f;let l=i-1,r=i+1;while(l>=0&&!(seg[l]>0))l--;while(r<seg.length&&!(seg[r]>0))r++;return seg[l]+(seg[r]-seg[l])*(i-l)/(r-l)});
const md=fl.map((f,i)=>[fl[i-1]||f,f,fl[i+1]||f].sort((x,y)=>x-y)[1]),st=md.map(f=>12*Math.log2(f/100)),out=[];
for(let i=0;i<20;i++){const q=i/19*(st.length-1),i0=Math.floor(q),i1=Math.min(st.length-1,i0+1);out.push(st[i0]+(st[i1]-st[i0])*(q-i0))}
return out}
function matchScore(st,tone){
const c=T[tone][3],mn=Math.min(...st),mx=Math.max(...st),sp=mx-mn;
if(tone==='mid')return{sc:Math.round(Math.max(0,100-Math.max(0,sp-2)*14)),mn,mx,sp};
const tg=st.map((_,i)=>{const q=i/19*4,i0=Math.floor(q),i1=Math.min(4,i0+1);return c[i0]+(c[i1]-c[i0])*(q-i0)});
const ma=st.reduce((x,y)=>x+y,0)/20,mb=tg.reduce((x,y)=>x+y,0)/20;
let n=0,da=0,db=0;st.forEach((x,i)=>{n+=(x-ma)*(tg[i]-mb);da+=(x-ma)**2;db+=(tg[i]-mb)**2});
const r=n/Math.sqrt(da*db+1e-9);
return{sc:Math.round(Math.max(0,r)*100*(sp<2?.5:1)),mn,mx,sp}}
function recHtml(s){
const m=mic.last;if(!m||m.k!==sel||m.txt!==s.txt)return'';
if(!m.st)return'<div class="wa" style="margin-top:10px">No clear voice detected. Speak closer to the microphone and try again.</div>';
const c=T[s.tone][3],lo=Math.min(...c),hi=Math.max(...c),sc=m.m;
const vs=hi-lo<.05?m.st.map(x=>.5+Math.max(-.5,Math.min(.5,(x-(sc.mn+sc.mx)/2)/12))):m.st.map(x=>sc.sp>0?lo+(x-sc.mn)/sc.sp*(hi-lo):.5);
const pts=vs.map((v,i)=>`${i?'L':'M'}${40+i/19*84} ${20+(1-v)*100}`).join('');
const svg=contour([s.tone]).replace('</svg>',`<path d="${pts}" fill="none" stroke="var(--tx)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
const msg=sc.sc>=75?'Great match':sc.sc>=50?'Close, make the pitch movement clearer':'Try again and follow the target shape';
return`<div class="row" style="margin-top:12px;align-items:flex-start"><div style="width:200px;max-width:100%">${svg}</div><div><b style="font-size:1.4rem">${sc.sc}% match</b><div class="wa">${msg}. The colored line is the target tone, the plain line is your voice.</div></div></div>`}
async function recStart(){
if(mic.on){mic.stop&&mic.stop();return}
const s=flat[sel];if(!s)return;
if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia))return toast('Microphone needs https or localhost');
let stream;
try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch{return toast('Microphone permission was denied')}
const ctx=new(window.AudioContext||window.webkitAudioContext)(),an=ctx.createAnalyser();an.fftSize=2048;
ctx.createMediaStreamSource(stream).connect(an);
const buf=new Float32Array(an.fftSize),pts=[],t0=performance.now(),k=sel,tone=s.tone,txt=s.txt;
mic.on=true;view();
const fin=()=>{if(!mic.on)return;mic.on=false;clearInterval(iv);stream.getTracks().forEach(t=>t.stop());ctx.close();const st=pitchCurve(pts);mic.last={k,txt,st,m:st?matchScore(st,tone):null};view()};
const iv=setInterval(()=>{an.getFloatTimeDomainData(buf);pts.push(acPitch(buf,ctx.sampleRate));if(performance.now()-t0>2600)fin()},30);
mic.stop=fin}
