function speakList(L){
if(!L.length||!('speechSynthesis' in window))return toast('Speech is not available in this browser');
const syn=speechSynthesis,go=()=>{const vs=syn.getVoices().filter(v=>/^th/i.test(v.lang));if(!vs.length)return toast('No Thai voice installed on this device');syn.cancel();const vo=vs.find(x=>/Narisa|Kanya|Google/.test(x.name))||vs[0];L.forEach(t=>{const u=new SpeechSynthesisUtterance(t);u.lang='th-TH';u.voice=vo;u.rate=RATE;syn.speak(u)})};
syn.getVoices().length?go():syn.addEventListener('voiceschanged',go,{once:true})}
const spk=t=>{if(t)speakList([t])};
let tt;function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)}
