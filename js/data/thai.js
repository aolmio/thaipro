const CR="ก|Kor Kai|m|g|k|Chicken;ข|Khor Khai|h|kh|k|Egg;ฃ|Khor Khuat|h|kh|k|Bottle;ค|Khor Khwai|l|kh|k|Buffalo;ฅ|Khor Khon|l|kh|k|Person;ฆ|Khor Rakhang|l|kh|k|Bell;ง|Ngor Ngu|l|ng|ng|Snake;จ|Jor Jan|m|j|t|Plate;ฉ|Chor Ching|h|ch|-|Cymbal;ช|Chor Chang|l|ch|t|Elephant;ซ|Sor So|l|s|t|Chain;ฌ|Chor Choe|l|ch|-|Tree;ญ|Yor Ying|l|y|n|Woman;ฎ|Dor Chada|m|d|t|Headdress;ฏ|Tor Patak|m|t|t|Goad;ฐ|Thor Than|h|th|t|Pedestal;ฑ|Thor Montho|l|th|t|Montho;ฒ|Thor Phuthao|l|th|t|Elder;ณ|Nor Nen|l|n|n|Novice monk;ด|Dor Dek|m|d|t|Child;ต|Tor Tao|m|t|t|Turtle;ถ|Thor Thung|h|th|t|Sack;ท|Thor Thahan|l|th|t|Soldier;ธ|Thor Thong|l|th|t|Flag;น|Nor Nu|l|n|n|Mouse;บ|Bor Baimai|m|b|p|Leaf;ป|Por Pla|m|p|p|Fish;ผ|Phor Phueng|h|ph|-|Bee;ฝ|For Fa|h|f|-|Lid;พ|Phor Phan|l|ph|p|Tray;ฟ|For Fan|l|f|p|Tooth;ภ|Phor Samphao|l|ph|p|Junk ship;ม|Mor Ma|l|m|m|Horse;ย|Yor Yak|l|y|y|Giant;ร|Ror Ruea|l|r|n|Boat;ล|Lor Ling|l|l|n|Monkey;ว|Wor Waen|l|w|w|Ring;ศ|Sor Sala|h|s|t|Pavilion;ษ|Sor Ruesi|h|s|t|Hermit;ส|Sor Suea|h|s|t|Tiger;ห|Hor Hip|h|h|-|Chest;ฬ|Lor Chula|l|l|n|Kite;อ|Or Ang|m|-|-|Basin;ฮ|Hor Nokhuk|l|h|-|Owl";
const CLN={m:'mid',h:'high',l:'low'};
const CONS=CR.split(';').map(r=>{const p=r.split('|');return{c:p[0],n:p[1],cl:CLN[p[2]],i:p[3]==='-'?'':p[3],f:p[4],m:p[5]}});
const CM=Object.fromEntries(CONS.map(c=>[c.c,c]));
const T={mid:['Mid','—','สามัญ',[.5,.5,.5,.5,.5]],low:['Low','ˋ','เอก',[.42,.36,.3,.26,.24]],falling:['Falling','ˆ','โท',[.72,.9,.85,.55,.2]],high:['High','ˊ','ตรี',[.5,.62,.75,.88,.92]],rising:['Rising','ˇ','จัตวา',[.36,.24,.2,.4,.82]]};
const TK=Object.keys(T);
const MK={'่':'Mai Ek','้':'Mai Tho','๊':'Mai Tri','๋':'Mai Chattawa'};
const VT=[['เ','ียะ',0,'ia'],['เ','ีย',1,'ia'],['เ','ือะ',0,'uea'],['เ','ือ',1,'uea'],['เ','าะ',0,'o','ɔ'],['เ','า',1,'ao'],['เ','ะ',0,'e'],['เ','็',0,'e'],['เ','ิ',0,'oe'],['เ','อ',1,'oe'],['เ','',1,'e'],['แ','ะ',0,'ae'],['แ','็',0,'ae'],['แ','',1,'ae'],['โ','ะ',0,'o','o'],['โ','',1,'o','o'],['ไ','',1,'ai'],['ใ','',1,'ai'],['','ัว',1,'ua'],['','ัย',0,'ai'],['','ะ',0,'a'],['','ั',0,'a'],['','า',1,'aa'],['','ำ',0,'am'],['','ิ',0,'i'],['','ี',1,'ii'],['','ึ',0,'ue'],['','ือ',1,'ue'],['','ื',1,'ue'],['','ุ',0,'u'],['','ู',1,'uu'],['','็อ',1,'o','ɔ'],['','อ',1,'o','ɔ'],['','ว',1,'ua']];
const VM=/[ะาำัิีึืุู็่้๊๋]/,LV='เแโใไ';
const toneOf=(cl,mk,live,len)=>{
if(mk){if(mk==='๊')return'high';if(mk==='๋')return'rising';if(mk==='่')return cl==='low'?'falling':'low';return cl==='low'?'high':'falling'}
if(live)return cl==='high'?'rising':'mid';
return cl==='low'?(len?'falling':'high'):'low'};
const ruleText=(cl,mk,live,len,tone)=>mk?`${cl} class + ${MK[mk]} → ${T[tone][0]}`:live?`${cl} class + live syllable → ${T[tone][0]}`:`${cl} class + dead syllable${cl==='low'?` + ${len?'long':'short'} vowel`:''} → ${T[tone][0]}`;
const CLP=new Set(['กร','กล','กว','ขร','ขล','ขว','คร','คล','คว','ตร','ปร','ปล','พร','พล','ผล','ฟร','ฟล']);
const EXC={'ก็':{txt:'ก็',init:'ก',ir:'g',cl:'mid',why:'Irregular: ็ on a bare consonant reads as a long o and takes a falling tone',mk:'',vr:'o',vq:'ɔ',len:1,fin:'',fm:'',live:true,tone:'falling',rom:'go',lead:'',irr:true}};
function syl(w,i,prev){
const st=i;
for(const k in EXC)if(w.startsWith(k,i))return{...EXC[k],end:i+k.length};
let lead='';
if(LV.includes(w[i])){lead=w[i];i++}
const a=w[i],A=CM[a];if(!A)return null;
let init=a,cl=A.cl,ir=A.i,why='',j=i+1,han=false;
const b=w[j],n=w[j+1],B=CM[b],ok3=!n||n==='อ'||VM.test(n)||(CM[n]&&!w[j+2]);
if(b==='ร'&&n==='ร'){han=true;j+=2;why='รร (ro han) reads as a short a'}
else if(a==='ห'&&B&&'งญนมยรลว'.includes(b)&&(!n||VM.test(n)||CM[n]||LV.includes(n))){cl='high';init=a+b;ir=B.i;why='Leading ห is silent and lifts the low sonorant to high class';j++}
else if(a==='อ'&&b==='ย'&&/[ูา่้]/.test(n||'')){cl='mid';init='อย';ir='y';why='Leading อ is silent and makes ย mid class';j++}
else if('ทสศจซ'.includes(a)&&b==='ร'&&ok3){init=a+b;ir=a==='จ'?'j':'s';why='ร is silent after '+a;j++}
else if(b&&CLP.has(a+b)&&(b!=='ว'||/[า่้ั]/.test(n||''))&&ok3){init=a+b;ir=A.i+B.i;why='Cluster: the first letter sets the class';j++}
if(prev&&prev.inh&&prev.cl!=='low'&&A.cl==='low'&&init===a&&'งญนมยรลว'.includes(a)&&!han){cl=prev.cl;why='Takes '+prev.cl+' class from the unwritten vowel after '+prev.init}
let rest=w.slice(j),mk='';
const mi=rest.search(/[่้๊๋]/);
if(mi>=0&&mi<=3&&/^[ัิีึืุู็]*$/.test(rest.slice(0,mi))){mk=rest[mi];rest=rest.slice(0,mi)+rest.slice(mi+1)}
const v=han?[lead,'',0,'a']:(VT.find(x=>x[0]===lead&&rest.startsWith(x[1])&&!(x[1]==='ว'&&VM.test(rest[1]||'')))||[lead,'',0,'']);
let k=v[1].length;const r2=rest.slice(k),rt=r2.replace(/[ๆฯ]+/g,'');let fin='',vfin='';
if(r2&&CM[r2[0]]&&CM[r2[0]].f!=='-'&&(!r2[1]||!VM.test(r2[1]))&&!(!v[3]&&rt.length>=2)){fin=r2[0];k++}
else if(han)vfin='n';
let fm=fin?CM[fin].f:vfin;
if('ไใ'.includes(lead)&&fm==='y')fm='';
let vr=v[3]||(fin?'o':'a');
if(lead==='เ'&&v[3]==='e'&&v[1]===''&&fin==='ย'){vr='oei';fm=''}
const stop=/^[ktp]$/.test(fm),live=!stop&&(fm!==''||v[2]===1||vr==='am'||vr==='ai'||vr==='oei');
const vq=vr==='aa'?'a':vr==='ii'?'i':vr==='uu'?'u':(vr==='o'&&v[4]==='ɔ')?'ɔ':vr;
const end=Math.max(j+k+(mk?1:0),st+1);
return{txt:w.slice(st,end),end,cl,init,ir,why,mk,vr,vq,len:v[2],fin:fin||(vfin?'รร':''),fm,live,tone:toneOf(cl,mk,live,v[2]),rom:ir+vr+fm,lead,inh:!v[3]&&!fin&&!lead&&!mk&&!han}}
const SEG=window.Intl&&Intl.Segmenter?new Intl.Segmenter('th',{granularity:'word'}):null;
const silent=s=>s.replace(/(?:ทร|ตร|ษณ|รย|ริย)์/g,'').replace(/[ก-ฮ][ัิีึืุู]*์/g,'');
function parse(text){
const seg=SEG?[...SEG.segment(text)].map(x=>x.segment):text.split(/(\s+)/);
const out=[];
for(const w0 of seg){
if(!/[฀-๿]/.test(w0)){if(w0.trim())out.push({x:w0});continue}
const w=silent(w0),sy=[];let i=0;
while(i<w.length){const s=syl(w,i,sy[sy.length-1]);if(!s){i++;continue}sy.push(s);i=s.end}
if(sy.length)out.push(w!==w0?{sy,w,o:w0}:{sy,w})}
return out}
let ROMS=store.get('ttm.rom','simple'),CB=store.get('ttm.cb',false),RATE=Number(store.get('ttm.rate',.85))||.85,deferred=null;
const DIA={mid:'',low:'̀',falling:'̂',high:'́',rising:'̌'};
const VQ={a:[['a','aː'],['a','aa'],'a'],i:[['i','iː'],['i','ii'],'i'],u:[['u','uː'],['u','uu'],'u'],ue:[['ɯ','ɯː'],['ʉ','ʉʉ'],'ue'],e:[['e','eː'],['e','ee'],'e'],ae:[['ɛ','ɛː'],['ɛ','ɛɛ'],'ae'],oe:[['ɤ','ɤː'],['ɜ','ɜɜ'],'oe'],o:[['o','oː'],['o','oo'],'o'],'ɔ':[['ɔ','ɔː'],['ɔ','ɔɔ'],'o'],ia:[['ia','iːa'],['ia','iia'],'ia'],uea:[['ɯa','ɯːa'],['ʉa','ʉʉa'],'uea'],ua:[['ua','uːa'],['ua','uua'],'ua'],ao:[['aw','aw'],['ao','ao'],'ao'],ai:[['aj','aj'],['ai','ai'],'ai'],am:[['am','am'],['am','am'],'am'],oei:[['ɤːj','ɤːj'],['ɜɜi','ɜɜi'],'oei']};
const RMI={ipa:{g:'k',kh:'kʰ',ng:'ŋ',j:'tɕ',ch:'tɕʰ',y:'j',th:'tʰ',ph:'pʰ'},pai:{kh:'k',t:'dt',th:'t',p:'bp',ph:'p'},rtgs:{g:'k',j:'ch'}};
const RMF={ipa:{ng:'ŋ',w:'w',y:'j'},pai:{w:'o',y:'i'},rtgs:{w:'o',y:'i'}};
function fr(s){
if(ROMS==='simple'||!s.vq||!VQ[s.vq])return s.rom;
const ini=((s.ir||'').match(/kh|ng|ch|th|ph|[gjsydtnbpfmrlwh]/g)||[]).map(x=>RMI[ROMS][x]||x).join('');
const q=VQ[s.vq];let v=ROMS==='rtgs'?q[2]:q[ROMS==='ipa'?0:1][s.len?1:0];
const d=ROMS==='rtgs'?'':DIA[s.tone];
if(d)v=v.replace(/^./u,c=>c+d);
return ini+v+(s.fm?(RMF[ROMS][s.fm]||s.fm):'')}
const tn=sy=>sy.map(s=>T[s.tone][0]).join(' · ');
