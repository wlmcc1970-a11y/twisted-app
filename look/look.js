/* Shared helpers for the three looks. Visual layer only: it moves and dresses the app's own nodes.
   It never writes rules text, numbers, saves, sign-in or translate code. */
(function(){
var D=document,$=function(s,r){return (r||D).querySelector(s)},$$=function(s,r){return [].slice.call((r||D).querySelectorAll(s))};
var LK=window.LK={look:D.documentElement.getAttribute('data-look'),$:$,$$:$$};
var ART={"Bill Psyches":"bill_psyches","Nancy":"nancy","Feygin":"feygin","Dodger":"dodger","Ollyver":"ollyver","Sowerberry":"sowerberry","Ratcatcha":"ratcatcha","Shrike":"shrike","Nouveau":"nouveau","M'Dusa":"m_dusa","Launcelot":"launcelot","Nightingale":"nightingale","Tesla":"tesla","Gretel & Hansel":"gretel_and_hansel","Blacksmith":"blacksmith","Highwaywoman":"highwaywoman","Lancer":"lancer","Flower Seller":"flower_seller","Teacher":"teacher","Gamekeeper":"gamekeeper","Sailor":"sailor","Miner":"miner","Carter":"carter","Agatha":"agatha","Hercule":"hercule","Indigo Ford":"indigo_ford","Horace De Havilland":"horace_de_havilland","Avatar of Set":"avatar_of_set","Guardian Dervish":"guardian_dervish","Guardian Hunter":"guardian_hunter","Hound of Set":"hound_of_set","Overseer of Hounds":"overseer_of_hounds","Rotten Mummy":"rotten_mummy","Scarab Mummy":"scarab_mummy"};
LK.fig=function(n){return ART[n]?'look/art/fig/'+ART[n]+'.webp':''};
var el=LK.el=function(t,c,h){var e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
/* the old gold is written into hundreds of style attributes: take out color and type, keep layout */
var OLD=/212,\s*184,\s*74|--brass|--parch|--copper|--rust|--green|--iron|26,\s*18,\s*8|Josefin|Cinzel|Fell|107,|200,160,60|61,170,133|220,56,56|154, 143|#9a8f7a|255,255,255,\.35/;
var SEEN=new WeakMap(),TEXT=['color','font-family','font-size','letter-spacing','text-shadow','text-transform','accent-color','opacity'];
var TIER={'160, 160, 160':'1','100, 170, 100':'2','80, 130, 200':'3','200, 160, 60':'4'};
/* The old skin's colors are written into the pages by hand. Meaning is kept as a class (red, green, tier, button), the color itself goes. Layout and show/hide are never touched. */
LK.strip=function(root){if(!root)return;$$('[style]',root).forEach(function(e){
  var a=e.getAttribute('style');if(SEEN.get(e)===a)return;
  if(/^(google|apple)-signin-btn$/.test(e.id)||e.classList.contains('lk-gs')||e.classList.contains('tw-plate')||e.classList.contains('char-hero-bg')||e.closest('.ee-sigil,svg,.lh,.lk-face,.tw-tray,#translate-popup')){SEEN.set(e,a);return}
  var s=e.style,bg=s.background+s.backgroundColor+s.backgroundImage,all=s.cssText,B=e.tagName==='BUTTON',c=e.classList;
  if(/50%/.test(s.borderRadius)&&e.tagName==='SPAN'&&/em/.test(s.width)){SEEN.set(e,a);return}   /* a faction's dot */
  for(var k in TIER)if(all.replace(/,(?! )/g,', ').indexOf(k)>-1&&/delight/.test((e.closest('[id^=delight-]')||{}).id||''))c.add('lk-t'+TIER[k]);
  if(!B&&(bg||s.borderColor)&&/220, ?56, ?56/.test(all))c.add('lk-red');else if(!B&&(bg||s.borderColor)&&/61, ?170, ?133/.test(all))c.add('lk-grn');
  if(B&&/220, ?56, ?56/.test(all))c.add('lk-b3');
  TEXT.forEach(function(p){if(p!=='opacity'||!/^0$/.test(s.opacity))s.removeProperty(p)});
  if(bg&&!/url\(/.test(bg)&&!/transparent$/.test(bg)){s.background=''}
  if(!/none/.test(s.border)&&(s.border||s.borderTop||s.borderLeft||s.borderBottom||s.borderColor)){s.border='';s.borderColor='';if(!c.contains('lk-was'))c.add('lk-was')}
  s.boxShadow='';if(s.outline)s.outline='';
  SEEN.set(e,e.getAttribute('style'))
})};
/* ---------- which page am I on ---------- */
LK.page=function(){var p=$('.panel.active');return p?p.id.slice(6):'welcome'};
var FAC={dickensians:'dickensians',servants:'servants',scions:'scions',guild:'guild'};
LK.fac=function(n){try{var f=String(getFaction(n)).toLowerCase();for(var k in FAC)if(f.indexOf(k)>-1)return k;if(/sand|egypt/.test(f))return 'scions'}catch(e){}return 'dickensians'};
/* ---------- header: the publisher's own white wordmark from the rulebook banner, in place of retyped letters ---------- */
LK.header=function(){var l=$('.logo-twisted');if(l&&!l.classList.contains('lk-wm')){l.classList.add('lk-wm')}};
/* ---------- home ---------- */
LK.homeCards=function(){var o={};$$('#panel-welcome .welcome-card').forEach(function(c){
  var m=/navTo\('(\w+)'\)/.exec(c.getAttribute('onclick')||'');var k=m?m[1]:(/toggleSearch/.test(c.getAttribute('onclick')||'')?'search':'shop');
  c.setAttribute('data-k',k);if(!$('.lk-pic',c)){c.insertBefore(el('span','lk-pic'),c.firstChild);var t=el('span','lk-txt');[$('.wc-title',c),$('.wc-desc',c)].forEach(function(x){x.innerHTML=x.innerHTML.replace(/&nbsp;/g,' ');t.appendChild(x)});c.appendChild(t)}
  if(c.tagName==='DIV'){c.setAttribute('role','button');c.tabIndex=0;c.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();c.click()}}}
  o[k]=c});return o};
LK.sign=function(){ /* optional sign-in on Home: the app's real buttons do the work */
  var b=el('div','lk-sign'),note=$('#sync-note');b.appendChild(el('div','lk-opt','Optional'));
  if(note){var n=el('p','lk-note',note.innerHTML.replace(/^\s*Optional\.\s*/,'').replace(/ style="[^"]*"/g,''));b.appendChild(n)}
  ['google','apple'].forEach(function(k){var o=$('#'+k+'-signin-btn');if(!o)return;var c=o.cloneNode(true);c.removeAttribute('id');c.style.display='flex';c.classList.add('lk-gs');c.onclick=function(){o.click()};b.appendChild(c)});
  return b};
/* ---------- character pop-up ---------- */
LK.modal=function(){var b=$('#m-body');if(!b||!b.firstElementChild||b.firstElementChild.classList.contains('lh'))return;
  var n=$('#m-name').textContent,h=b.firstElementChild,k=h.children;h.classList.add('lh');h.removeAttribute('style');
  ['lh-bg','lh-art','lh-shade','lh-cap','lh-pts'].forEach(function(c,i){if(k[i]){k[i].classList.add(c);k[i].removeAttribute('style')}});
  var cap=$('.lh-cap',h);if(cap){cap.children[0].className='lh-name';cap.children[1].className='lh-role';cap.children[0].removeAttribute('style');cap.children[1].removeAttribute('style')}
  var im=$('img',h);if(im&&LK.fig(n)){im.src=LK.fig(n);im.classList.add('lk-fig')}else h.classList.add('lk-crest');
  var pt=$('.lh-pts span',h);if(pt)pt.removeAttribute('style');
  var L=$('.life-bar',b);if(L&&L.parentElement!==b)L.parentElement.classList.add('lk-life');
  $$('#m-body>.highlight-box').forEach(function(x){x.classList.add('lk-lore')});
  $$('.modal-section',b).forEach(function(s){var t=$('.modal-section-title',s);s.setAttribute('data-s',t?t.textContent.trim().toLowerCase().split(' ')[0]:'act')});
  $('#char-modal').setAttribute('data-fac',LK.fac(n));var ab=$('.modal-section[data-s=act] button',b);if(ab)ab.classList.toggle('rem',/Remove/.test(ab.textContent));LK.strip(b);if(LK.onModal)LK.onModal(b,n)};
/* ---------- company ---------- */
LK.company=function(){var p=$('#panel-company');if(!p||!$('.bldr-summary',p))return;$$('.bldr-roster-item:not(.lk-r)',p).forEach(function(r){r.classList.add('lk-r');
  var nm=$('.bldr-char-name',r).textContent,meta=$('.bldr-char-meta',r),pic=el('span','lk-face');
  if(meta){r.setAttribute('data-fac',LK.fac(nm));if(LK.fig(nm))pic.innerHTML='<img alt="" src="'+LK.fig(nm)+'">';else{try{var c=getCharCrest(nm,meta.textContent.split(' · ')[0],getFaction(nm));pic.innerHTML=c.svg||''}catch(e){}pic.classList.add('crest')}}
  else{r.setAttribute('data-fac','delight');pic.innerHTML='<svg class="gi"><use href="#gi-delights"/></svg>'}
  r.insertBefore(pic,r.firstChild)});
  if(!$('.lk-lead',p)&&LK.onCompany)LK.onCompany(p)};
/* ---------- dice: the four tools the page already has, one at a time, picked from a small menu ---------- */
LK.dice=function(){var s=$('#panel-dice .dice-section');if(!s||s.classList.contains('lk-d'))return;s.classList.add('lk-d');
  var c=[].slice.call(s.children),sc=c[0],mn=c[1],dm=c[2],op=c[3],T=[['main','Dice',mn,'gi-dice'],['opp','Opposed Roll',op,'gi-crossed-swords'],['dmg','Damage Calculator',dm,'gi-impact-point'],['sc','Scatter Die',sc,'gi-grenade']];
  var nav=el('div','lk-dtabs');nav.setAttribute('role','tablist');s.insertBefore(nav,s.firstChild);
  T.forEach(function(t,i){t[2].classList.add('lk-tool','tool-'+t[0]);s.appendChild(t[2]);var b=el('button','lk-dtab','<svg class="gi" aria-hidden="true"><use href="#'+t[3]+'"/></svg><span>'+t[1]+'</span>');b.type='button';b.setAttribute('role','tab');b.setAttribute('data-t',t[0]);
    b.onclick=function(){$$('.lk-dtab',nav).forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});T.forEach(function(q){q[2].classList.toggle('on',q===t)})};nav.appendChild(b);if(!i)b.click()});
  $$('.dice-btns .d-btn',s).forEach(function(b){var m=/rollD\((\d+)\)/.exec(b.getAttribute('onclick'));if(m){b.setAttribute('data-d',m[1]);b.innerHTML='<span class="lk-die" aria-hidden="true">'+LK.die(+m[1])+'</span><span class="lk-dl">'+b.textContent+'</span>'}});
  var dn=$('#dn'),st=el('div','lk-stage');dn.parentNode.insertBefore(st,dn);st.appendChild(el('span','lk-bigdie',LK.die(20)));st.appendChild(dn);
  var _r=window.rollD;if(_r&&!_r.lk){window.rollD=function(n){$('.lk-bigdie',st).innerHTML=LK.die(n);st.setAttribute('data-d',n);$$('.dice-btns .d-btn').forEach(function(b){b.classList.toggle('lk-last',b.getAttribute('data-d')==n)});return _r.apply(this,arguments)};window.rollD.lk=1}
  if(LK.onDice)LK.onDice(s)};
/* flat facet drawings of the real dice shapes */
LK.die=function(n){var P={4:['50,8 94,86 6,86',['50,8 50,62 6,86','50,8 50,62 94,86','6,86 50,62 94,86']],6:['50,6 90,26 90,74 50,94 10,74 10,26',['50,6 90,26 50,48 10,26','10,26 50,48 50,94 10,74','90,26 50,48 50,94 90,74']],8:['50,4 92,50 50,96 8,50',['50,4 72,58 28,58','50,4 72,58 92,50','50,4 28,58 8,50','28,58 72,58 50,96','8,50 28,58 50,96','92,50 72,58 50,96']],
  10:['50,5 92,42 92,58 50,95 8,58 8,42',['50,5 74,56 50,70 26,56','50,5 74,56 92,42','50,5 26,56 8,42','8,42 26,56 8,58','92,42 74,56 92,58','8,58 26,56 50,70 50,95','92,58 74,56 50,70 50,95']],
  12:['50,4 80,14 97,40 97,62 79,87 50,96 21,87 3,62 3,40 20,14',['50,24 76,43 66,74 34,74 24,43','50,4 80,14 76,43 50,24','50,4 20,14 24,43 50,24','80,14 97,40 97,62 76,43','20,14 3,40 3,62 24,43','97,62 79,87 66,74 76,43','3,62 21,87 34,74 24,43','79,87 50,96 21,87 34,74 66,74']],
  20:['50,3 91,26 91,74 50,97 9,74 9,26',['50,22 77,68 23,68','50,3 50,22 91,26','50,3 50,22 9,26','50,22 77,68 91,26','50,22 23,68 9,26','91,26 77,68 91,74','9,26 23,68 9,74','77,68 91,74 50,97','23,68 9,74 50,97','23,68 77,68 50,97']]}[n];
  return '<svg viewBox="0 0 100 100" aria-hidden="true">'+P[1].map(function(p,i){return '<polygon class="fc f'+i+'" points="'+p+'"/>'}).join('')+'<polygon class="rim" points="'+P[0]+'"/></svg>'};
/* ---------- section openers ---------- */
LK.opener=function(){D.documentElement.setAttribute('data-page',LK.page());$$('.section-header').forEach(function(h){if(!$('.lk-op',h)){h.insertBefore(el('div','lk-op'),h.firstChild)}})};
var busy=false;
LK.run=function(){busy=true;try{LK.header();LK.opener();LK.strip($('main'));LK.company();LK.dice();LK.modal();if($('#panel-welcome .tw-home-wrap')&&!$('#panel-welcome .lk-home'))LK.home();if(LK.each)LK.each()}catch(e){console.error('look',e)}busy=false};
LK.start=function(){LK.strip($('header'));LK.strip($('#mobile-menu'));LK.run();
  var t=0;new MutationObserver(function(){if(t)return;t=1;Promise.resolve().then(function(){t=0;if(!busy)LK.run()})}).observe(D.body,{childList:true,subtree:true});
  new MutationObserver(function(){D.documentElement.setAttribute('data-page',LK.page())}).observe($('main'),{attributes:true,attributeFilter:['class'],subtree:true})};
})();
/* A. The Book Comes Alive */
LK.home=function(){var el=LK.el,$=LK.$,w=$('#panel-welcome .tw-home-wrap');if(!w)return;var C=LK.homeCards(),H=el('div','lk-home');
  var hero=el('div','lk-hero');hero.appendChild($('.welcome-title'));H.appendChild(hero);
  function grp(t,cls,ks){H.appendChild(el('h2','lk-h',t));var g=el('div',cls);ks.forEach(function(k){g.appendChild(C[k])});H.appendChild(g)}
  grp('Start here','lk-chap',['company','characters','rules']);
  var f=el('div','lk-find');f.appendChild(C.search);H.appendChild(f);
  grp('At the table','lk-grid',['dice','missions','eye','canopic']);
  grp('In the books','lk-grid',['lore','campaign','abilities','alchemancy','delights','features']);
  var s=el('div','lk-shop');s.appendChild(C.shop);H.appendChild(s);H.appendChild(LK.sign());
  var ft=el('div','lk-foot');[].slice.call(w.children).forEach(function(c){if(c!==H&&!c.classList.contains('tw-home-art')&&!c.classList.contains('welcome-grid')&&!c.classList.contains('welcome-divider'))ft.appendChild(c)});H.appendChild(ft);w.appendChild(H)};
LK.onCompany=function(p){var el=LK.el,$=LK.$,l=el('div','lk-lead lk-line'),n=0;
  LK.$$('.bldr-roster-item:not([data-fac=delight])',p).forEach(function(r){var i=LK.$('.lk-face img',r);if(!i||n>=(innerWidth<701?5:8))return;n++;var c=i.cloneNode();c.onclick=function(){openChar($('.bldr-char-name',r).textContent)};l.appendChild(c)});
  if(n){var pl=$('#company-pills')||$('.tut-wrap',p);pl.parentNode.insertBefore(l,pl.nextSibling)}else{l.style.display='none';p.appendChild(l)}
  var t=$('.tut-wrap',p);if(t)p.appendChild(t);
  LK.$$('div',p).forEach(function(d){if(/^\s*Delights \(\d+pts\)\s*$/.test(d.textContent)&&!d.classList.contains('lk-dhead')){d.classList.add('lk-dhead');d.parentNode.classList.add('lk-dwrap')}})};
/* The pick: hosts on the three Home banners, and the Dice Library tray on the dice page */
(function(){var H={company:'bill_psyches',characters:'launcelot',rules:'carter'},h0=LK.home;
LK.home=function(){h0();var st=LK.$('.lk-shop .wc-title');if(st&&!LK.$('img',st))st.innerHTML=st.innerHTML.replace('Twisted','<img class="tw-word" src="look/art/orn/logo.webp" alt="Twisted">');Object.keys(H).forEach(function(k){var c=LK.$('.lk-chap [data-k='+k+']');if(!c||LK.$('.tw-host',c))return;var i=LK.el('img','tw-host');i.alt='';i.src='look/art/fig/'+H[k]+'.webp';c.appendChild(i)})};
LK.onDice=function(s){var $=LK.$,el=LK.el,D=window.TWDice;if(!D)return;
  /* Built like the Sheetmancer Dice Library: tray with a tag on every die, one result bar, the controls, the Roll button. */
  var nav=$('.lk-dtabs',s),box=el('div','tw-tray','<canvas role="button" tabindex="0" aria-label="Dice tray. Tap to roll."></canvas><div class="tw-chips" aria-hidden="true"></div><span class="tw-grab"></span><span class="tw-hint">Tap to roll · hold, then flick to throw</span>'),cv=$('canvas',box),chips=$('.tw-chips',box);
  nav.parentNode.insertBefore(box,nav.nextSibling);
  var bar=el('div','tw-bar','<div class="tw-top"><div class="tw-idle">Tap Roll or the tray.</div></div>'),top=$('.tw-top',bar);box.parentNode.insertBefore(bar,box.nextSibling);
  var slot=function(k,ns){var d=el('div','tw-res');d.setAttribute('data-t',k);ns.forEach(function(n){if(n)d.appendChild(n)});top.appendChild(d);return d};
  var hist=$('#roll-history'),hh=hist.previousElementSibling,line=el('div','tw-last');
  slot('main',[$('#dn'),$('#dspec')]);slot('opp',[$('#opp-res'),$('#opp-clear-btn')]);slot('dmg',[$('#dmg-res'),$('#dmg-det'),$('#dmg-clear-btn')]);slot('sc',[$('#scatter-result'),$('#scatter-detail'),$('#scatter-clear-btn')]);
  top.appendChild(el('button','tw-snd','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path class="w" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/><path class="x" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'));
  hh.classList.add('tw-hh');line.appendChild(hh.firstElementChild);line.appendChild(hist);line.appendChild(hh.lastElementChild);hh.remove();bar.appendChild(line);
  var bt=$('.dice-btns',s);bt.appendChild($('.primary',bt));
  var cmp=$('#scatter-compass'),scw=cmp.parentNode;cmp.classList.add('tw-old');
  LK.$$('.lk-tool',s).forEach(function(t){t.classList.add('tw-ctl')});
  var lastD=20,tool=function(){return $('.lk-dtab.on',nav).getAttribute('data-t')};
  var pick=function(n){var a=new Uint32Array(1),m=4294967296-4294967296%n;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n+1};
  /* The app's own functions still do all the wording and sums. The numbers are chosen first, the dice land on them, then the app's function runs with those numbers. */
  var withNums=function(v,f){var R=Math.random,i=0;Math.random=function(){var x=v[i++];return x?(x[0]-.5)/x[1]:R()};try{return f()}finally{Math.random=R}};
  var done={};
  var show=function(k){bar.setAttribute('data-t',k);bar.classList.toggle('has',!!done[k]);chips.innerHTML=''};
  var tag=function(p,t,c){if(!p)return;var x=el('span','tw-chip'+(c?' '+c:''));x.textContent=t;chips.appendChild(x);var W=chips.clientWidth,H=chips.clientHeight,w=x.offsetWidth/2,h=x.offsetHeight;x.style.left=Math.max(w+4,Math.min(W-w-4,p.x))+'px';x.style.top=Math.max(4,Math.min(H-h-4,p.y-h-(c&&c.indexOf('tip')>-1?-6:24)))+'px';[].forEach.call(chips.children,function(q){if(q===x)return;var A=x.getBoundingClientRect(),Q=q.getBoundingClientRect();if(A.left<Q.right&&A.right>Q.left&&A.top<Q.bottom&&A.bottom>Q.top){var t=q.offsetTop+(q.offsetTop>H/2?-h-4:h+4);x.style.top=Math.max(4,Math.min(H-h-4,t))+'px'}})};
  var go=function(k,items,f,aim,x){if(D.busy){D.skip();return}chips.innerHTML='';box.classList.add('used');s.classList.add('tw-rolling');
    D.roll(items,function(){s.classList.remove('tw-rolling');withNums(items.map(function(i){return[i.value,i.sides]}),f);done[k]=1;bar.classList.add('has')},aim,{arrow:x&&x.arrow,after:function(){var q=D.spots(),t=x.tags();q.dice.forEach(function(p,i){tag(p,t[i][0],t[i][1])});if(q.tip&&x.tip){var A=x.arrow.deg*Math.PI/180;tag({x:q.tip.x+Math.sin(A)*34,y:q.tip.y-Math.cos(A)*20+(Math.cos(A)>.5?-12:-18)},x.tip(),'win tip')}}})};
  var o={rollD:window.rollD,rollOpp:window.rollOpp,rollDmg:window.rollDmg,rollScatter:window.rollScatter},V=function(){return window._oppVals||{}};
  var ot=function(x){var v=V()[x],n=x==='a'?'Attacker':'Defender';return n+' '+(v.mod?v.raw+(v.mod>0?' + ':' − ')+Math.abs(v.mod)+' = '+v.total:v.total)};
  var win=function(x){var a=V().a,b=V().b;return a&&b&&(x==='a'?a.total>b.total:b.total>a.total)?'win':''};
  window.rollD=function(n,aim){lastD=n;var v=pick(n);go('main',[{sides:n,value:v}],function(){o.rollD(n)},aim,{tags:function(){return[[String(v),n===20&&v===20?'win':n===20&&v===1?'bad':'']]}})};window.rollD.lk=1;
  window.rollOpp=function(x,aim){go('opp',[{sides:20,value:pick(20),second:x==='b'}],function(){o.rollOpp(x)},aim,{tags:function(){return[[ot(x),win(x)]]}})};
  window.rollBoth=function(aim){go('opp',[{sides:20,value:pick(20)},{sides:20,value:pick(20),second:1}],function(){o.rollOpp('a');o.rollOpp('b')},aim,{tags:function(){return[[ot('a'),win('a')],[ot('b'),win('b')]]}})};
  window.rollDmg=function(aim){var n=parseInt($('#dd').value.slice(1)),v=pick(n);go('dmg',[{sides:n,value:v}],o.rollDmg,aim,{tags:function(){return[['D'+n+': '+v,'']]}})};
  window.rollScatter=function(aim){var d=pick(8),i=pick(6);go('sc',[{sides:8,value:d},{sides:6,value:i,second:1}],o.rollScatter,aim,{arrow:{deg:(d-1)*45,dist:i},tags:function(){return[[String(d),''],[i+'"','']]},tip:function(){return $('#scatter-result').textContent}})};
  var roll=function(aim){({main:function(){rollD(lastD,aim)},opp:function(){rollBoth(aim)},dmg:function(){rollDmg(aim)},sc:function(){rollScatter(aim)}})[tool()]()};
  var rest=function(k){var n=parseInt($('#dd').value.slice(1));D.ring(k==='sc'?'num':'cog');D.still({main:[{sides:lastD,value:lastD}],opp:[{sides:20,value:14},{sides:20,value:9,second:1}],dmg:[{sides:n,value:n}],sc:[{sides:8,value:8},{sides:6,value:6,second:1}]}[k])};
  cv.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();roll()}};
  show('main');
  Promise.all([document.fonts.load('700 40px Zilla','0123456789'),document.fonts.load('600 40px Zilla','0')]).catch(function(){}).then(function(){D.mount(cv,$('.tw-grab',box),roll);rest('main');
    LK.$$('.dice-btns .d-btn',s).forEach(function(b){$('.lk-die',b).innerHTML='<img alt="" src="'+D.thumb(+b.getAttribute('data-d'))+'">'});
    LK.$$('.lk-dtab',nav).forEach(function(b){b.addEventListener('click',function(){if(D.busy)D.skip();var k=b.getAttribute('data-t');show(k);rest(k)})});
    $('#dd').addEventListener('change',function(){if(tool()==='dmg'&&!D.busy){chips.innerHTML='';rest('dmg')}});});
  LK.$$('#opp-clear-btn,#dmg-clear-btn,#scatter-clear-btn',bar).concat([line.lastElementChild]).forEach(function(b){b.addEventListener('click',function(){var k=b===line.lastElementChild?'main':tool();done[k]=0;if(tool()===k)show(k)})});
  var sb=$('.tw-snd',bar);sb.type='button';sb.setAttribute('aria-label','Dice sounds');var off=0;try{off=localStorage.getItem('tw_dice_sound')==='off'}catch(e){}if(off)D.sound(false);sb.setAttribute('aria-pressed',off?'false':'true');sb.onclick=function(){var on=!D.sound();D.sound(on);sb.setAttribute('aria-pressed',on);try{localStorage.setItem('tw_dice_sound',on?'on':'off')}catch(e){}}};
})();
(function(){var F={dickensians:'#3F4A1D',servants:'#006A71',scions:'#9A5508',guild:'#50605C'};LK.each=function(){LK.$$('.char-card:not(.tw-c)').forEach(function(c){c.classList.add('tw-c');var n=LK.$('.char-name',c);if(n)c.style.setProperty('--fc',F[LK.fac(n.textContent.trim())])})}})();
/* the Archivist's Letter card appears after all five eggs are found: give it a place on the new Home */
(function(){var e0=LK.each;LK.each=function(){e0&&e0();var a=LK.$('.welcome-card.archives'),g=LK.$$('.lk-grid')[1];if(a&&g&&a.parentNode!==g){a.setAttribute('data-k','archives');var t=LK.el('span','lk-txt');[LK.$('.wc-title',a),LK.$('.wc-desc',a)].forEach(function(x){t.appendChild(x)});a.innerHTML='';a.appendChild(LK.el('span','lk-pic'));a.appendChild(t);g.appendChild(a)}}})();
/* one Search on Home is enough (list item 29) */
(function(){var e0=LK.each;LK.each=function(){e0&&e0();LK.$$('.lk-foot button').forEach(function(b){if(/Search Everything/.test(b.textContent))b.style.display='none'})}})();



/* ===================== EVERY OTHER PAGE ===================== */
(function(){
var $=LK.$,$$=LK.$$,el=LK.el,D=document;
/* a page that has no painting of its own yet in the picked look takes the one it already had */
/* help: a question mark in the banner, the words stay where they open */
LK.help=function(){$$('.panel .tut-wrap').forEach(function(w){var p=w.closest('.panel'),h=$('.section-header',p),b=$('.tut-btn',w);if(!h||!b||$('.lk-q',h))return;
  var q=el('button','lk-q','?');q.type='button';q.setAttribute('aria-label',b.textContent.trim());q.title=b.textContent.trim();
  q.onclick=function(){b.click();var body=$('.tut-body',w);q.setAttribute('aria-expanded',body.classList.contains('open'));w.classList.toggle('lk-open',body.classList.contains('open'));if(body.classList.contains('open'))setTimeout(function(){var y=w.getBoundingClientRect().top;if(y>innerHeight*.6)scrollBy({top:y-160,behavior:'smooth'})},60)};
  h.appendChild(q);if($('.tut-body',w).classList.contains('open')){w.classList.add('lk-open');q.setAttribute('aria-expanded','true')}})};
/* ---------- the bar that stays put ---------- */
var PLAY=[['dice','Dice Roller'],['missions','Missions'],['eye','Eye of The Engine'],['canopic','Canopic Jars'],['alchemancy','Alchemancy'],['campaign','Campaign']],LOOK=[['search','Search'],['characters','Characters'],['rules','Rules'],['abilities','Abilities'],['delights','Delights'],['features','Features'],['lore','Lore']];
var ICON={search:'gi-search',company:'gi-company'};
function ic(k){var b=$('.nav-btn[data-panel='+k+'] use');return '<svg class="gi" aria-hidden="true"><use href="'+(b?b.getAttribute('href'):'#'+(ICON[k]||'gi-'+k))+'"/></svg>'}
var HOUSE='<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3 2.5 11.2l1.3 1.5L5 11.7V21h5.5v-6h3v6H19v-9.3l1.2 1 1.3-1.5z"/></svg>';
function close(){var s=$('#lk-sheet');if(s)s.remove()}
function sheet(k,title,list){var open=$('#lk-sheet');close();if(open&&open.getAttribute('data-k')===k)return;
  var s=el('div','','<div class="lk-sh" role="dialog" aria-label="'+title+'"><div class="lk-sht">'+title+'</div><div class="lk-shg"></div></div>');s.id='lk-sheet';s.setAttribute('data-k',k);
  s.onclick=function(e){if(e.target===s)close()};var g=$('.lk-shg',s);
  list.forEach(function(x){if(D.body.classList.contains('game-mode')){var n=$('.nav-btn[data-panel='+x[0]+']');if(n&&n.classList.contains('game-hidden'))return}
    var b=el('button','lk-shb',ic(x[0])+'<span translate="no">'+x[1]+'</span>');b.type='button';if(LK.page()===x[0])b.classList.add('on');b.onclick=function(){close();x[0]==='search'?toggleSearch():navTo(x[0])};g.appendChild(b)});
  D.body.appendChild(s);var f=$('.lk-shb',s);if(f)f.focus({preventScroll:true})}
LK.bar=function(){if($('#lk-bar'))return;var b=el('nav','');b.id='lk-bar';b.setAttribute('aria-label','Main places');
  [['welcome','Home',HOUSE],['company','Company',ic('company')],['play','Play',ic('dice')],['look','Look it up',ic('rules')]].forEach(function(x){var t=el('button','',x[2]+'<span>'+x[1]+'</span>');t.type='button';t.setAttribute('data-b',x[0]);
    t.onclick=function(){if(x[0]==='play')sheet('play','At the table',PLAY);else if(x[0]==='look')sheet('look','In the books',LOOK);else{close();if(LK.page()===x[0])scrollTo({top:0,behavior:'smooth'});else navTo(x[0])}};b.appendChild(t)});
  D.body.appendChild(b);
  try{LAYERS.unshift({el:function(){return $('#lk-sheet')},on:function(){return true},close:function(e){e.remove()}})}catch(e){}};
LK.barNow=function(){var p=LK.page(),k=p==='welcome'?'welcome':p==='company'?'company':PLAY.some(function(x){return x[0]===p})?'play':'look';$$('#lk-bar button').forEach(function(b){var on=b.getAttribute('data-b')===k;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})};
/* rules: choosing a chapter takes you to its first line */
D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.rules-nav-item');if(b)setTimeout(function(){var c=$('.rules-content');if(c)scrollTo({top:c.getBoundingClientRect().top+scrollY-84,behavior:'smooth'})},30)});
/* the figure stands beside its numbers, however many there are */
LK.onModal=function(b){var st=$('.modal-stats',b),a=$('.lh-art',b);if(!st||!a)return;var go=function(){if(!a.isConnected)return;var h=st.offsetHeight,t=st.getBoundingClientRect().top-b.getBoundingClientRect().top;if(!h)return;a.style.setProperty('top',Math.round(t-12)+'px','important');a.style.setProperty('height',Math.round(h+12)+'px','important')};go();requestAnimationFrame(go);setTimeout(go,350)};
/* each essence in its own words */
LK.signed=function(){var b=$('#sync-btn'),h=$('.lk-sign');if(!h)return;var on=/^(Synced|Signed in|Saved on)/.test(($('#sync-status')||{}).textContent||'')||(b&&b.style.display!=='none'&&/Sign out/.test(b.textContent));if(h.hidden!==!!on)h.hidden=!!on};
var e0=LK.each;LK.each=function(){e0&&e0();LK.signed();var eg=$('#panel-dice .ee-sigil'),tb=$('#panel-dice .section-title');if(eg&&tb&&eg.parentNode!==tb)tb.appendChild(eg);   /* the hidden mark needs a place that shows on all four tools */
  LK.help();LK.bar();LK.barNow();LK.strip($('#search-overlay'));LK.strip($('#combat-modal'));LK.strip($('#mobile-menu'));
  $$('.camp-missions[style*="grid-template"]').forEach(function(x){x.style.gridTemplateColumns=''});
  /* the publisher's own map of each deployment, from Madame Moon's Mission Matrix (pages 63 to 65), with the book's own words about the colors */
  $$('#mission-result .m-detail:not(.lk-m)').forEach(function(d){d.classList.add('lk-m');var v=$('.m-dval',d),n=v&&/^(\d+)\. /.exec(v.textContent);if(!n||!/Deployment/.test(($('.m-dlbl',d)||{}).textContent||''))return;var i=+n[1];if(!(i>=1&&i<=10))return;
    var f=el('figure','lk-map','<img alt="" src="look/art/map/'+i+'.webp" width="540" height="540"><figcaption>The deployment zones are marked on the graphics shown in orange and green for two player games and you then add in one or more of the purple zones for extra players if needed.</figcaption>');f.firstChild.alt='Map: '+v.textContent.replace(/^\d+\. /,'');v.parentNode.insertBefore(f,v.nextSibling)});
  $$('main button.lk-was:not(.lk-b)').forEach(function(b){if(/^[+\u2212\u2713\u2715\u00d7]$/.test(b.textContent.trim()))b.classList.add('lk-round');b.classList.add('lk-b')})};
})();

/* ===================== THE BOOK COVER, ON EVERY PAGE ===================== */
(function(){var $=LK.$,$$=LK.$$,D=document,R=D.documentElement;
/* Home's cover reaches the very top of the screen, whatever the phone's status bar takes */
var up=function(){var h=$('.lk-hero');if(!h||LK.page()!=='welcome')return;R.style.setProperty('--up','0px');var y=h.getBoundingClientRect().top+scrollY;R.style.setProperty('--up',-Math.round(y)+'px')};
/* the What's new card opens under Start here, so it never pushes the cover about */
var news=function(){var n=$('#whats-new'),c=$('.lk-home .lk-chap');if(n&&c&&n.nextElementSibling!==c)c.parentNode.insertBefore(n,c)};
var e0=LK.each;LK.each=function(){e0&&e0();news();if($('.lk-hero')&&!LK.upped){LK.upped=1;up();addEventListener('resize',up);addEventListener('load',up);setTimeout(up,600)}};
})();

/* ===================== EVERY PAGE ITS OWN SCENE =====================
   Publisher art only, placed around the app's own words. Nothing here writes, moves or hides a word, and nothing touches a save. */
(function(){var $=LK.$,$$=LK.$$,el=LK.el,D=document,R=D.documentElement,A='look/art/';
var pic=function(src,cls){var i=el('img',cls);i.alt='';i.setAttribute('aria-hidden','true');i.loading='lazy';i.decoding='async';i.src=A+src+'.webp';return i};
var set=function(k,v){if(R.getAttribute(k)!==v)R.setAttribute(k,v||'')};
/* ---- the scene behind the title follows the tab that is open ---- */
var FAC=[['Dickens','dickensians'],['Guild','guild'],['Scions','scions'],['Servants','servants'],['Favour','fav'],['Factions','factions'],['Engine','engine']];
var tab=function(){var p=LK.page(),v='';
  if(p==='characters'){var f=$('#panel-characters .faction-panel.active');v=f?(f.id||'').replace('fp-',''):''}
  else if(p==='lore'){var l=$('#panel-lore .lore-panel.active');v=l?l.id.replace('lp-',''):''}
  else if(p==='rules'){var r=$('#panel-rules .rules-page.active');v=r?r.id.replace('rp-',''):''}
  else if(p==='alchemancy'){var s=$('#panel-alchemancy .invoc-list.active');v=s?s.id.replace('il-',''):''}
  else if(p==='company'){var n={},b='';$$('#panel-company .bldr-roster-item[data-fac]').forEach(function(x){var k=x.getAttribute('data-fac');if(k==='delight')return;n[k]=(n[k]||0)+1;if(!b||n[k]>n[b])b=k});v=b||'none'}
  set('data-tab',v.replace('egypt','scions'))};
/* ---- Abilities: a letter on the cover's strip, and the book's own pencil drawings between the letters ---- */
var SK=['bigclock','hunter','pistols','lady','boiler','sniper','clock','axeman','gearline','treewoman','mask','lampman','gent','beastman','crowd'];
var abil=function(){var L=$('#glo-list');if(!L)return;var es=$$('.glo-entry',L);if(!es.length||L.firstElementChild.classList.contains('tw-let'))return;
  var last='',n=0,k=0,many=es.length>30;es.forEach(function(e){var c=(($('.glo-name',e)||{}).textContent||'').trim().charAt(0).toUpperCase();if(!/[A-Z]/.test(c))return;
    if(c!==last){last=c;if(many&&n>5&&k<SK.length){var f=el('div','tw-sk');f.appendChild(pic('sk/'+SK[k++]));L.insertBefore(f,e);n=0}var h=el('div','tw-let');h.setAttribute('data-l',c);h.setAttribute('aria-hidden','true');L.insertBefore(h,e)}n++})};
/* a letter with nothing under it steps aside while you search or filter, and so do the drawings */
var letters=function(){var L=$('#glo-list');if(!L)return;var let0=null,any=false,cut=!!$('.glo-entry.hidden',L);var end=function(){if(let0)let0.classList.toggle('off',!any)};
  [].forEach.call(L.children,function(x){if(x.classList.contains('tw-let')){end();let0=x;any=false}else if(x.classList.contains('tw-sk'))x.classList.toggle('off',cut);else if(x.classList.contains('glo-entry')&&!x.classList.contains('hidden'))any=true});end()};
var ab0=abil;abil=function(){ab0();var L=$('#glo-list');if(L&&!L.twO){L.twO=1;var q=0;new MutationObserver(function(){if(q)return;q=1;requestAnimationFrame(function(){q=0;letters()})}).observe(L,{attributes:true,attributeFilter:['class'],subtree:true,childList:true})}letters()};
/* ---- Delights: the ten the book draws, on their own cards, and all of them in the shop window ---- */
var IT={'Engine Charm':'charm','Burning Bullet':'bullet','Potion of Pain Relief':'potion','Seeker Round':'seeker','Wall Breaker Round':'wallbreaker','Wallbreaker Round':'wallbreaker','Wallbreaker Rounds':'wallbreaker','Hades Amulet':'scarab','Gorget of Grace':'gorget','Vile Vial':'vial','Eyeglasses of Accuracy':'glasses','Feather of Finesse':'feather'};
var del=function(){var p=$('#panel-delights');if(!p)return;$$('[id^=delight-].card,#delight-roll-result .card',p).forEach(function(c){if(c.twA)return;c.twA=1;var s=$('strong',c),k=s&&IT[s.textContent.trim()];if(k){c.classList.add('tw-has');c.appendChild(pic('item/'+k,'tw-item'))}});
  var w=$('.filter-pills',p)||($('.filter-pill',p)||{}).parentNode;if(w&&!$('.tw-shelf',p)){var h=el('div','tw-shelf');['potion','charm','vial','scarab','feather','glasses','seeker'].forEach(function(k){h.appendChild(pic('item/'+k))});w.parentNode.insertBefore(h,w)}};
/* ---- Fascinating Features: the painting the book prints with it, or one that shows it ---- */
var FT={3:'glow-digger',4:'slime',7:'lamplight-sparks',9:'lore-old-london',10:'gang-in-sewer',12:'foundry',13:'engine-panel-tall',16:'green-rage',18:'dickensians-army',19:'coach-robbery',20:'time-bubble'};
var feat=function(){$$('#panel-features .feature-card').forEach(function(c){if(c.twA)return;c.twA=1;var n=+((c.id||'').replace('feat-',''));if(!n){var m=/^\s*(\d+)\./.exec(c.textContent);n=m?+m[1]:0}
  if(FT[n]){var s=el('div','tw-strip');s.setAttribute('data-f',n);s.style.setProperty('--p','url(art/pic/'+FT[n]+'.webp)');c.insertBefore(s,c.firstChild)}
  else if(n===8||n===14){c.classList.add('tw-has');c.appendChild(pic(n===8?'sk/amulet':'sk/harness','tw-item'))}})};
/* ---- Eye of The Engine: the publisher's own card, back and front ---- */
var redOf=function(name){try{var c=EYE_CARDS.find(function(x){return x.name===name});return c?(c.eye?c.eye==='red':c.type==='negative'):null}catch(e){return null}};
var eye=function(){var p=$('#panel-eye'),d=$('#eye-drawn');if(!p||!d)return;
  if(!$('.tw-deck',p)){var b=$('.draw-btn',p),k=el('button','tw-deck');k.type='button';k.tabIndex=-1;k.setAttribute('aria-hidden','true');for(var i=0;i<4;i++)k.appendChild(el('i',''));k.onclick=function(){b.click()};var cnt=$('#eye-count');cnt.parentNode.insertBefore(k,cnt)}
  p.classList.toggle('tw-drawn',!!d.children.length);
  [].forEach.call(d.children,function(c){if(c.twA)return;c.twA=1;if(!/Play: /.test(c.textContent))return;var nm=null;$$('div',c).some(function(x){if(x.children.length<2&&redOf(x.textContent.trim())!==null){nm=x;return true}});var red=nm?redOf(nm.textContent.trim()):null;if(red===null)return;
    c.classList.add('tw-eye');c.setAttribute('data-eye',red?'red':'green');nm.classList.add('tw-eye-n');c.appendChild(el('span','tw-back'));c.insertBefore(pic('card/head-'+(red?'red':'green'),'tw-eye-h'),c.firstChild);c.appendChild(pic('card/foot','tw-eye-f'));$$('.tw-eye-h,.tw-eye-f',c).forEach(function(x){x.loading='eager'});
    if(Date.now()-pull<1500){pull=0;setTimeout(function(){if(c.isConnected)scrollTo({top:c.getBoundingClientRect().top+scrollY-88,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},60)}})};
var pull=0;D.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#panel-eye .draw-btn,#panel-eye .tw-deck'))pull=Date.now()},true);
/* ---- Canopic Jars: the jar the book draws ---- */
var can=function(){var k=$('#panel-canopic .can-deck');if(k&&!$('.tw-jars',k)){var j=el('div','tw-jars');['jar1','jarbig','jar3'].forEach(function(n){j.appendChild(pic('sk/'+n))});k.insertBefore(j,k.firstChild)}
  var s=$('#drawn-spirit .spirit-card'),n=s&&($('.sp-name',s)||{}).textContent;if(s&&!s.twA){s.twA=1;if(can.last!==n)s.classList.add('tw-new');can.last=n}else if(!s)can.last=''};
/* ---- Missions: the publisher's own table, waiting to be fought over ---- */
var mis=function(){var m=$('#mission-result');if(!m)return;var t=$('.tw-table',m),k=[].filter.call(m.children,function(x){return x!==t}),e=k.length===1&&!$('.m-name,.m-detail',m);m.classList.toggle('tw-wait',e);if(e&&!t){t=pic('table','tw-table');t.src=A+'pic/table.webp';m.insertBefore(t,m.firstChild)}else if(!e&&t)t.remove()};
/* ---- Campaign: a scene for each act ---- */
var camp=function(){$$('#panel-campaign .camp-act').forEach(function(a,i){a.setAttribute('data-act',i+1)});var c=$('#panel-campaign .card');if(c&&!$('.tw-side',c)){c.classList.add('tw-intro');c.insertBefore(el('div','tw-side'),c.firstChild)}};
/* ---- Rules: the book's drawings at the end of a chapter ---- */
var RS={basics:'bigclock',turn:'clock',favour:'gearline',movement:'hunter',ranged:'pistols',closecombat:'axeman',alcsystem:'sniper',states:'beastman',terrain:'lampman',grenades:'boiler',company:'gent',canopic:'priest'};
var rul=function(){Object.keys(RS).forEach(function(k){var p=$('#rp-'+k);if(p&&!$('.tw-sk',p)){var f=el('div','tw-sk');f.appendChild(pic('sk/'+RS[k]));p.appendChild(f)}})};
var LS={engine:'bigclock',factions:'gearline',dickensians:'clock',guild:'gent',egypt:'carter',servants:'boiler'};
/* Lore: paintings between the paragraphs, the way the books are laid out */
var LP={engine:['foundry','alchemist-blue','servants-army'],factions:['coach-robbery'],dickensians:['bills-den'],guild:['guild-dawn'],egypt:['tomb-lantern','set-throne'],servants:['servants-four']};
var plates=function(k,p){var t=$('.lore-text',p);if(!t||t.twP)return;t.twP=1;var ps=[].filter.call(t.children,function(x){return x.tagName==='P'}),a=(LP[k]||[]).slice(0,Math.max(1,ps.length-1)),step=Math.max(2,Math.floor(ps.length/(a.length+1)));a.forEach(function(n,i){var q=ps[step*(i+1)-1];if(!q||!q.nextElementSibling)q=ps[Math.max(0,ps.length-2)];if(q){var d=el('div','tw-plate2');d.style.setProperty('--p','url(art/pic/'+n+'.webp)');d.setAttribute('data-n',n);t.insertBefore(d,q.nextSibling)}})};
var lor=function(){Object.keys(LS).forEach(function(k){var p=$('#lp-'+k);if(p)plates(k,p);if(p&&!$('.tw-sk',p)){var f=el('div','tw-sk');f.appendChild(pic('sk/'+LS[k]));p.appendChild(f)}})};
/* My Company: the crew stands in the painting under the title */
var comp=function(){var p=$('#panel-company'),l=$('.lk-lead',p);if(!l)return;var on=l.style.display!=='none'&&l.children.length>0;p.classList.toggle('tw-crew',on);var h=$('.section-header',p);if(on&&h.nextSibling!==l)p.insertBefore(l,h.nextSibling)};
var W={company:comp,abilities:abil,delights:del,features:feat,eye:eye,canopic:can,missions:mis,campaign:camp,rules:rul,lore:lor};
var o=0;D.addEventListener('click',function(){clearTimeout(o);o=setTimeout(tab,0)});
var e0=LK.each;LK.each=function(){e0&&e0();tab();var f=W[LK.page()];if(f)f()};
})();

/* ===================== MAKING IT EASIER (1.1.15) ===================== */
(function(){var $=LK.$,$$=LK.$$,el=LK.el,D=document,R=D.documentElement;
var chars=function(){return Object.values(CHARS).flat()},one=function(n){return chars().find(function(c){return c.name===n})};
/* a window from the bottom, the same one the bar uses, so the phone's Back closes it */
var win=function(title,node){var o=$('#lk-sheet');if(o)o.remove();var from=D.activeElement,s=el('div','','<div class="lk-sh" role="dialog" aria-modal="true"><div class="lk-sht"></div></div>');s.id='lk-sheet';var b=$('.lk-sh',s);b.setAttribute('aria-label',title);$('.lk-sht',s).textContent=title;b.appendChild(node);
  var x=el('button','tw-x','\u2715');x.type='button';x.setAttribute('aria-label','Close');var shut=function(){s.remove();var t=from&&from.isConnected&&from.offsetParent?from:$('.hamburger,header [onclick*=toggleMobileMenu]');if(t)t.focus({preventScroll:true})};x.onclick=shut;s.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true});s.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();shut()}else if(e.key==='Tab'){var f=$$('button',s),i=f.indexOf(D.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});b.appendChild(x);s.onclick=function(e){if(e.target===s)s.remove()};D.body.appendChild(s);x.focus({preventScroll:true});return s};
/* ---- Text size: on this phone only ---- */
var TK='twtext.v1',SZ=[['','Normal'],['l','Large'],['xl','Extra large']];
var getT=function(){try{return localStorage.getItem(TK)||''}catch(e){return''}},setT=function(v){try{v?localStorage.setItem(TK,v):localStorage.removeItem(TK)}catch(e){}v?R.setAttribute('data-text',v):R.removeAttribute('data-text')};
setT(getT());
var textWin=function(){var g=el('div','tw-sizes');SZ.forEach(function(z){var b=el('button','tw-size'+(getT()===z[0]?' on':''),'<span class="s'+z[0]+'" aria-hidden="true">Aa</span><span>'+z[1]+'</span>');b.type='button';b.setAttribute('aria-pressed',getT()===z[0]);b.onclick=function(){setT(z[0]);$$('.tw-size',g).forEach(function(q){q.classList.toggle('on',q===b);q.setAttribute('aria-pressed',q===b)})};g.appendChild(b)});win('Text size',g)};
/* ---- Credits: the names as the three books print them ---- */
var CR=[['','Sebastian Archer|Peter Overton'],['Illustrators and Concept Designers','Nicolas Amoroso|Owen Matthew Aurelio|Thomas Brissot|Alexandre Chaudret|Craig Clark|Brendon Deboy|Macs Gallo|Cassandra James|Nico Kopf|Konrad Langa|Lily McDonnell|Mitchell Nolte|Karel Swanepoel'],['Miniature Sculptors','David \u2018Anakron\u2019 Ayral|St\u00e9phane Camosseto|Chris Hardham|Patrick Masson|Luc \u2018Lux Thantor\u2019 Pinganaud|Jin Vi|Valentin Zak'],['Rules & IP Consultant','Jake Thornton'],['Editor','Alan Graham'],['Rules Advice','Matthew Majarucon'],['Production Partners','Eureka Miniatures|Maroondah Printing|Miniature Scenery|SC International Printing|Valiant Enterprises'],['Miniature Painters','Jamie Downward|Meg Maples'],['Contributors','Edward Jones|Adam Weller|Kyle Morgan|Ben Zagami|Asher Longley']];
var credits=function(){var g=el('div','tw-credits');g.setAttribute('translate','no');var l=el('img','tw-cl');l.src='look/art/cov/logo.webp';l.alt='Twisted';g.appendChild(l);CR.forEach(function(c){if(c[0]){var h=el('h3','');h.textContent=c[0];g.appendChild(h)}else{var by=el('p','tw-by');by.textContent='by '+c[1].split('|').join(' and ');g.appendChild(by);return}var p=el('p','');c[1].split('|').forEach(function(n,i){if(i)p.appendChild(el('br',''));p.appendChild(D.createTextNode(n))});g.appendChild(p)});win('Credits',g)};
/* ---- the menu holds what crowded the top ---- */
var use=function(k){var b=D.getElementById(k),s=b&&$('svg',b);return s?s.outerHTML:''};
var m0=window.buildMobileMenu;window.buildMobileMenu=function(){m0.apply(this,arguments);var n=$('#mobile-menu-nav');if(!n)return;
  var g=el('div','tw-tools'),on=D.body.classList.contains('game-mode'),later=function(f){return function(){toggleMobileMenu();setTimeout(f,220)}};
  [['Sync',use('sync-header-btn'),function(){$('#sync-section').scrollIntoView({behavior:'smooth',block:'start'})}],['Language',use('translate-btn'),later(function(){toggleTranslatePopup()})],[on?'Game Mode: on':'Game Mode',use('game-mode-btn'),later(function(){var d=$('#gm-dropdown');if(d.parentNode!==D.body)D.body.appendChild(d);toggleGmDropdown()})],['Text size','<b class="tw-aa" aria-hidden="true">Aa</b>',later(textWin)]].forEach(function(t){var b=el('button','tw-tool',t[1]+'<span>'+t[0]+'</span>');b.type='button';b.onclick=t[2];g.appendChild(b)});
  n.insertBefore(g,n.firstChild);
  var c=el('button','mobile-nav-item','<span class="mni-icon"><svg class="gi" aria-hidden="true"><use href="#gi-lore"/></svg></span>Credits');c.type='button';c.onclick=later(credits);n.appendChild(c)};
/* the help says where Sync is now */
var where=function(){$$('.tut-body strong').forEach(function(s){var t=s.nextSibling;if(s.textContent==='Sync'&&t&&t.nodeType===3&&/^ at the top/.test(t.data))t.data=t.data.replace(/^ at the top/,' in the menu (\u2630)')})};
/* ---- My Company: a face, Life, one next step, share, and a quiet word where the book is plain ---- */
var AN=['Donna Monvoisin','Alice','White Rabbit','Pigsty','Tinker Belle','Zara Craft','Haystack the Crow Scared'],ET=['Arielle','Aykroyd','Bastion','Maria Poppets','Tzandi','Tricia Harker','Young Dorothy','Toto the Dogged'];
var notes=function(){var r=Store.get('roster',[]),d=Store.get('delights_roster',[]),n=r.map(function(c){return c.name}),f=n.map(getFaction),has=function(k){return f.indexOf(k)>-1},o=[],who=function(L){return n.filter(function(x,i){return L.indexOf(x)>-1&&n.indexOf(x)===i})},an=who(AN),et=who(ET);
  if(an.length&&has('servants'))o.push(an.join(', ')+': Anarchists do not work with the Servants of The Engine (Guild book, page 8).');
  if(et.length&&has('dickensians'))o.push(et.join(', ')+': Ethicists do not work with the Dickensians (Guild book, page 8).');
  if(et.length&&n.indexOf('Avatar of Set')>-1)o.push(et.join(', ')+': Ethicists do not work with the Avatar of Set (Guild book, page 9).');
  if(an.length&&n.some(function(x){return /^Horace De Havilland/i.test(x)}))o.push(an.join(', ')+': Anarchists do not work with Horace De Havilland (Guild book, page 9).');
  if(r.length&&d.length>r.length)o.push('More Delights than characters: no Character may hold more than one (rulebook, page 57).');return o};
var listText=function(){var r=Store.get('roster',[]),d=Store.get('delights_roster',[]),t=r.concat(d).reduce(function(s,x){return s+(parseInt(x.pts)||0)},0),L=[Store.get('roster_name','My Company')+' ('+t+' of '+companyLimit()+' points)',''],c={};r.forEach(function(x){(c[x.name]=c[x.name]||{n:0,p:x.pts}).n++});
  Object.keys(c).forEach(function(k){L.push((c[k].n>1?c[k].n+' x ':'')+k+', '+(parseInt(c[k].p)?c[k].p+' points'+(c[k].n>1?' each':''):c[k].p))});if(d.length){L.push('','Dr Disraeli\u2019s Delights');d.forEach(function(x){L.push(x.n+', '+x.pts+(x.pts==1?' point':' points'))})}L.push('','Made with the Twisted Companion App');return L.join('\n')};
var copy=function(t){var ok=function(){showToast('Company copied. Paste it into a message.',3500)},old=function(){var a=el('textarea','');a.value=t;a.style.cssText='position:fixed;top:0;opacity:0';D.body.appendChild(a);a.select();var y=false;try{y=D.execCommand('copy')}catch(e){}a.remove();y?ok():showToast('Could not copy on this device.',3500)};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,old);else old()};
var share=function(){var t=listText();if(navigator.share)navigator.share({text:t}).catch(function(e){if(!e||e.name!=='AbortError')copy(t)});else copy(t)};
var comp=function(){var p=$('#panel-company');if(!p)return;$$('.bldr-roster-item.lk-r',p).forEach(function(r){if(r.twL)return;if(r.getAttribute('data-fac')==='delight'){r.twL=1;r.addEventListener('click',function(){var i='delight-'+$('.bldr-char-name',r).textContent.replace(/[^a-zA-Z0-9]/g,'_'),c=D.getElementById(i);OP[i]=true;if(c&&c.twM)c.classList.add('open')},true);return}r.twL=1;var c=one($('.bldr-char-name',r).textContent.trim()),q=$('.bldr-char-pts',r);if(c&&c.stats&&c.stats.LIFE!=null&&q)q.appendChild(el('span','tw-life','Life '+c.stats.LIFE))});
  var t=$('.co-tools',p),r=Store.get('roster',[]);if(t&&!$('.tw-share',t)&&r.length){var b=el('button','tw-share','Share');b.type='button';b.onclick=share;t.appendChild(b)}
  var bar=$('.bldr-summary .bldr-bar',p);if(bar&&!bar.twN){bar.twN=1;notes().forEach(function(x){var n=el('div','tw-note');n.setAttribute('role','note');n.textContent=x;bar.parentNode.insertBefore(n,bar.nextSibling)})}
  var e=$('.bldr-empty',p)||($('.bldr-clear-btn',p)||{}).parentNode;if(e&&!$('.tw-next',p)){var g=el('button','tw-next',r.length?'Add another character':'Add a character');g.type='button';g.onclick=function(){navTo('characters')};e.classList.contains('bldr-empty')?e.appendChild(g):e.parentNode.insertBefore(g,e)}};
/* ---- Delights: a short list that opens on a tap ---- */
var OP={};var del=function(){$$('#delight-results>.card[id^=delight-]').forEach(function(c){if(c.twM)return;c.twM=1;c.classList.add('tw-min');if(OP[c.id])c.classList.add('open');var h=c.children[0],s=$('strong',h);h.setAttribute('role','button');h.tabIndex=0;h.setAttribute('aria-expanded',!!OP[c.id]);
  c.addEventListener('click',function(e){if(e.target.closest('button,a'))return;var o=c.classList.toggle('open');OP[c.id]=o;h.setAttribute('aria-expanded',o)});var b=$('button',h);if(b&&s&&!b.getAttribute('aria-label'))b.setAttribute('aria-label',(/\+/.test(b.textContent)?'Add ':'Remove ')+s.textContent)})};
var n0=window.searchNavDelight;if(n0)window.searchNavDelight=function(n){n0.apply(this,arguments);var i=0,t=setInterval(function(){var c=D.getElementById('delight-'+n.replace(/[^a-zA-Z0-9]/g,'_'));if(c&&c.twM){c.classList.add('open');OP[c.id]=true;$('[aria-expanded]',c).setAttribute('aria-expanded',true);clearInterval(t)}if(++i>20)clearInterval(t)},100)};
/* a jump from Search ends on the thing itself, even when the page grows on the way */
['Ability','Invocation','Rule','Eye','Delight','Feature','Objective','Deploy'].forEach(function(k){var f=window['searchNav'+k];if(!f)return;window['searchNav'+k]=function(){f.apply(this,arguments);var i=0,el0=null,stop=false,off=function(){stop=true};['touchstart','wheel'].forEach(function(e){addEventListener(e,off,{passive:true,once:true})});var t=setInterval(function(){if(stop||++i>16){clearInterval(t);return}el0=el0||$('.panel.active [style*="0px 0px 18px"],.panel.active [style*="0 0 18px"]');if(!el0||i<8)return;var b=el0.getBoundingClientRect(),H=innerHeight;if(b.top>H*.6||b.bottom<H*.25||b.top<60&&b.height>H*.5){if(b.height>H*.5)scrollTo(0,b.top+scrollY-90);else el0.scrollIntoView({block:'center'})}},250)}});
var t0=window.toggleDelight;if(t0)window.toggleDelight=function(n){t0.apply(this,arguments);setTimeout(function(){if(D.activeElement&&D.activeElement!==D.body)return;var b=$('#delight-'+n.replace(/[^a-zA-Z0-9]/g,'_')+' button');if(b)b.focus({preventScroll:true})},60)};
/* ---- Search understands everyday words ---- */
var SY={hurt:'wounded',hurting:'wounded',injured:'wounded',injury:'wounded',damaged:'wounded',health:'life',hp:'life',hitpoints:'life','hit points':'life',dead:'out of action',death:'out of action',die:'out of action',dies:'out of action',dying:'out of action',kill:'out of action',killed:'out of action',ko:'out of action',punch:'close combat',melee:'close combat',fight:'close combat',fighting:'close combat',sword:'close combat',stab:'close combat',gun:'ranged combat',guns:'ranged combat',shooting:'ranged combat',fire:null,aiming:'aim',bullets:'ammunition',bullet:null,reload:'ammunition',magic:'alchemancy',spell:'invocation',spells:'invocation',wizard:'alchemancer',mage:'alchemancer',cast:'alchemancy',mana:'essence',walk:'movement rules',walking:'movement rules',running:'run',crawl:'prone',hide:'cover',hiding:'cover',hidden:'cover',sneak:'cover',jumping:'jump',climbing:'climb',flying:'flight',fly:'flight',teleport:'dimension step',heal:'healing',healing:null,medic:'healing',cure:'healing',bleeding:'bleed',burn:'on fire',burning:null,toxic:'poisoned',sleep:'stunned',dizzy:'stunned',knocked:'prone',fallen:'prone',trapped:'entangled',stuck:'pinned',tied:'entangled',scared:'disturbing',luck:'favour',cards:'eye of the engine',card:'eye of the engine',money:'points',cost:'points',gear:'go:delights',equipment:'go:delights',items:'go:delights',item:'go:delights',shop:null,bomb:'grenade',bombs:'grenade',explode:'grenade',explosion:null,robot:'mechanical',robots:'mechanical',win:'victory points',winning:'victory points',score:'victory points',scoring:null,start:'company building',setup:'company building','set up':'company building',deploy:'go:missions',begin:'turn sequence',turns:'turn sequence',initiative:'turn sequence',scenario:'mission',scenarios:'mission',wall:null,house:'building',houses:'building',roof:null,door:null,boss:'leader',ghost:'spirit',mummy:null,egypt:'scions',egyptian:'scions'};
var g0=window.globalSearch;window.globalSearch=function(q){g0.apply(this,arguments);var k=String(q||'').trim().toLowerCase(),t=Object.prototype.hasOwnProperty.call(SY,k)?SY[k]:null,r=$('#search-results');if(!t||!r)return;if(t.indexOf('go:')===0){var gp=t.slice(3),gb=el('button','tw-next',gp==='delights'?'Open Dr Disraeli\u2019s Delights':'Open Missions, for the deployments');gb.type='button';gb.onclick=function(){toggleSearch();navTo(gp)};r.insertBefore(gb,r.firstChild);return}
  var first=r.innerHTML;g0.call(this,t);var it=$$('[onclick]',r).filter(function(x){return!x.parentElement.closest('#search-results [onclick]')}).slice(0,4);if(!it.length){r.innerHTML=first;return}
  var box=el('div','tw-syn'),h=el('p','tw-synh');h.textContent='In the game this is \u201c'+t+'\u201d';box.appendChild(h);it.forEach(function(x){box.appendChild(x)});var keys=it.map(function(x){return x.getAttribute('onclick')});r.innerHTML=first;$$('[onclick]',r).forEach(function(x){if(keys.indexOf(x.getAttribute('onclick'))>-1)x.remove()});var ct=$('div',r);if(ct&&/^\d+ results? /.test(ct.textContent)&&ct.firstChild.nodeType===3)ct.firstChild.data=ct.firstChild.data.replace(/^\d+ results?/,function(){var z=$$('[onclick]',r).filter(function(x){return!x.parentElement.closest('#search-results [onclick]')}).length+it.length;return z+(z===1?' result':' results')});r.insertBefore(box,r.firstChild)};
/* ---- the author's own chapter names, small, under the plain ones ---- */
var CH={movement:'The Gentleman\u2019s Guide to Elegant Movement',ranged:'The Biggin and Weller Manual of Gainful Gunplay',closecombat:'Captain Kopf\u2019s Techniques of Discrete Blood Letting',alcsystem:'Magister McTavish\u2019s Tome of Alchemantic Mysteries',favour:'The Everpresent and All Seeing Eye of The Engine',basics:'The Basics of Twisted',terrain:'The Twisted Table',company:'Madame Moon\u2019s Grimoire of Goals',canopic:'Carter\u2019s Treatise on Canopic Mysteries',turn:'The Delicate Distinction Between Activation and Action'};
var chap=function(){Object.keys(CH).forEach(function(k){var p=$('#rp-'+k);if(p&&!$('.tw-chap',p)){var c=el('p','tw-chap');c.textContent=CH[k];c.setAttribute('translate','no');p.insertBefore(c,p.firstChild)}});
  [['abilities','Professor Pridham\u2019s Portfolio of Powers'],['characters','Sgt Clark\u2019s Notebook of Preeminent Persons'],['missions','Madame Moon\u2019s Mission Matrix']].forEach(function(x){var s=$('#panel-'+x[0]+' .section-header .section-subtitle');if(s&&!s.twC){s.twC=1;var c=el('span','tw-chs');c.textContent=x[1];c.setAttribute('translate','no');s.insertBefore(c,s.firstChild)}})};
/* ---- everything that can be tapped is a button with a name, for screen readers and keyboards ---- */
var NAMES={'\u2715':'Close','\u00d7':'Close','\u25b2':'Back to top','+':'Add one','\u2212':'Take one away','-':'Take one away'};
var lab=function(x,n,on){if(x.getAttribute('aria-label')!==n)x.setAttribute('aria-label',n);if(on!=null&&x.getAttribute('aria-pressed')!==String(on))x.setAttribute('aria-pressed',on)};
var named=function(){$$('.panel.active .fav-btn,.panel.active .company-btn').forEach(function(b){var m=/toggle(?:Fav|Company)\('((?:[^'\\]|\\.)*)'/.exec(b.getAttribute('onclick')||'');var n=m?m[1].replace(/\\/g,''):'';if(b.classList.contains('fav-btn'))lab(b,'Favourite '+n,b.classList.contains('fav-active'));else lab(b,'In My Company: '+n,b.classList.contains('in-company'))});
  $$('.panel.active .pip').forEach(function(x){var m=/togglePip\('(\w+)',(\d+)/.exec(x.getAttribute('onclick')||'');if(m)lab(x,m[1].charAt(0).toUpperCase()+m[1].slice(1)+' Essence '+(+m[2]+1),x.classList.contains('full'))})};
D.addEventListener('click',function(){setTimeout(named,60)});
var a11y=function(){$$('[onclick]:not(button):not(a):not(input):not(select):not(option):not([role]):not(.modal-overlay):not(#mobile-menu):not(#search-overlay)').forEach(function(x){x.setAttribute('role','button');x.tabIndex=0});
  $$('button:not([aria-label])').forEach(function(b){var t=b.textContent.trim();if(NAMES[t])b.setAttribute('aria-label',b.title||NAMES[t]);else if(!t&&b.title)b.setAttribute('aria-label',b.title)});named()};
D.addEventListener('keydown',function(e){var t=e.target;if(e.defaultPrevented||(t.hasAttribute&&t.hasAttribute('onkeydown')))return;if((e.key==='Enter'||e.key===' ')&&t.getAttribute&&t.getAttribute('role')==='button'&&t.tagName!=='BUTTON'&&t.tagName!=='CANVAS'){e.preventDefault();t.click()}});
/* a window takes the focus when it opens and gives it back when it closes */
var back=null;new MutationObserver(function(l){l.forEach(function(m){var o=m.target;if(!o.classList.contains('modal-overlay'))return;var on=o.classList.contains('open');if(on===!!o.twF)return;o.twF=on;if(on){back=D.activeElement;var x=$('button',o);if(x)x.focus({preventScroll:true})}else if(back&&back.isConnected){back.focus({preventScroll:true});back=null}})}).observe(D.body,{attributes:true,attributeFilter:['class'],subtree:true});
var e0=LK.each;LK.each=function(){e0&&e0();where();var p=LK.page();if(p==='company')comp();if(p==='delights')del();if(p==='rules'||p==='abilities'||p==='characters'||p==='missions')chap();a11y()};
})();

LK.start();LK.ok=true;

/* 1.1.24: buttons answer the finger at once. After a scroll the page keeps creeping for a second or two, and phones throw away
   a tap made then; if the page was only creeping, or the finger rolled a little, the button still opens its page. */
(function(){
  var D=document,SEL='.welcome-card,.nav-btn,.filter-pill,.faction-tab,.header-icon-btn,.hamburger-btn,.mobile-nav-item,.rules-nav-item,.draw-btn,.gen-btn,.lk-tile,.lk-b,button',
      GO='.welcome-card:not([data-k=shop]),.nav-btn,.mobile-nav-item,.rules-nav-item,.faction-tab,#lk-bar button,.lk-shb,.char-card,.glo-entry',   // only things that open something may be pressed for you: never a roll, a delete or a sign-in
      OWN='button,a,input,select,textarea,label,[onclick],[role=button]';
  var hit=null,lit=null,tgt=null,x=0,y=0,t0=0,sy=0,bad=true,glide=false,clicked=false,wait=0,show=0,saved=false,savedAt=0,trail=[];
  function on(){clearTimeout(show);show=0;if(lit)lit.classList.add('tw-down')}
  function off(ms){clearTimeout(show);show=0;var d=lit;lit=null;if(d)setTimeout(function(){d.classList.remove('tw-down')},ms)}
  function speed(){var n=performance.now(),a=trail.filter(function(h){return n-h[0]<130});return a.length<2?0:Math.abs(a[a.length-1][1]-a[0][1])/Math.max(16,n-a[0][0])}
  addEventListener('scroll',function(e){if(e.target!==D)return;trail.push([performance.now(),scrollY]);if(trail.length>14)trail.shift();
    if(hit&&Math.abs(scrollY-sy)>16){bad=true;off(0)}},{passive:true,capture:true});
  D.addEventListener('touchstart',function(e){
    clearTimeout(wait);wait=0;saved=false;off(0);hit=null;bad=true;if(e.touches.length!==1||!e.target.closest)return;
    var b=e.target.closest(SEL),v=speed();lit=b&&!b.disabled?b:null;hit=lit||e.target.closest(GO);if(!hit)return;
    var p=e.touches[0];tgt=e.target;x=p.clientX;y=p.clientY;t0=Date.now();sy=scrollY;clicked=false;glide=v>.02;bad=v>.75;   // still really moving: that touch only stops the page
    if(bad)lit=null;else show=setTimeout(on,40)},{passive:true,capture:true});
  D.addEventListener('touchmove',function(e){var p=e.touches[0];if(hit&&!bad&&(Math.abs(p.clientX-x)>14||Math.abs(p.clientY-y)>14)){bad=true;off(0)}},{passive:true,capture:true});
  D.addEventListener('touchcancel',function(){bad=true;hit=null;off(0)},{passive:true,capture:true});
  D.addEventListener('touchend',function(e){
    var b=hit,t=tgt;hit=null;if(!b||bad||e.touches.length){off(0);return}
    on();off(130);if(Date.now()-t0>1200||Math.abs(scrollY-sy)>16||!b.matches(GO))return;
    var own=t.closest(OWN);if(own&&own!==b&&b.contains(own))return;
    /* the phone normally sends the tap itself; only if it never arrives do we press the button */
    wait=setTimeout(function(){wait=0;if(clicked||!b.isConnected||!b.offsetWidth)return;saved=true;savedAt=Date.now();b.click()},glide?160:360)},{passive:true,capture:true});
  D.addEventListener('click',function(e){
    if(!e.isTrusted)return;clicked=true;clearTimeout(wait);wait=0;
    if(saved&&Date.now()-savedAt<700){saved=false;e.preventDefault();e.stopImmediatePropagation()}},true);
})();
