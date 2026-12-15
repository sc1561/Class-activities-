(function(){'use strict';
const proto=HTMLMediaElement.prototype,nativePlay=proto.play,nativePause=proto.pause;let current=null,allowedUntil=0,leaving=false;
function halt(){if(current){try{nativePause.call(current);current.currentTime=0}catch{}current=null}document.querySelectorAll('audio').forEach(a=>{try{nativePause.call(a);a.currentTime=0}catch{}})}
function arm(e){if(!e.isTrusted)return;allowedUntil=Date.now()+1200}
document.addEventListener('pointerdown',arm,true);document.addEventListener('keydown',arm,true);document.addEventListener('click',arm,true);
proto.play=function(){if(this.tagName!=='AUDIO')return nativePlay.apply(this,arguments);if(leaving||document.hidden||Date.now()>allowedUntil)return Promise.resolve();if(current&&current!==this){try{nativePause.call(current);current.currentTime=0}catch{}}current=this;return nativePlay.apply(this,arguments)};
document.addEventListener('play',e=>{if(e.target.tagName!=='AUDIO')return;if(leaving||document.hidden||Date.now()>allowedUntil){nativePause.call(e.target);return}if(current&&current!==e.target)nativePause.call(current);current=e.target},true);
window.addEventListener('pagehide',()=>{leaving=true;allowedUntil=0;halt()});window.addEventListener('pageshow',()=>{leaving=false;allowedUntil=0;halt()});document.addEventListener('visibilitychange',()=>{if(document.hidden){allowedUntil=0;halt()}});window.addEventListener('blur',()=>{allowedUntil=0;halt()});
})();