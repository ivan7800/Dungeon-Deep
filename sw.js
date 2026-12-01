// Only the public runtime files belonging to this installation are cached.
const PREFIX='dungeon-deep:'+self.registration.scope+':';
const CACHE=PREFIX+'8.0.0-rc.1';
const FILES=['index.html','game.js','world.mjs','doors.mjs','economy.mjs','lost.mjs','living.mjs','combat.mjs','survival.mjs','arsenal.mjs','regions.mjs','rpg.mjs','story.mjs','renderer.mjs','enemy-motion.mjs','organic-animation.mjs','enemy-sculpt.mjs','boss-sculpt.mjs','art.mjs','reborn-materials.mjs','authored-materials.mjs','reborn-models.mjs','weapon-art.mjs','save.mjs','legacy-save.mjs','legacy-world.mjs','audio.mjs','polish.mjs','release.mjs','release.css','cover.svg','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png'];
const ROOT=self.registration.scope;
const urls=new Set(FILES.map(f=>new URL(f,ROOT).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll([...urls]))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);if(url.origin!==new URL(ROOT).origin)return;
 const isHome=req.mode==='navigate'&&(url.href===ROOT||url.href===new URL('index.html',ROOT).href);
 if(!isHome&&!urls.has(url.href))return;
 // Versioned shell: use a coherent cached release, never mix module revisions.
 const key=isHome?new URL('index.html',ROOT).href:req.url;
 event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(key))||fetch(req)));
});
