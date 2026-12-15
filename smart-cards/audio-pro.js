(function(){
'use strict';
const base='../assets/media/sounds/';
const catalog={
'Click.mp3':'نقرة','select.mp3':'اختيار','startapp.mp3':'افتتاح','start-timer.mp3':'بدء المؤقت','countdown-beep.mp3':'عد تنازلي','long-beep.mp3':'انتهاء الوقت','clap.mp3':'تصفيق','win.mp3':'فوز',
'kingdom-sounds/battle-horn.mp3':'بوق الانطلاق','kingdom-sounds/perfect-score.mp3':'الدرجة الكاملة','kingdom-sounds/ai-beep.mp3':'تنبيه رقمي','kingdom-sounds/crown-ceremony.mp3':'مراسم التتويج','kingdom-sounds/button-hover.mp3':'مرور المؤشر','kingdom-sounds/achievement-unlock.mp3':'فتح إنجاز','kingdom-sounds/bonus-collect.mp3':'جمع المكافأة','kingdom-sounds/book-close.mp3':'إغلاق السؤال','kingdom-sounds/ancient-bell.mp3':'الجرس القديم','kingdom-sounds/epic-victory.mp3':'نصر ملحمي','kingdom-sounds/battle-victory.mp3':'انتصار جماعي','kingdom-sounds/crowd-cheer.mp3':'هتاف الجمهور'};
const events={
click:['الأزرار','',.22,1,300],
start:['انطلاق النشاط','kingdom-sounds/battle-horn.mp3',.65,3,500],
question:['انتقال السؤال','',.3,2,500],
scan:['تسجيل البطاقة','',.16,1,1500],
timer:['بدء المؤقت','start-timer.mp3',.4,2,350],
tick:['آخر خمس ثوانٍ','countdown-beep.mp3',.35,2,800],
timeout:['انتهاء الوقت','long-beep.mp3',.5,3,500],
reveal:['كشف الإجابة','kingdom-sounds/book-close.mp3',.5,3,400],
perfect:['درجة جماعية كاملة','kingdom-sounds/perfect-score.mp3',.65,4,500],
achievement:['تحقيق الهدف','kingdom-sounds/achievement-unlock.mp3',.6,4,500],
finish:['التتويج النهائي','kingdom-sounds/crown-ceremony.mp3',.75,5,500]};
const key='scAudioProV2';let prefs={volume:40,muted:false,map:{}};try{const p=JSON.parse(localStorage.getItem(key)||'null');if(p&&typeof p==='object'){prefs.volume=Math.max(0,Math.min(100,Number(p.volume)||0));prefs.muted=!!p.muted;for(const k of Object.keys(events)){const v=p.map?.[k];if(v===''||Object.hasOwn(catalog,v))prefs.map[k]=v}}}catch{}
let active=null,priority=0,serial=0,limitTimer=null,session=false;const last={},pool=new Map();const byId=id=>document.getElementById(id);
function save(){try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}}
function stop(){serial++;clearTimeout(limitTimer);for(const x of pool.values()){try{x.pause();x.currentTime=0}catch{}}active=null;priority=0}
function source(k){return prefs.map[k]??events[k]?.[1]}
function get(path){if(!pool.has(path)){const x=new Audio(base+path);x.preload='auto';x.setAttribute('playsinline','');pool.set(path,x)}return pool.get(path)}
function play(k,preview=false){const e=events[k],path=source(k);if(document.hidden||(!preview&&!session)||!e||!path||prefs.muted||prefs.volume===0||(!preview&&byId('sound')?.checked===false))return Promise.resolve(false);const now=Date.now();if(!preview&&(now-(last[k]||0)<e[4]||active&&priority>e[3]))return Promise.resolve(false);if(!preview&&active&&priority===e[3]&&k==='scan')return Promise.resolve(false);last[k]=now;stop();const token=serial;let x;try{x=get(path);active=x;priority=preview?6:e[3];x.volume=Math.min(1,prefs.volume/100*e[2]);x.currentTime=0;const clear=()=>{if(serial===token){active=null;priority=0}};x.onended=clear;x.onerror=clear;limitTimer=setTimeout(()=>{if(serial===token)stop()},preview?6000:k==='finish'?5000:k==='start'?2200:k==='achievement'||k==='perfect'?2500:900);return Promise.resolve(x.play()).then(()=>{if(serial!==token&&active!==x){x.pause();return false}return serial===token}).catch(()=>{clear();return false})}catch{active=null;priority=0;return Promise.resolve(false)}}
function preload(){}
function init(){const root=byId('audioSettings');if(!root)return;const volume=byId('audioVolume'),mute=byId('audioMute'),status=byId('audioStatus');volume.value=prefs.volume;byId('audioVolumeValue').textContent=prefs.volume+'%';mute.checked=prefs.muted;if(byId('sound'))byId('sound').checked=!prefs.muted;volume.oninput=()=>{prefs.volume=Number(volume.value);byId('audioVolumeValue').textContent=prefs.volume+'%';if(active){stop()}save()};mute.onchange=()=>{prefs.muted=mute.checked;if(byId('sound'))byId('sound').checked=!prefs.muted;if(prefs.muted)stop();save()};if(byId('sound'))byId('sound').onchange=()=>{prefs.muted=!byId('sound').checked;mute.checked=prefs.muted;if(prefs.muted)stop();save()};const list=byId('audioEvents');list.replaceChildren();for(const [k,e] of Object.entries(events)){const row=document.createElement('div');row.className='audioRow';const label=document.createElement('label');label.textContent=e[0];const select=document.createElement('select');for(const [p,n] of [['','بدون صوت'],...Object.entries(catalog)]){const o=document.createElement('option');o.value=p;o.textContent=n+(p.startsWith('kingdom')?' · المملكة':'');select.append(o)}select.value=source(k);select.onchange=()=>{prefs.map[k]=select.value;save()};label.append(select);const btn=document.createElement('button');btn.className='secondary';btn.textContent='▶ معاينة';btn.dataset.audioPreview='1';btn.onclick=async()=>{status.textContent=await play(k,true)?'يتم تشغيل المعاينة':'تعذر التشغيل أو الصوت مكتوم';};row.append(label,btn);list.append(row)}byId('audioReset').onclick=()=>{stop();prefs={volume:40,muted:false,map:{}};save();init()};byId('audioStop').onclick=()=>{stop();status.textContent='تم إيقاف الصوت'};}
window.SCAudio={play,stop,preload,init,begin(){stop();session=true},end(){session=false;stop()},isActive(){return session}};
document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(e.isTrusted&&session&&b?.closest('#play')&&!b.disabled&&!['next','close','back'].includes(b.id))play('click')},true);
window.addEventListener('pagehide',()=>window.SCAudio.end());window.addEventListener('blur',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
})();