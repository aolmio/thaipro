const WS="กา,crow;กบ,frog;ไก่,chicken;เก้า,nine;โต๊ะ,table;ตั๋ว,ticket;ขา,leg;สิบ,ten;สี่,four;ห้า,five;มา,come;รัก,love;พูด,speak;พี่,older sibling;ม้า,horse;คน,person;กิน,eat;ไป,go;ใจ,heart;ข้าว,rice;น้ำ,water;หมา,dog;หวาน,sweet;บ้าน,house;เด็ก,child;ดี,good;ใหม่,new;ร้อน,hot;เย็น,cool;ไทย,Thai;แมว,cat;ปลา,fish;เสือ,tiger;หนาว,cold;ถูก,cheap;แพง,expensive;สวย,pretty;ลูก,offspring;เขา,he or she;เรา,we;ครู,teacher;ตรง,straight;อยู่,stay;ยาก,difficult;ง่าย,easy";
const LEX={};
WS.split(';').forEach(r=>{const[w,m]=r.split(',');LEX[w]={m,a:[]}});
const DM=new Map();
let REV={},SENT=null;
function buildRev(){
REV={};SENT=null;
const add=(th,v)=>[v.m,...(v.a||[])].forEach(e=>{const k=String(e).toLowerCase().replace(/^to /,'').trim();if(k&&!REV[k])REV[k]=th});
Object.entries(LEX).forEach(([th,v])=>add(th,v));
DM.forEach((v,th)=>{if(th.length<=8)add(th,v)})}
buildRev();
const EX=['สวัสดี','ทะเล','คนกินข้าว','ฉันรักเธอ','สบายดี','หนังสือ','ครอบครัว','อยู่ไหน'];
const EXS=[['Hello','สวัสดี','en'],['Thank you','ขอบคุณ','en'],['How much?','เท่าไหร่','en'],['Where is the bathroom?','ห้องน้ำอยู่ที่ไหน','en'],['Delicious','อร่อย','en'],['I do not understand','ไม่เข้าใจ','en'],['Not spicy please','ไม่เผ็ด','en'],['I love you','ฉันรักคุณ','en'],['Gracias','ขอบคุณ','es'],['Bonjour','สวัสดี','fr'],['你好','สวัสดี','zh-CN'],['こんにちは','สวัสดี','ja']];
const PB={},PBR={};
EXS.forEach(([q,t,l])=>{PB[nrm(q)]={th:t,src:l};if(l==='en'&&!PBR[t])PBR[t]=q});
const VIA={thai:'Thai input',phrasebook:'Built-in phrasebook',saved:'Saved on this device',device:'On-device translator',online:'Online translation',wordbyword:'Offline word-by-word (approximate)',history:'From history'};
const langName=c=>{try{return new Intl.DisplayNames(['en'],{type:'language'}).of(c)}catch{return c}};
const thN=s=>(s.match(/[ก-๎]/g)||[]).length;
const lt=s=>(s.match(/\p{L}/gu)||[]).length;
const isTh=s=>{const n=thN(s);return n>0&&n>=lt(s)*.5};
