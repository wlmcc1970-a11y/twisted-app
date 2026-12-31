/* TOUCH LOG: off for everyone unless the word touchlog is typed in Search. Writes down what each touch did, on this phone only. Sends nothing, saves nothing, and is gone when the app is closed. */
(function(){
  if(window.__touchlog)return;window.__touchlog=1;
  var L=[],cur=null,trail=[],now=function(){return Math.round(performance.now())},CK='.welcome-card,button,a,[role=button],[onclick]';
  function name(t){var b=t&&t.closest&&t.closest(CK);if(!b)return '(not a button) '+(t&&t.tagName||'')+'.'+String(t&&t.className&&t.className.baseVal===undefined&&t.className||'').slice(0,18);
    var w=b.querySelector&&b.querySelector('.wc-title');return (w?w.textContent:(b.getAttribute('aria-label')||b.textContent||b.id||b.tagName)).trim().replace(/\s+/g,' ').slice(0,20)}
  function page(){var p=document.querySelector('.panel.active');var m=document.querySelector('.modal-overlay.open,#combat-modal.open,#lk-sheet');return (p?p.id.replace('panel-',''):'?')+(m?'+'+(m.id||'window'):'')}
  function speed(){var n=performance.now(),a=trail.filter(function(h){return n-h[0]<130});return a.length<2?0:Math.abs(a[a.length-1][1]-a[0][1])/Math.max(16,n-a[0][0])}
  addEventListener('scroll',function(e){if(e.target!==document)return;trail.push([performance.now(),scrollY]);if(trail.length>14)trail.shift()},{passive:true,capture:true});
  function mine(e){return e.target&&e.target.closest&&e.target.closest('#tapck')}
  function o(t,f){addEventListener(t,function(e){if(!mine(e))f(e)},{passive:true,capture:true})}
  o('touchstart',function(e){var p=e.touches[0];if(cur&&!cur.end)cur.ev+=' second-finger';
    cur={n:L.length+1,on:name(e.target),x:p.clientX,y:p.clientY,Y:scrollY,v:speed(),since:trail.length?Math.round(performance.now()-trail[trail.length-1][0]):-1,t:performance.now(),late:Math.round(performance.now()-e.timeStamp),r:Math.round(p.radiusX||0),from:page(),mv:0,ev:'',press:0,click:'',up:0,open:0};
    var c=cur;L.push(c);if(L.length>40)L.shift();
    [90,250,500,900,1500,2500].forEach(function(ms,i){setTimeout(function(){if(document.querySelector('.tw-down'))c.press=1;if(!c.open&&page()!==c.from)c.open=Math.round(performance.now()-c.t);if(i===5){c.done=1;draw()}},ms)})});
  o('touchmove',function(e){if(!cur)return;var p=e.touches[0];cur.mv=Math.max(cur.mv,Math.round(Math.hypot(p.clientX-cur.x,p.clientY-cur.y)))});
  o('touchend',function(e){if(!cur)return;var p=e.changedTouches[0];cur.mv=Math.max(cur.mv,Math.round(Math.hypot(p.clientX-cur.x,p.clientY-cur.y)));cur.up=Math.round(performance.now()-cur.t);cur.end=1;cur.dY=Math.round(scrollY-cur.Y)});
  ['touchcancel','pointercancel','contextmenu'].forEach(function(t){o(t,function(){if(cur)cur.ev+=' '+t})});
  o('click',function(e){if(cur&&performance.now()-cur.t<2500){cur.click+=(cur.click?', ':'')+(e.isTrusted?'phone':'app')+' '+Math.round(performance.now()-cur.t)+' on '+name(e.target)}});
  function row(c){var card=c.on.indexOf('(not')!==0,mov=c.mv>25,ok=!!c.click;
    return '<div style="border-top:1px solid #777;padding:5px 0;color:'+(ok?'#bfe8b0':mov?'#ccc':'#ffb3a0')+'"><b>'+c.n+'. '+c.on.replace(/</g,'')+' '+(ok?'TAP':mov?'scroll':'NO TAP')+'</b><br>held '+c.up+' moved '+c.mv+' size '+c.r+' at '+Math.round(c.x)+','+Math.round(c.y)+' page '+Math.round(c.Y)+(c.dY?' slid '+c.dY:'')+'<br>speed '+c.v.toFixed(2)+' still for '+c.since+' late '+c.late+' dark '+(c.press?'yes':'no')+' opened by '+(c.open||'no')+'<br>click: '+(c.click||'none')+(c.ev?' |'+c.ev:'')+'</div>'}
  var box,open=false;
  function draw(){if(!box)return;var b=box.firstChild,p=box.lastChild,taps=L.filter(function(c){return c.click||c.mv<=25});b.textContent=(open?'Hide list':'Show list')+' ('+taps.length+')';
    p.style.display=open?'block':'none';if(open)p.innerHTML='<div>Twisted '+(window.APP_VERSION||(typeof APP_VERSION!=='undefined'?APP_VERSION:'?'))+' · '+innerWidth+'x'+innerHeight+' · '+(/PWAShell/.test(navigator.userAgent)?'iPhone app':/iPhone/.test(navigator.userAgent)?'iPhone browser':matchMedia('(display-mode: browser)').matches?'Android browser':'Android app')+' · newest first</div>'+taps.slice(-8).reverse().map(row).join('')}
  (function(){box=document.createElement('div');box.id='tapck';box.innerHTML='<button type="button" style="position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 6px);z-index:2147483646;font:700 16px/1 sans-serif;min-height:44px;padding:0 16px;border-radius:22px;border:2px solid #fff;background:#123;color:#fff"></button><div style="display:none;position:fixed;left:6px;right:6px;top:calc(env(safe-area-inset-top,0px) + 56px);bottom:6px;overflow:auto;z-index:2147483645;background:#101418;color:#fff;font:14px/1.35 sans-serif;padding:8px;border-radius:8px"></div>';
    document.body.appendChild(box);box.firstChild.onclick=function(){open=!open;draw()};draw()})();
})();
