// Offline cache + speed (12-04).
// - Pages and small data: ask the server first, but if it has not answered in 3.5 s use the saved copy (slow mobile data).
// - Big files (locked data, book pages, Pass lists, pictures): show the saved copy at once and refresh it in the background.
// - A file is written to the cache only when it really changed (same ETag = skip): the 7 MB files were rewritten on every visit.
const C='bp-v106';const CORE=['./','index.html','data.json','units.json','units-n5.json','data-n5.json','keys-n5.json','ex5-ne.json','ex5-en.json','units-n4.json','data-n4.json','keys-n4.json','ex4-ne.json','ex4-en.json','units-n2.json','data-n2.json','keys-n2.json','ex2-ne.json','ex2-en.json','ex-ne.json','ex-en.json','icon-192.png'];
const BIG=/\.(bin|jpe?g|png|webp|mp3|woff2?)$|locked|\/pass\/|\/books\/|\/lib\/|\/sc\/[^/]+\/book\/|kanji\.json$/;
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='bp-books').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const tag=r=>r&&(r.headers.get('etag')||r.headers.get('last-modified')||'');
function save(cn,req,res,old){if(!res||!res.ok||res.type==='opaque')return;if(old&&tag(old)&&tag(old)===tag(res))return;const cp=res.clone();caches.open(cn).then(c=>c.put(req,cp)).catch(()=>{})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||/\/(File-\d-?|vault)\//.test(u.pathname)||u.search.includes('nosw'))return;/* teacher vault: never cache */
 const cn=u.pathname.includes('/books/')?'bp-books':C;
 if(BIG.test(u.pathname)){/* stale-while-revalidate */
  e.respondWith(caches.open(cn).then(c=>c.match(e.request).then(hit=>{const net=fetch(e.request).then(r=>{save(cn,e.request,r,hit);return r}).catch(()=>hit);if(hit)try{e.waitUntil(net.catch(()=>{}))}catch(x){}return hit||net})));return}
 /* network first (revalidate), saved copy if the network is slow or offline */
 let req;try{req=e.request.mode==='navigate'?new Request(u.href,{cache:'no-cache',credentials:'same-origin'}):new Request(e.request,{cache:'no-cache'})}catch(x){req=e.request}
 e.respondWith(caches.match(e.request).then(hit=>new Promise(res=>{let done=false;const fin=r=>{if(!done&&r){done=true;res(r)}};
   const net=fetch(req).then(r=>{save(C,e.request,r,hit);fin(r);return r}).catch(()=>{fin(hit||Response.error())});
   if(hit)setTimeout(()=>fin(hit),3500);try{e.waitUntil(net.catch(()=>{}))}catch(x){}})))});
