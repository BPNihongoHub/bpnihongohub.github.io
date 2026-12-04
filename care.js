// Nursing care (SSW1) course — Binod 2026-12-04: only 3 sections, Nepali only, no Japanese.
// Route: #sc/care[/<view>[/<arg>]]  views: points (home), points/<n>, mock, mock/<set>, book
// Data: sc/care/index.json {units:[{n,ne,q,np,ns,free}], mock:{n,min,pass,q:{unit:count},sets,pool}, ib:{bp}, price}
//       sc/care/p1.json | pN.bin {n,ne,q,secs:[{ne,pts:[{no,ne,b:[..]}]}]};  q.bin [{q,o,a,e,u}];  book/imp/pNN.bin (page jpgs)
// Lock: 12-byte IV + AES-GCM, keys.json code wraps (same scheme as before), PSH.canKey/bind. Only Unit 1 points are free.
(function(){
const ID='care';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P=()=>window.PSH;const shell=(a,b)=>P().shell(a,b);
const ST=(k,d)=>{try{const v=localStorage.getItem('rk_sc3_'+ID+'_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const SS=(k,v)=>{try{localStorage.setItem('rk_sc3_'+ID+'_'+k,JSON.stringify(v))}catch(e){}};
const OLD=()=>['rk_sc_','rk_sc2_'].map(x=>{try{const v=localStorage.getItem(x+ID+'_code');return v?JSON.parse(v):''}catch(e){return ''}}).filter(Boolean);
let I=null,KEY=null,QP=null;const PX={};
const b64d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const pad=n=>String(n).padStart(2,'0');
async function unwrap(code){code=(code||'').toUpperCase().replace(/[^0-9A-Z]/g,'');let K;try{K=await fetch('sc/'+ID+'/keys.json',{cache:'no-cache'}).then(r=>r.json())}catch(e){return null}const w=K&&K.w&&K.w[code.slice(0,4)];if(code.length!==12||!w)return null;
  try{const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64d(w[0]),iterations:K.it,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
    return await crypto.subtle.importKey('raw',await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(w[1])},k,b64d(w[2])),'AES-GCM',false,['decrypt'])}catch(e){return null}}
async function getKey(){if(KEY)return KEY;const S=P(),B=S&&S.be&&S.be();
  if(B&&B.user&&B.api&&S.canKey&&S.canKey(ID)){try{const c=await B.api.key(ID);if(c){const k=await unwrap(c);if(k)return KEY=k}}catch(e){}}
  for(const c of [ST('code','')].concat(OLD()).filter(Boolean)){const k=await unwrap(c);if(k){SS('code',c);return KEY=k}}return null}
async function dec(url){const b=new Uint8Array(await fetch(url).then(r=>r.arrayBuffer()));return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},KEY,b.slice(12))}
const decJ=async url=>JSON.parse(new TextDecoder().decode(await dec(url)));
async function idx(){if(!I)I=await fetch('sc/'+ID+'/index.json',{cache:'no-cache'}).then(r=>r.json());return I}
const U_=n=>I.units.find(u=>u.n===n);
const open=n=>{const u=U_(n);return !!u&&(u.free||!!KEY)};
async function unit(n){if(!PX[n]){const u=U_(n);PX[n]=u.free?await fetch('sc/'+ID+'/p'+n+'.json',{cache:'no-cache'}).then(r=>r.json()):await decJ('sc/'+ID+'/p'+n+'.bin')}return PX[n]}
async function pool(){if(!QP)QP=await decJ('sc/'+ID+'/q.bin');return QP}
const TABS=[['points','★','Important Points'],['mock','✎','Mock Test'],['book','▤','Book']];
let CSS=false;function css(){if(CSS)return;CSS=true;const s=document.createElement('style');s.textContent=`
.kx{font-family:var(--f-body)}
.kx .tabsx{display:flex;gap:6px;overflow-x:auto;padding:4px 0 10px;scrollbar-width:none}.kx .tabsx::-webkit-scrollbar{display:none}
.kx .tabsx a{flex:1 0 auto;display:flex;align-items:center;justify-content:center;gap:6px;padding:10px 14px;border-radius:999px;border:1.5px solid var(--line);background:var(--paper);color:inherit;text-decoration:none;font-weight:800;font-size:14px}
.kx .tabsx a i{font-style:normal}.kx .tabsx a.on{background:var(--ai);border-color:var(--ai);color:#fff}
.kx .hero{padding:20px;background:linear-gradient(120deg,#0b1d48,#1d4aa0);color:#fff;border:0;border-radius:var(--r,16px);margin-bottom:12px}
.kx .hero .eb{color:#f3d27a;font-weight:800;font-size:12px;letter-spacing:3px}.kx .hero h1{margin:4px 0;font-size:24px}.kx .hero p{margin:0;opacity:.9;font-size:14.5px;line-height:1.6}
.kx .ugrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.kx .uc{padding:16px;display:flex;flex-direction:column;gap:6px;text-decoration:none;color:inherit;border-top:5px solid var(--ai)}
.kx .uc .h{display:flex;justify-content:space-between;align-items:center;gap:8px}.kx .uc .h b{font-size:12.5px;color:var(--ai);letter-spacing:1px}
.kx .uc .t{font-size:18px;font-weight:800}.kx .uc small{color:var(--muted);line-height:1.5}
.kx .bdg{font-size:11.5px;font-weight:800;padding:3px 9px;border-radius:999px;background:var(--ai-soft);color:var(--ai);white-space:nowrap}
.kx .bdg.free{background:var(--ok-soft);color:var(--ok)}.kx .bdg.lk{background:var(--shu-soft);color:var(--shu)}
.kx .muted{color:var(--muted)}
.kx .uhead{padding:14px 18px;background:linear-gradient(120deg,#0b1d48,#1d4aa0);color:#fff;border-radius:14px;margin:4px 0 10px}.kx .uhead small{color:#f3d27a;font-weight:800;letter-spacing:2px}.kx .uhead h2{margin:2px 0 0;font-size:21px}
.kx .ch{margin:18px 2px 8px;font-weight:800;font-size:16px;color:var(--ai);border-bottom:2px solid #e0b96a;padding-bottom:4px}
.kx .pt{padding:14px 16px;margin-bottom:10px;line-height:1.7}.kx .pt h3{margin:0 0 6px;font-size:16px;color:var(--shu);border-left:4px solid var(--shu);padding-left:8px}.kx .pt h3 span{color:var(--ai);margin-right:6px;font-size:13.5px}
.kx .pt ul{margin:0;padding-left:20px}.kx .pt li{margin:3px 0;font-size:15px}
.kx .uq{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.kx .uq a{padding:6px 12px;border-radius:999px;border:1.5px solid var(--line);text-decoration:none;color:inherit;font-weight:700;font-size:13px}.kx .uq a.on{background:var(--ai);color:#fff;border-color:var(--ai)}
.kx .q{padding:16px;position:relative;margin-bottom:10px}.kx .q .meta{display:flex;gap:8px;align-items:center;font-size:12.5px;color:var(--muted)}
.kx .q .num{background:var(--ai);color:#fff;border-radius:8px;padding:2px 8px;font-weight:800}
.kx .q .stem{font-size:16.5px;line-height:1.7;margin:8px 0 8px;padding-right:44px}
.kx .mcx{display:grid;gap:8px}.kx .mcx .opt{justify-content:flex-start;text-align:left;gap:10px;font-size:15.5px;line-height:1.6;padding:8px 12px}
.kx .mcx .opt b.on{flex:0 0 auto;width:26px;height:26px;border-radius:50%;background:var(--line);display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:13px}
.kx .stamp{position:absolute;right:14px;top:10px;font:900 34px/1 var(--f-body)}.kx .is-ok .stamp{color:var(--ok)}.kx .is-ng .stamp{color:var(--shu)}
.kx .expl.ok{background:var(--ok-soft);border-color:var(--ok)}.kx .expl.ng{background:var(--shu-soft);border-color:var(--shu)}.kx .expl b.r{color:var(--ok)}.kx .expl b.w{color:var(--shu)}
.kx .foot{display:flex;gap:10px;justify-content:flex-end;align-items:center;margin:14px 0 30px;flex-wrap:wrap}
.kx .timer{position:sticky;top:8px;z-index:5;font-weight:800;font-size:17px;background:#0b1d48;color:#fff;border-radius:999px;padding:6px 14px;display:inline-block;box-shadow:0 0 0 2px #f3d27a}.kx .timer.low{background:var(--shu)}
.kx .score{display:flex;gap:16px;align-items:center;padding:16px 18px;flex-wrap:wrap;margin-bottom:10px}.kx .score .big{font:900 40px var(--f-disp)}
.kx table.bd{border-collapse:collapse;font-size:14px;width:100%;margin-top:8px}.kx table.bd td,.kx table.bd th{border:1px solid var(--line);padding:5px 8px;text-align:left}
.kx .setg{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin:8px 0 4px}.kx .setg a{padding:12px;text-align:center;text-decoration:none;color:inherit;font-weight:800}.kx .setg a small{display:block;font-weight:600;color:var(--muted)}
.kx .bk{display:flex;flex-direction:column;gap:10px;align-items:center}.kx .bk img{width:100%;max-width:820px;border-radius:8px;box-shadow:var(--shadow);pointer-events:none;user-select:none;min-height:200px;background:#fff}
.kx .bkwrap{position:relative}.kx .bkwrap:after{content:'© BP NIHONGO HUB · BINOD PAUDEL · VIEW ONLY';position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transform:rotate(-30deg);font-weight:900;font-size:24px;color:rgba(200,20,30,.12);pointer-events:none}`;document.head.appendChild(s)}
const tabs=on=>`<nav class="tabsx" aria-label="Nursing sections">${TABS.map(([v,k,l])=>`<a href="#sc/${ID}/${v}" class="${v===on?'on':''}"><i>${k}</i>${l}</a>`).join('')}</nav>`;
function page(on,inner){css();shell('sc',`<div class="kx">${tabs(on)}${inner}</div>`);window.scrollTo(0,0)}
const lockCard=()=>`<section class="card" style="padding:22px;text-align:center"><div style="font-size:30px">🔒</div><h2 style="margin:6px 0">Open everything</h2><p class="muted">Unit 1 important points are free. Units 2–4, all Mock Tests and the Book open with the subscription · <b>¥${Number(I.price||2000).toLocaleString('en')}</b> / 6 months.</p><a class="btn grad" href="#pay" data-subgo="1" data-subc="${ID}">Subscription</a><form class="kcode" style="display:flex;gap:8px;max-width:420px;margin:14px auto 0"><input placeholder="Code XXXX-XXXXXXXX" autocomplete="off" aria-label="Unlock code" style="flex:1;padding:10px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--paper);color:inherit"><button class="btn">Unlock</button></form><p class="muted kerr" style="min-height:1em"></p></section>`;
document.addEventListener('submit',async e=>{const f=e.target.closest&&e.target.closest('form.kcode');if(!f)return;e.preventDefault();const code=f.querySelector('input').value,er=f.parentNode.querySelector('.kerr'),b=f.querySelector('button');b.disabled=true;
  const k=await unwrap(code);if(!k){er.textContent='This code is not correct.';b.disabled=false;return}
  const S=P(),cc=code.toUpperCase().replace(/[^0-9A-Z]/g,'');let r=true,all=false;try{const K=await fetch('sc/'+ID+'/keys.json').then(r=>r.json());all=!!(K.a&&K.a.includes(cc.slice(0,4)))}catch(x){}
  if(S&&S.bind){try{r=await S.bind(ID,cc,all)}catch(x){r=true}}
  if(r!==true){er.textContent=r==='signin'?'Please sign in first (Account), then enter the code again.':r==='other'?'This code is already used by another account.':r==='dev3'?'This code is already used on 3 devices.':r==='expired'?'This code has expired (6 months).':'Your account is locked. Please contact the teacher.';b.disabled=false;return}
  KEY=k;SS('code',code);render(location.hash.slice(1))});
const badge=n=>{const u=U_(n);return u.free?'<span class="bdg free">Free</span>':KEY?'<span class="bdg">Open</span>':'<span class="bdg lk">🔒</span>'};
/* ---------- 1. Important points ---------- */
function points(){const M=I.mock;
  page('points',`<section class="hero"><div class="eb">NURSING CARE SKILLS TEST · SSW1</div><h1>Nursing Care</h1><p>परीक्षाका ४ भाग (Unit) अनुसार सबै महत्त्वपूर्ण बुँदा, नेपालीमा मात्र। जम्मा ${I.npts} बुँदा · Mock Test ${M.n} प्रश्न · ${M.min} मिनेट।</p></section>
  <section class="ugrid">${I.units.map(u=>`<a class="card uc" href="#sc/${ID}/points/${u.n}"><div class="h"><b>UNIT ${u.n}</b>${badge(u.n)}</div><div class="t">${esc(u.ne)}</div><small>${u.np} बुँदा · परीक्षामा ${esc(u.q)} प्रश्न</small></a>`).join('')}</section>
  <section class="card" style="padding:14px 16px;margin-top:12px"><b>परीक्षाको ढाँचा</b><table class="bd"><tr><th>Unit</th><th>विषय</th><th>प्रश्न</th></tr>${I.units.map(u=>`<tr><td>${u.n}</td><td>${esc(u.ne)}</td><td>${esc(u.q)}</td></tr>`).join('')}<tr><td></td><td><b>जम्मा</b></td><td><b>${M.n} प्रश्न · ${M.min} मिनेट</b></td></tr></table></section>${KEY?'':lockCard()}`)}
async function unitPage(n){const u=U_(n);if(!u)return points();if(!open(n))return page('points',lockCard());let U;try{U=await unit(n)}catch(e){return page('points',lockCard())}
  page('points',`<div class="uq">${I.units.map(x=>`<a href="#sc/${ID}/points/${x.n}" class="${x.n===n?'on':''}">Unit ${x.n}</a>`).join('')}</div>
  <div class="uhead"><small>UNIT ${n} · परीक्षामा ${esc(u.q)} प्रश्न</small><h2>${esc(U.ne)}</h2></div>
  ${U.secs.map(s=>`<div class="ch">${esc(s.ne)}</div>${s.pts.map(p=>`<article class="card pt"><h3><span>${p.no}</span>${esc(p.ne)}</h3><ul>${p.b.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></article>`).join('')}`).join('')}
  <div class="foot">${n<I.units.length?`<a class="btn grad" href="#sc/${ID}/points/${n+1}">Unit ${n+1} →</a>`:`<a class="btn grad" href="#sc/${ID}/mock">Mock Test →</a>`}</div>`)}
/* ---------- 2. Mock test: real pattern (45 q · 60 min · 10/6/4/25), answers at the end ---------- */
function rng(seed){let x=seed>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function seeded(a,seed){const r=rng(seed);a=a.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function buildSet(all,set){const M=I.mock;let L=[];for(const [u,c] of Object.entries(M.q)){const g=all.filter(q=>String(q.u)===u),sh=seeded(g,set*7919+(+u)*31),st=((set-1)*c)%Math.max(1,g.length);L=L.concat(sh.concat(sh).slice(st,st+c))}return L}
async function mock(arg){const M=I.mock;if(!KEY)return page('mock',`<h2 style="margin:6px 0 4px">Mock Test</h2><p class="muted">असली परीक्षा जस्तै: ${M.n} प्रश्न · ${M.min} मिनेट · उही ढाँचा।</p>${lockCard()}`);
  let all;try{all=await pool()}catch(e){return page('mock',lockCard())}
  if(!arg){const h=ST('hist',[]);return page('mock',`<h2 style="margin:6px 0 4px">Mock Test</h2><p class="muted">असली परीक्षा जस्तै: <b>${M.n} प्रश्न · ${M.min} मिनेट</b> · Unit 1 = ${M.q[1]}, Unit 2 = ${M.q[2]}, Unit 3 = ${M.q[3]}, Unit 4 = ${M.q[4]} (प्रयोगात्मक ५ सहित)। पास ${M.pass}/${M.n} (६०%)। घडी चलिरहन्छ; समय सकिए आफैँ submit हुन्छ। उत्तर र व्याख्या अन्त्यमा देखिन्छ।</p>
    <div class="setg">${Array.from({length:M.sets},(_,i)=>{const r=h.find(x=>x.k===i+1);return `<a class="card" href="#sc/${ID}/mock/${i+1}">Set ${i+1}<small>${r?`last ${r.s}/${r.n}`:M.n+' q · '+M.min+' min'}</small></a>`}).join('')}</div>
    ${h.length?`<h3 style="margin:16px 0 6px">History</h3><section class="card" style="padding:12px 16px">${h.map(x=>`<div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span>${new Date(x.d).toLocaleDateString()} · Set ${x.k}</span><b>${x.s} / ${x.n} ${x.s>=M.pass?'· PASS':''}</b></div>`).join('')}</section>`:''}`)}
  const set=Math.max(1,Math.min(M.sets,+arg||1));Object.assign(QS,{list:buildSet(all,set),set,ans:{},checked:false,t0:Date.now(),key:location.hash});qPage()}
const QS={};
function qHTML(q,i){const a=QS.ans[i],ok=QS.checked&&a===q.a;
  return `<article class="card q ${QS.checked?(ok?'is-ok':'is-ng'):''}"><div class="meta"><span class="num">${i+1}</span></div>${QS.checked?`<div class="stamp">${ok?'○':'✕'}</div>`:''}
  <div class="stem">${esc(q.q)}</div><div class="mcx">${q.o.map((t,v)=>{let c='';if(QS.checked){if(v===q.a)c='right';else if(a===v)c='wrong'}else if(a===v)c='sel';return `<button class="opt ${c}" data-i="${i}" data-v="${v}" ${QS.checked?'disabled':''}><b class="on">${v+1}</b><span>${esc(t)}</span></button>`}).join('')}</div>
  ${QS.checked?`<div class="expl ${ok?'ok':'ng'}"><b class="${ok?'r':'w'}">${ok?'सही':a==null?'उत्तर दिइएन':'गलत'}</b> · उत्तर <b>${q.a+1}. ${esc(q.o[q.a])}</b><div style="margin-top:4px">${esc(q.e)}</div></div>`:''}</article>`}
function qPage(){const M=I.mock,L=QS.list;let score='';
  if(QS.checked){const right=L.filter((q,i)=>QS.ans[i]===q.a).length,pass=right>=M.pass;const by=Object.keys(M.q).map(u=>{const g=L.map((q,i)=>[q,i]).filter(([q])=>String(q.u)===u);return `<tr><td>Unit ${u} · ${esc(U_(+u).ne)}</td><td>${g.filter(([q,i])=>QS.ans[i]===q.a).length} / ${g.length}</td></tr>`}).join('');
    score=`<section class="card score"><div><div class="eyebrow">Result</div><div class="big">${right}<span style="font-size:22px;color:var(--muted)"> / ${L.length}</span></div></div><div style="flex:1;min-width:180px">${pass?'<b style="font-size:20px;color:var(--ok)">PASSED</b>':'<b style="font-size:20px;color:var(--shu)">NOT PASSED</b>'}<br><span class="muted">Pass line: ${M.pass} (६०%)</span></div><table class="bd">${by}</table></section>`}
  const n=Object.keys(QS.ans).length;
  page('mock',`<section class="card" style="padding:12px 16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><h2 style="margin:0;font-size:17px;flex:1">Mock Test · Set ${QS.set}</h2>${QS.checked?'':'<span class="timer" id="ktm">--:--</span>'}<span class="muted">${L.length} प्रश्न · ${M.min} मिनेट</span></section>
  <p class="muted" style="margin:8px 2px">सबैभन्दा सही उत्तर १ वटा छान्नुहोस्।</p>${score}${L.map((q,i)=>qHTML(q,i)).join('')}
  <div class="foot">${QS.checked?`<a class="btn" href="#sc/${ID}/mock">All sets</a>${QS.set<M.sets?`<a class="btn grad" href="#sc/${ID}/mock/${QS.set+1}">Set ${QS.set+1} →</a>`:''}`:`<span class="muted" id="kcnt">${n} / ${L.length} answered</span><button class="btn grad" id="kcheck">Submit</button>`}</div>`);
  $$('.kx .opt').forEach(b=>b.onclick=()=>{if(QS.checked)return;QS.ans[+b.dataset.i]=+b.dataset.v;b.parentNode.querySelectorAll('.opt').forEach(x=>x.classList.toggle('sel',x===b));const c=$('#kcnt');if(c)c.textContent=Object.keys(QS.ans).length+' / '+L.length+' answered'});
  const ck=$('#kcheck');if(ck)ck.onclick=()=>qCheck();if(!QS.checked)tick()}
function qCheck(){clearInterval(QS.tm);QS.checked=true;const L=QS.list,h=ST('hist',[]);h.unshift({k:QS.set,s:L.filter((q,i)=>QS.ans[i]===q.a).length,n:L.length,d:Date.now()});SS('hist',h.slice(0,30));qPage()}
function tick(){clearInterval(QS.tm);const end=QS.t0+I.mock.min*60e3;const f=()=>{const el=$('#ktm');if(!el||location.hash!==QS.key){clearInterval(QS.tm);return}const s=Math.max(0,Math.round((end-Date.now())/1e3));el.textContent=String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');el.classList.toggle('low',s<300);if(!s)qCheck()};f();QS.tm=setInterval(f,1000)}
/* ---------- 3. Book: one PDF of all important points (view only) ---------- */
function book(){if(!KEY)return page('book',`<h2 style="margin:6px 0 4px">Book</h2><p class="muted">सबै किताबका महत्त्वपूर्ण बुँदा मिलाएको एउटै पुस्तक (४ Unit)।</p>${lockCard()}`);
  page('book',`<h2 style="margin:6px 0 4px">Book · महत्त्वपूर्ण बुँदाहरू</h2><p class="muted">सबै किताबका महत्त्वपूर्ण बुँदा परीक्षाका ४ Unit अनुसार। View only · © BP Nihongo Hub · Binod Paudel.</p><section class="bk" oncontextmenu="return false">${Array.from({length:I.ib.bp},(_,i)=>`<div class="bkwrap"><img loading="lazy" draggable="false" alt="page ${i+1}" data-enc="sc/${ID}/book/imp/p${pad(i+1)}.bin"></div>`).join('')}</section>`);
  const io=new IntersectionObserver(es=>es.forEach(async en=>{if(!en.isIntersecting)return;const im=en.target;io.unobserve(im);try{im.src=URL.createObjectURL(new Blob([await dec(im.dataset.enc)],{type:'image/jpeg'}))}catch(e){}}),{rootMargin:'600px'});$$('.kx img[data-enc]').forEach(im=>io.observe(im))}
async function render(r){const p=r.split('/'),v=p[2]||'points',a=p[3];
  try{await idx()}catch(e){css();return shell('sc','<section class="card" style="padding:22px">Course not found.</section>')}
  try{await getKey()}catch(e){}
  if(v==='points'&&a)return unitPage(+a);if(v==='mock')return mock(a);if(v==='book'||v==='books')return book();return points()}
window.CARE={render};
})();
