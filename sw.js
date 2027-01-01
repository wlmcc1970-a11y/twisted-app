// Twisted Companion — Service Worker
// Caches the app shell for offline use, plus Google Fonts and the Firebase SDK so they survive network loss.
// OPENS AT ONCE (1.1.8, the rule proven in Shivershield): the newest page if it arrives whole within NAV_WAIT, otherwise the
// saved page, while the fresh one is fetched behind it and shows on the next open. Never a half page or an error page.
// Bump CACHE when deploying updates (keep it in lockstep with the on-screen version stamp).

const CACHE='twisted-v1076';   // 1.1.46 (iPad and wide screens: the dice tabs sit clear of the scrollwork; 1.1.44: iPhone: dice sound comes back after leaving the app, dice rebuild themselves if the phone drops the 3D; 1.1.42: clear words while Apple asks to confirm a delete; 1.1.40: deleting an Apple account names the iPhone app when it asks Apple to forget Twisted; 1.1.38: translate note: Apple does the translating, seen on a real iPhone; 1.1.36: Apple Account removal steps as Apple writes them today; 1.1.34: dice sounds heard on iPhone; translate steps written from a real iPhone; 1.1.32: Safari translate steps as Apple writes them; 1.1.30: old combat tracker code removed; 1.1.28: touch log and the look switch removed; 1.1.24: taps count while the page is still creeping after a scroll; 1.1.22: report form names the AI service; steps to remove Twisted from an Apple Account); bump together with APP_VERSION in index.html
const LOOK_CACHE='twisted-look-0f217d3f30';   // the new look's own files: only on phones where it is switched on
const NAV_WAIT=250;
const FONT_CACHE='twisted-fonts-v1';
const LIB_CACHE='twisted-libs-v1';
const ASSETS=['./','./index.html','./manifest.webmanifest','./digirune-feedback.js','./digirune-keepawake.js','./book-rules.js','./book-cards.js','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon-180.png','./icons/twisted-logo.png','./fonts/tw-lining-digits.woff2','./fonts/tw-lining-digits-italic.woff2'];

self.addEventListener('install',e=>e.waitUntil(
  caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>self.skipWaiting())
));

// A phone that already shows the new look gets the new files with the update, before the old ones go.
self.addEventListener('install',e=>e.waitUntil(caches.keys().then(k=>k.some(x=>x.indexOf('twisted-look-')===0)?fetch('./look/files.json',{cache:'no-cache'}).then(r=>r.json()).then(l=>caches.open(LOOK_CACHE).then(c=>Promise.allSettled(l.files.map(u=>c.match(u).then(h=>h||c.add(new Request(u,{cache:'reload'}))))))):0).catch(()=>{})));

self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(keys=>Promise.all(
    keys.filter(k=>k!==CACHE&&k!==LOOK_CACHE&&k!==FONT_CACHE&&k!==LIB_CACHE&&k!==ART_CACHE).map(k=>caches.delete(k))
  )).then(()=>self.clients.claim())
));

self.addEventListener('fetch',e=>{
  // Only handle GET requests — ignore POST/PUT/etc.
  if(e.request.method!=='GET')return;
  if(/\/look\//.test(new URL(e.request.url).pathname)&&new URL(e.request.url).origin===self.location.origin&&!/files\.json$/.test(e.request.url)){
    e.respondWith(caches.open(LOOK_CACHE).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||(/\.(css|js)$/.test(new URL(e.request.url).pathname)?((a,t)=>{t=setTimeout(()=>a.abort(),4000);return fetch(e.request,{signal:a.signal}).then(x=>x.arrayBuffer().then(b=>{clearTimeout(t);return new Response(b,{status:x.status,headers:x.headers});}));})(new AbortController()):fetch(e.request)).then(res=>{if(res&&res.status===200)c.put(e.request,res.clone());return res;}).catch(()=>new Response('',{status:504,statusText:'Offline'})))));
    return;
  }
  if(pkArtResponse(e))return;   // Polish Kit art folder (art/): precached, cache-first

  const url=new URL(e.request.url);

  // App navigations (the HTML shell)
  if(e.request.mode==='navigate'&&url.origin===self.location.origin){
    const shell=/\/(index\.html)?$/.test(url.pathname);
    const saved=()=>caches.open(CACHE).then(c=>c.match('./index.html')).then(r=>r||caches.match('./index.html'));
    // The whole page, or nothing: a dropped connection or a strange answer never replaces the saved copy.
    const whole=fetch(e.request).then(r=>{
      if(!shell||!r.ok||r.type!=='basic')return {page:r,good:!shell};
      return r.arrayBuffer().then(b=>{
        const good=b.byteLength>500000,make=()=>new Response(b.slice(0),{status:200,headers:{'Content-Type':'text/html; charset=utf-8'}});
        return good?caches.open(CACHE).then(c=>c.put('./index.html',make())).catch(()=>{}).then(()=>({page:make(),good:true})):{page:make(),good:false};
      });
    });
    whole.catch(()=>{});
    e.respondWith(saved().then(copy=>{
      if(!copy||!shell)return whole.then(w=>w.page).catch(()=>copy||Response.error());   // first open: the network
      return new Promise(done=>{
        const t=setTimeout(()=>done(copy),NAV_WAIT);
        whole.then(w=>{clearTimeout(t);done(w.good?w.page:copy);},()=>{clearTimeout(t);done(copy);});
      });
    }));
    e.waitUntil(whole.then(()=>{},()=>{}));
    return;
  }

  // Google Fonts: cache-first, fall back to empty stylesheet if network fails
  if(url.hostname==='fonts.googleapis.com'||url.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open(FONT_CACHE).then(c=>c.match(e.request).then(r=>{
      if(r)return r;
      return fetch(e.request).then(res=>{
        if(res&&res.status===200)c.put(e.request,res.clone());
        return res;
      }).catch(()=>new Response('',{status:200,headers:{'Content-Type':'text/css'}}));
    })));
    return;
  }

  // Firebase SDK (loaded on demand for optional sign-in/sync): cache-first so offline
  // launches still load the modules; network calls inside them simply fail gracefully offline.
  if(url.hostname==='www.gstatic.com'&&url.pathname.indexOf('/firebasejs/')!==-1){
    e.respondWith(caches.open(LIB_CACHE).then(c=>c.match(e.request).then(r=>{
      if(r)return r;
      return fetch(e.request).then(res=>{
        if(res&&res.status===200)c.put(e.request,res.clone());
        return res;
      });
    })));
    return;
  }

  // Everything else (icons/static same-origin assets): cache-first, refresh in background on success.
  // NOTE: a failed sub-resource must NOT fall back to the HTML shell — handing index.html back for a
  // missing script or image is worse than an honest failure. Navigations are handled above.
  e.respondWith(
    caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{
      if(res&&res.status===200&&res.type==='basic'){
        const clone=res.clone();
        caches.open(CACHE).then(c=>c.put(e.request,clone));
      }
      return res;
    }).catch(()=>new Response('',{status:504,statusText:'Offline'})))
  );
});

/* DigiRune Polish Kit v1.0.1 - pk-sw-art.js
   The art folder rule (Will, 2026-09-26): an app may keep a small art/ folder beside its single
   HTML file. Every file in it is precached at install so the app still works fully offline.
   Paste into the app's current service worker, sw-v[N].js (never importScripts: the manifest tool writes into
   that file). Create the new sw-v[N+1].js first, then run tools/pk-art-manifest.py, which writes ART_FILES and a
   content hash for ART_VERSION into the highest-numbered sw-v[N].js it finds.

   Rules:
   - The app's own activate handler deletes every cache except app-shell-v[N] AND the current ART_CACHE
     (chassis Gate 2.4 as amended by F-190): keep both, or the art is thrown away on every deploy.
   - ART_VERSION changes whenever any art file changes, so old art is dropped cleanly.
   - Art is cache-first (instant, offline); a missing file fails honestly, never returns HTML.
   - Precache bypasses the HTTP cache (cache:'reload'), so a changed file is never stored stale.
   - Keep the folder small: WebP/AVIF only, at most 400 KB a file, heroes about 1400px wide. */

const ART_VERSION = 'art-e962e9aa9b';          // replaced by the build script
const ART_FILES = ["./art/chars/agatha.webp", "./art/chars/avatar_of_set.webp", "./art/chars/bill_psyches.webp", "./art/chars/blacksmith.webp", "./art/chars/carter.webp", "./art/chars/dodger.webp", "./art/chars/feygin.webp", "./art/chars/flower_seller.webp", "./art/chars/gamekeeper.webp", "./art/chars/gretel_and_hansel.webp", "./art/chars/guardian_dervish.webp", "./art/chars/guardian_hunter.webp", "./art/chars/hercule.webp", "./art/chars/highwaywoman.webp", "./art/chars/horace_de_havilland.webp", "./art/chars/hound_of_set.webp", "./art/chars/indigo_ford.webp", "./art/chars/lancer.webp", "./art/chars/launcelot.webp", "./art/chars/m_dusa.webp", "./art/chars/miner.webp", "./art/chars/nancy.webp", "./art/chars/nightingale.webp", "./art/chars/nouveau.webp", "./art/chars/ollyver.webp", "./art/chars/overseer_of_hounds.webp", "./art/chars/ratcatcha.webp", "./art/chars/rotten_mummy.webp", "./art/chars/sailor.webp", "./art/chars/scarab_mummy.webp", "./art/chars/shrike.webp", "./art/chars/sowerberry.webp", "./art/chars/teacher.webp", "./art/chars/tesla.webp", "./art/hero/abilities.webp", "./art/hero/alchemancy.webp", "./art/hero/campaign.webp", "./art/hero/canopic.webp", "./art/hero/characters.webp", "./art/hero/company.webp", "./art/hero/delights.webp", "./art/hero/dice.webp", "./art/hero/eye.webp", "./art/hero/features.webp", "./art/hero/home.webp", "./art/hero/lore.webp", "./art/hero/missions.webp", "./art/hero/rules.webp"];                   // e.g. ['./art/hero-rules.webp', './art/unit-sniper.webp']
const ART_CACHE = 'pk-' + ART_VERSION;

self.addEventListener('install', function(e){
  if (!ART_FILES.length) return;
  /* one file at a time, never addAll (MERCS release rule, 2026-09-28): a single missing or slow art file can never
     block this update from installing; a file that misses here is fetched and cached the first time it is shown. */
  e.waitUntil(caches.open(ART_CACHE).then(function(c){
    return Promise.allSettled(ART_FILES.map(function(u){ return c.match(u).then(function(have){ return have || c.add(new Request(u, {cache:'reload'})); }); }));   /* already saved under this same art version: not downloaded again */
  }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k.indexOf('pk-art-') === 0 && k !== ART_CACHE; })
      .map(function(k){ return caches.delete(k); }));
  }));
});

/* Call from the app's own fetch handler BEFORE its generic rule:
     if (pkArtResponse(e)) return;                                      */
function pkArtResponse(e){
  if (e.request.method !== 'GET') return false;
  var u = new URL(e.request.url);
  if (u.origin !== self.location.origin || !/\/art\//.test(u.pathname)) return false;
  e.respondWith(caches.open(ART_CACHE).then(function(c){
    return c.match(e.request, {ignoreSearch:true}).then(function(hit){
      return hit || fetch(e.request).then(function(res){
        if (res && res.status === 200) c.put(e.request, res.clone());
        return res;
      }).catch(function(){ return new Response('', {status:504, statusText:'Offline'}); });
    });
  }));
  return true;
}
