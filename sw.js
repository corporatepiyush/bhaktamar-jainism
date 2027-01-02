/* Keeps the book on the device. BUILD changes with every published version; other names carry a fingerprint of their content. */
const BUILD='fd4191c27af0',PREFIX='bhaktamar-',CACHE=PREFIX+BUILD,PICS=PREFIX+'pictures';
const CORE=['app/manifest.webmanifest','app/icon-192.png','app/icon-512.png','app/icon-maskable-512.png','app/apple-touch-icon.png'].concat(["font/tiro-4ea76a3a.woff2","font/gent-51cc3ac5.woff2","font/genti-49b8bfb3.woff2","img/samo-7a26f4a2.webp","js/app-288de88e.js"]),LANGS=["lang/hi-b988221a.js","lang/mwr-659504d8.js","lang/mr-7103b843.js","lang/te-43b99e01.js","lang/ta-1bec5447.js","lang/gu-87d73871.js","lang/kn-6a917999.js","lang/ml-db11e2fc.js","lang/bn-d2261a1f.js","lang/pa-cbaa86bd.js","lang/or-127dbfde.js","lang/ur-5771f02f.js","lang/ne-1d889e8f.js","lang/bho-da69379d.js","lang/de-f0fb9345.js","lang/fr-a63bceae.js","lang/ru-b0b22021.js","lang/es-182380f1.js","lang/pt-239da258.js","lang/it-36713cab.js","lang/pl-c74f0673.js","lang/uk-86dee17a.js","lang/nl-63219bd9.js","lang/ro-041e95c1.js","lang/hu-fe92e887.js","lang/zh-493323dd.js","lang/zht-cb2e6694.js","lang/ja-d3078d39.js","lang/ko-36db2387.js","lang/vi-506b53a1.js","lang/th-59e36b05.js","lang/id-9d3dc39c.js","lang/ms-0e7d2269.js","lang/tl-3ffc5262.js","lang/ar-1ce81753.js","lang/fa-dcea56d8.js","lang/tr-5da7f837.js","lang/sw-e4f5ad96.js"],IMGS=["img/brass-0effb578.webp","img/kail-86583e23.webp","img/ms1-e453a3ca.webp","img/math-4bcf6855.webp","img/sitt-86560d6e.webp","img/dilw-0d63be07.webp","img/kalu-4746a545.webp","img/gomm-8bb1d10f.webp","img/sadh-4dc01cf7.webp","img/maru-52f7e67e.webp","img/arya-3c652a0f.webp","img/alms-85d6f49d.webp","img/gold-80a4d877.webp","img/pich-49d96ece.webp","img/read-cc151695.webp","img/prea-120ba836.webp","img/mana-1e4b4b47.webp","img/gyan-20c7aefa.webp","img/ship-3752d46d.webp","img/nun-0e11fdab.webp","img/sidd-38312c1f.webp","img/samo-7a26f4a2.webp","img/cont-15ec47b7.webp"];
const right=async r=>r.ok&&(await r.clone().text()).includes('name="build" content="'+BUILD+'"');
/* reuse unchanged files from the previous version instead of downloading them again */
const keep=async(c,f)=>{const h=/-[0-9a-f]{8}\./.test(f)&&await caches.match(new URL(f,self.registration.scope).href);const r=h||await fetch(f);if(!r.ok)throw new Error(f);await c.put(f,r)};
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  const page=await fetch('./?b='+BUILD,{cache:'reload'});
  if(!await right(page))throw new Error('Page and worker are from different versions; the browser will try again later');
  await c.put('./',page);
  await Promise.all(CORE.map(f=>keep(c,f)));
  const thrift=navigator.connection&&navigator.connection.saveData;
  for(let i=0;!thrift&&i<LANGS.length;i+=4)await Promise.all(LANGS.slice(i,i+4).map(f=>keep(c,f)));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const old=(await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE&&k!==PICS);for(const k of old.slice(0,-1))await caches.delete(k); /* the last one stays for pages that are still open */
  const p=await caches.open(PICS),want=new Set(IMGS.map(f=>new URL(f,self.registration.scope).href));
  for(const q of await p.keys())if(!want.has(q.url))await p.delete(q);
  await self.clients.claim();
  for(const k of await self.clients.matchAll({type:'window'}))k.postMessage({build:BUILD});
})()));
self.addEventListener('message',e=>{if(e.data==='pictures')e.waitUntil((async()=>{const p=await caches.open(PICS);for(const f of IMGS)if(!await p.match(f))await keep(p,f).catch(()=>{})})())});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),scope=new URL(self.registration.scope);
  if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
  const f=u.pathname.slice(scope.pathname.length);
  if(f===''||f==='index.html')e.respondWith(caches.open(CACHE).then(c=>c.match('./')).then(r=>r||fetch(e.request)));
  else if(IMGS.includes(f))e.respondWith((async()=>{const h=await caches.match(u.href);if(h)return h;const r=await fetch(e.request);if(r.ok){const k=r.clone();e.waitUntil(caches.open(PICS).then(p=>p.put(u.href,k)))}return r})());
  else if(/^(app|js|font|lang)\//.test(f))e.respondWith(caches.match(u.href).then(async r=>{if(r)return r;r=await fetch(e.request);if(r.ok&&LANGS.includes(f)){const k=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(u.href,k)))}return r}));
});
