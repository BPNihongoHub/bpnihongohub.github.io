// Special courses engine (Driving licence, later Nursing 介護 etc.) — data-driven by course id.
// Route: #sc/<id>[/<view>[/<n>]]  views: home, unit, practice, test, mock, cards, mistakes, dict, books
// Data: sc/<id>/index.json {id,eb,title,titleEn,sub,pass,mock:[{k,name,n,min,pass}],units:[{n,ja,jr,ne,en,ready,free,nq,nt}]}
//       sc/<id>/uNN.json  {n,ja,jr,ne,en,goal,notes:[[ja,jr,ne,blocks]],terms:[[ja,rd,ne,en]],q:[{j,jr,a(1=○,0=×),ne,tr,e:{ne,en},imp}]}
// Book pages: sc/<id>/book/uNN/pNN.jpg (view only). Only free units are public; others show the Subscription card.
// Lock (Nursing thread): units with enc:1 in index.json are sc/<id>/uNN.bin and book/uNN/pNN.bin = 12-byte IV + AES-GCM with the course master key.
//   Key: sc/<id>/keys.json (code wraps, same format as keys-n5.json). Paid/trial/teacher accounts read Firestore secret/<id> (PSH.canKey); others type a code.
//   4-option questions: q.o = options (plain), q.or = options with ruby, a = 0-based index, q.nl = 1 for a Nepali stem, q.pt = part (mock m.pt filters).
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P=()=>window.PSH;const shell=(a,b)=>P().shell(a,b);
const lang=()=>{try{return JSON.parse(localStorage.getItem('rk_lang'))||'ne'}catch(e){return 'ne'}};
const exL=()=>lang()==='ne'?'ne':'en';
const ST=(id,k,d)=>{try{const v=localStorage.getItem('rk_sc_'+id+'_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const SS=(id,k,v)=>{try{localStorage.setItem('rk_sc_'+id+'_'+k,JSON.stringify(v))}catch(e){}};
const IX={},UX={},KY={};
const b64d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function unwrap(id,code){code=(code||'').toUpperCase().replace(/[^0-9A-Z]/g,'');let K;try{K=await fetch('sc/'+id+'/keys.json',{cache:'no-cache'}).then(r=>r.json())}catch(e){return null}const w=K&&K.w&&K.w[code.slice(0,4)];if(code.length!==12||!w)return null;
  try{const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64d(w[0]),iterations:K.it,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
    return await crypto.subtle.importKey('raw',await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(w[1])},k,b64d(w[2])),'AES-GCM',false,['decrypt'])}catch(e){return null}}
async function getKey(I){const id=I.id;if(KY[id]||!I.units.some(u=>u.enc))return KY[id];const S=P(),B=S&&S.be&&S.be();
  if(B&&B.user&&B.api&&S.canKey&&S.canKey(id)){try{const c=await B.api.key(id);if(c){const k=await unwrap(id,c);if(k)return KY[id]=k}}catch(e){}}
  const c=ST(id,'code','');if(c){const k=await unwrap(id,c);if(k)return KY[id]=k;SS(id,'code','')}
  for(const lk of ['rk_code','rk_code_n4','rk_code_n5']){let x='';try{x=JSON.parse(localStorage.getItem(lk)||'""')}catch(e){}if(x){const k=await unwrap(id,x);if(k){SS(id,'code',x);return KY[id]=k}}}/* one ALL-courses code (entered on N3/N4/N5) also opens this course */
  return null}
async function dec(id,url){const b=new Uint8Array(await fetch(url).then(r=>r.arrayBuffer()));return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},KY[id],b.slice(12))}
async function idx(id){if(!IX[id])IX[id]=await fetch('sc/'+id+'/index.json',{cache:'no-cache'}).then(r=>r.json());return IX[id]}
async function unit(id,n){const k=id+n;if(!UX[k]){const f='sc/'+id+'/u'+String(n).padStart(2,'0'),u=(IX[id]&&IX[id].units||[]).find(x=>x.n===n);
  UX[k]=u&&u.enc&&!u.free?JSON.parse(new TextDecoder().decode(await dec(id,f+'.bin'))):await fetch(f+'.json',{cache:'no-cache'}).then(r=>r.json())}return UX[k]}
const isOpen=(I,u)=>u.free||(u.enc?!!KY[I.id]:(P()&&P().be&&P().be().admin));
const pad=n=>String(n).padStart(2,'0');
const UI={furi:true,ne:true,en:false};try{Object.assign(UI,JSON.parse(localStorage.getItem('rk_sc_ui')||'{}'))}catch(e){}
const saveUI=()=>{try{localStorage.setItem('rk_sc_ui',JSON.stringify(UI))}catch(e){}};
const TABS=[['home','家','Home'],['units','課','Units'],['practice','練','Practice'],['mock','試','Mock test'],['cards','札','Flashcards'],['mistakes','誤','Mistakes'],['dict','辞','Dictionary'],['books','本','Books']];
let CSS=false;function css(){if(CSS)return;CSS=true;const s=document.createElement('style');s.textContent=`
.scx .tabsx{display:flex;gap:6px;overflow-x:auto;padding:4px 0 10px;scrollbar-width:none}.scx .tabsx::-webkit-scrollbar{display:none}
.scx .tabsx a{flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:8px 13px;border-radius:999px;border:1.5px solid var(--line);background:var(--paper);color:inherit;text-decoration:none;font-weight:700;font-size:13.5px}
.scx .tabsx a i{font-style:normal;font-family:var(--f-jp)}.scx .tabsx a.on{background:var(--ai);border-color:var(--ai);color:#fff}
.scx .hero{padding:20px;display:flex;gap:16px;align-items:center;background:linear-gradient(120deg,#0b1d48,#1d4aa0);color:#fff;border:0;position:relative;overflow:hidden}
.scx .hero:after{content:var(--scmark,'運');position:absolute;right:-10px;top:-40px;font:900 170px/1 var(--f-jp);opacity:.08}
.scx .hero .eb{color:#f3d27a;font-weight:800;font-size:12px;letter-spacing:3px}.scx .hero h1{margin:4px 0;font-size:26px}.scx .hero p{margin:0;opacity:.85;font-size:14px}
.scx .exinfo{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:12px 0}
.scx .exinfo .card{padding:14px}.scx .exinfo b{font-size:15px}.scx .exinfo small{display:block;color:var(--muted);margin-top:3px}
.scx .ugrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.scx .uc{padding:14px;display:flex;flex-direction:column;gap:6px;text-decoration:none;color:inherit}
.scx .uc .h{display:flex;justify-content:space-between;align-items:center;gap:8px}.scx .uc .h b{font-size:13px;color:var(--ai);letter-spacing:1px}
.scx .uc .t{font:700 17px var(--f-jp)}.scx .uc .t rt{font-size:9px}.scx .uc .ne{font-size:14px}.scx .uc small{color:var(--muted)}
.scx .bdg{font-size:11.5px;font-weight:800;padding:3px 9px;border-radius:999px;background:var(--ai-soft);color:var(--ai);white-space:nowrap}
.scx .bdg.free{background:var(--ok-soft);color:var(--ok)}.scx .bdg.lk{background:var(--shu-soft);color:var(--shu)}.scx .bdg.soon{background:var(--line);color:var(--muted)}
.scx .uc.soon{opacity:.6}.scx .bar{height:6px;border-radius:9px;background:var(--line);overflow:hidden}.scx .bar i{display:block;height:100%;background:var(--ok)}
.scx .note{padding:18px 20px;line-height:1.75}.scx .note h2{font-size:19px;margin:22px 0 8px;padding-left:10px;border-left:5px solid var(--shu)}.scx .note h2 rt{font-size:9px}
.scx .note h2 small{display:block;font-size:14px;color:var(--shu);margin-top:2px}.scx .note h2:first-child{margin-top:0}
.scx .note table{width:100%;border-collapse:collapse;font-size:14px;margin:8px 0}.scx .note th{background:#0b1d48;color:#fff;text-align:left;padding:7px 8px}
.scx .note td{border:1px solid var(--line);padding:7px 8px;vertical-align:top}.scx .note td:first-child{font-weight:700}
.scx .tblw{overflow-x:auto}.scx .tip,.scx .trap{border-radius:12px;padding:10px 14px;margin:8px 0;border-left:5px solid}
.scx .tip{background:var(--ok-soft);border-color:var(--ok)}.scx .trap{background:var(--shu-soft);border-color:var(--shu)}
.scx .tip b,.scx .trap b{display:block;font-size:13px}.scx .tip b{color:var(--ok)}.scx .trap b{color:var(--shu)}
.scx .goal{padding:14px 18px;margin:12px 0}.scx .goal ul{margin:6px 0 0;padding-left:20px}
.scx .acts{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}.scx .acts .btn{flex:1 1 200px}
.scx .q{padding:16px;position:relative;margin-bottom:10px}.scx .q .meta{display:flex;gap:8px;align-items:center;font-size:12.5px;color:var(--muted)}
.scx .q .num{background:var(--ai);color:#fff;border-radius:8px;padding:2px 8px;font-weight:800}.scx .q .num.imp{background:var(--shu)}
.scx .q .stem{font:500 17px/2.1 var(--f-jp);margin:8px 0 2px;padding-right:56px}.scx .q .stem rt{font-size:9.5px}
.scx .q .nep{font-size:14px;color:var(--muted);margin-bottom:8px}
.scx .tf{display:grid;grid-template-columns:1fr 1fr;gap:10px}.scx .tf .opt{justify-content:center;font-size:26px;font-weight:900;padding:10px}
.scx .stamp{position:absolute;right:14px;top:10px;font:900 40px/1 var(--f-jp)}.scx .is-ok .stamp{color:var(--ok)}.scx .is-ng .stamp{color:var(--shu)}
.scx .expl.ok{background:var(--ok-soft);border-color:var(--ok)}.scx .expl.ng{background:var(--shu-soft);border-color:var(--shu)}.scx .expl b.r{color:var(--ok)}.scx .expl b.w{color:var(--shu)}
.scx .bar2{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}
.scx .foot{display:flex;gap:10px;justify-content:flex-end;align-items:center;margin:14px 0 30px;flex-wrap:wrap}
.scx .timer{position:sticky;top:8px;z-index:5;align-self:flex-start;font:800 16px var(--f-disp);background:var(--ink);color:#fff;border-radius:999px;padding:6px 14px;display:inline-block}
.scx .fc{min-height:220px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;cursor:pointer;user-select:none}
.scx .fc .w{font:900 40px var(--f-jp)}.scx .fc .r{color:var(--muted);font-size:16px;margin-top:6px}.scx .fc .m{font-size:22px;font-weight:700}.scx .fc .e{color:var(--muted)}
.scx .bk{display:flex;flex-direction:column;gap:10px;align-items:center;position:relative}.scx .bk img{width:100%;max-width:820px;border-radius:8px;box-shadow:var(--shadow);pointer-events:none;user-select:none}
.scx .bkwrap{position:relative}.scx .bkwrap:after{content:'© BP NIHONGO HUB · BINOD PAUDEL · VIEW ONLY';position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transform:rotate(-30deg);font-weight:900;font-size:24px;color:rgba(200,20,30,.12);pointer-events:none}
.scx .dict input{width:100%;padding:12px 14px;border-radius:14px;border:1.5px solid var(--line);background:var(--paper);color:inherit;font-size:16px}
.scx .muted{color:var(--muted)}
.scx .mcx{display:grid;grid-template-columns:1fr;gap:8px}.scx .mcx .opt{justify-content:flex-start;text-align:left;gap:10px;font:500 15.5px/1.9 var(--f-jp);padding:8px 12px}.scx .mcx .opt rt{font-size:9px}.scx .mcx .opt b.on{flex:0 0 auto;width:26px;height:26px;border-radius:50%;background:var(--line);display:inline-flex;align-items:center;justify-content:center;font:800 13px var(--f-body)}
.scx .scdoc{border:1.5px solid #c99a2e;background:rgba(227,162,0,.08);border-radius:10px;padding:8px 12px;margin-bottom:8px;font-size:15.5px;white-space:pre-line}`;document.head.appendChild(s)}
const tabs=(id,on)=>`<nav class="tabsx" aria-label="Course sections">${TABS.filter(([v])=>!((IX[id]||{}).noTerms&&(v==='cards'||v==='dict'))).map(([v,k,l])=>`<a href="#sc/${id}/${v}" class="${v===on?'on':''}"><i>${k}</i>${l}</a>`).join('')}</nav>`;
const lockCard=(I)=>{I=I||QS.I||{};return `<section class="card" style="padding:22px;text-align:center"><div style="font-size:34px">🔒</div><h2 style="margin:6px 0">Unit 1 is free</h2><p class="muted">The other units open with the subscription${I.price?` · <b>¥${Number(I.price).toLocaleString('en')}</b> / 6 months`:''}.</p><a class="btn grad" href="#pay" data-subgo="1" data-subc="${esc(I.id||'')}">Subscription</a>${I.units&&I.units.some(u=>u.enc)?`<form class="sccode" data-id="${esc(I.id)}" style="display:flex;gap:8px;max-width:420px;margin:14px auto 0"><input placeholder="Code XXXX-XXXXXXXX" autocomplete="off" aria-label="Unlock code" style="flex:1;padding:10px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--paper);color:inherit"><button class="btn">Unlock</button></form><p class="muted scerr" style="min-height:1em"></p>`:''}</section>`};
document.addEventListener('submit',async e=>{const f=e.target.closest&&e.target.closest('form.sccode');if(!f)return;e.preventDefault();const id=f.dataset.id,code=f.querySelector('input').value,er=f.parentNode.querySelector('.scerr'),b=f.querySelector('button');b.disabled=true;
  const k=await unwrap(id,code);if(!k){er.textContent='This code is not correct.';b.disabled=false;return}
  const S=P();let r=true;if(S&&S.bind){try{{const cc=code.toUpperCase().replace(/[^0-9A-Z]/g,'');let all=false;try{const K=await fetch('sc/'+id+'/keys.json').then(r=>r.json());all=!!(K.a&&K.a.includes(cc.slice(0,4)))}catch(e){}r=await S.bind(id,cc,all)}}catch(x){r=true}}
  if(r!==true){er.textContent=r==='signin'?'Please sign in first (Account), then enter the code again.':r==='other'?'This code is already used by another account.':r==='dev3'?'This code is already used on 3 devices.':r==='expired'?'This code has expired (6 months).':'Your account is locked. Please contact the teacher.';b.disabled=false;return}
  KY[id]=k;SS(id,'code',code);render(location.hash.slice(1))});
function page(id,on,inner){css();const I=IX[id]||{};shell('sc',`<div class="scx" style="--scmark:'${String(I.mark==null?'運':I.mark).replace(/[^\p{L}\p{N} ]/gu,'')}'">${tabs(id,on)}${inner}</div>`);window.scrollTo(0,0)}
const resOf=(id)=>ST(id,'res',{});
function unitCard(I,u){const r=resOf(I.id),done=Object.keys(r).filter(k=>+k.split('-')[0]===u.n),ok=done.filter(k=>r[k]).length,op=isOpen(I,u);
  const b=!u.ready?'<span class="bdg soon">Coming soon</span>':!op?'<span class="bdg lk">🔒 Subscription</span>':u.free?'<span class="bdg free">Free</span>':'<span class="bdg">Open</span>';
  const pct=u.nq?Math.round(ok/u.nq*100):0;
  return `<a class="card uc ${u.ready?'':'soon'}" ${u.ready?`href="#sc/${I.id}/unit/${u.n}"`:''}><div class="h"><b>UNIT ${u.n}</b>${b}</div><div class="t">${u.jr}</div><div class="ne">${esc(u.ne)}</div><small>${[u.en,u.nq?u.nq+' questions':''].filter(Boolean).map(esc).join(' · ')}</small>${u.ready&&op?`<div class="bar"><i style="width:${pct}%"></i></div><small>✓ ${ok} / ${u.nq||0} correct</small>`:''}</a>`}
const ugroups=I=>I.groups?I.groups.map(([t,a,b])=>`<h2 style="margin:16px 0 8px">${esc(t)}</h2><section class="ugrid">${I.units.filter(u=>u.n>=a&&u.n<=b).map(u=>unitCard(I,u)).join('')}</section>`).join(''):`<section class="ugrid">${I.units.map(u=>unitCard(I,u)).join('')}</section>`;
function home(I){const M=I.mock||[];
  page(I.id,'home',`<section class="card hero"><div><div class="eb">${esc(I.eb)}</div><h1>${esc(I.title)}</h1><p>${esc(I.titleEn)}</p><p style="margin-top:6px">${esc(I.sub)}</p></div></section>
  <div class="exinfo">${I.info?I.info.map(([t,d])=>`<div class="card"><b>${esc(t)}</b><small>${esc(d)}</small></div>`).join('')+'</div><!--':''}<div class="card"><b>${I.qlang==='ne'?'Provisional licence test':'仮免 Provisional test'}</b><small>50 ○× questions · 30 min · pass 45 or more (90%)</small></div><div class="card"><b>${I.qlang==='ne'?'Full licence test':'本免 Full licence test'}</b><small>90 ○× (1 pt) + 5 hazard pictures (2 pt) · 50 min · pass 90 / 100</small></div><div class="card"><b>How to study</b><small>Unit: read the notes → Practice 10 at a time → Unit test → Mock test</small></div></div>${I.info?'-->':''}
  ${I.groups?'':'<h2 style="margin:16px 0 8px">Units</h2>'}${ugroups(I)}`)}
function units(I){page(I.id,'units',`<h2 style="margin:6px 0 10px">Units · ${I.units.length}</h2>${ugroups(I)}`)}
function blocks(bl){return bl.map(b=>{const k=b[0];
  if(k==='p')return `<p>${esc(b[1])}</p>`;if(k==='ul')return `<ul>${b[1].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
  if(k==='tbl')return `<div class="tblw"><table><tr>${b[1].map(h=>`<th>${esc(h)}</th>`).join('')}</tr>${b[2].map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  if(k==='tip')return `<div class="tip"><b>Easy to remember · सजिलो याद</b>${esc(b[1].replace(/^सजिलो याद: /,''))}</div>`;
  if(k==='trap')return `<div class="trap"><b>Exam trap · परीक्षाको जाल</b>${esc(b[1].replace(/^परीक्षाको जाल: /,''))}</div>`;return ''}).join('')}
async function unitView(I,n){const u=I.units.find(x=>x.n===n);if(!u||!u.ready)return units(I);if(!isOpen(I,u))return page(I.id,'units',lockCard(I));
  const U=await unit(I.id,n);
  page(I.id,'units',`<section class="card hero"><div><div class="eb">UNIT ${n} · ${esc(I.eb)}</div><h1>${U.jr}</h1><p>${esc(U.ne)}</p><p>${esc(U.en)}</p></div></section>
  <div class="acts"><a class="btn grad" href="#sc/${I.id}/practice/${n}">Practice · 10 at a time</a><a class="btn" href="#sc/${I.id}/test/${n}">Unit test · ${U.q.length} questions</a><a class="btn" href="#sc/${I.id}/books/${n}">Book pages</a></div>
  <section class="card goal"><b>${I.qlang==='ne'?'यो पाठमा सिक्ने कुरा':'What you learn · यो पाठमा सिक्ने कुरा'}</b><ul>${U.goal.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></section>
  <section class="card note">${U.notes.map(([ja,jr,ne,bl])=>`<h2>${jr||esc(ne)}${jr?`<small>${esc(ne)}</small>`:''}</h2>${blocks(bl)}`).join('')}
  ${I.noTerms?'':`<h2>${I.qlang==='ne'?'Key words':'重要語句'}<small>${I.qlang==='ne'?'':'Key words · महत्त्वपूर्ण शब्द'}</small></h2><div class="tblw"><table>${termHead(U.terms)}${U.terms.map((t,i)=>`<tr><td>${i+1}</td>${t.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`}</section>
  <div class="acts"><a class="btn grad" href="#sc/${I.id}/practice/${n}">Start practice</a><a class="btn" href="#sc/${I.id}/cards/${n}">Flashcards</a></div>`)}
/* ---- quiz (practice 10/page, unit test all, mock timed, mistakes) ---- */
const termHead=T=>T.length&&T[0].length===2?'<tr><th>#</th><th>नेपाली</th><th>English</th></tr>':'<tr><th>#</th><th>言葉</th><th>読み方</th><th>नेपाली</th><th>English</th></tr>';
const QS={};
function qStart(I,mode,list,title,opt){Object.assign(QS,{id:I.id,I,mode,list,title,page:0,size:mode==='practice'||mode==='mistakes'?10:list.length,ans:{},checked:false,opt:opt||{},t0:Date.now(),key:location.hash});qPage()}
function qHTML(q,i,gi){const a=QS.ans[i],ok=QS.checked&&a===q.a,lk=exL();
  return `<article class="card q ${QS.checked?(ok?'is-ok':'is-ng'):''}"><div class="meta"><span class="num ${q.imp?'imp':''}">${gi+1}</span><span>Unit ${q.u}${q.w?' · <b>'+q.w+' points · situation</b>':''}${q.imp?' · <b style="color:var(--shu)">exam favourite</b>':''}</span></div>${QS.checked?`<div class="stamp">${ok?'〇':'✕'}</div>`:''}
  ${q.ob?'<span class="bdg" style="background:#e3a200;color:#fff">Out of book</span>':''}<div class="stem" ${QS.I.qlang==='ne'||q.nl?'style="font-family:var(--f-body);line-height:1.7"':''}>${q.doc?`<div class="scdoc">${UI.furi?q.docr:esc(q.doc)}</div>`:''}${QS.I.qlang==='ne'||q.nl?esc(q.j):UI.furi?q.jr:esc(q.j)}</div>${QS.I.qlang==='ne'||q.nl?(UI.en?`<div class="nep">${esc(q.tr)}</div>`:''):UI.ne||QS.checked?`<div class="nep">${esc(lk==='ne'?q.ne:q.tr)}</div>`:''}
  ${q.o?`<div class="mcx">${q.o.map((t,v)=>{let c='';if(QS.checked){if(v===q.a)c='right';else if(a===v)c='wrong'}else if(a===v)c='sel';return `<button class="opt ${c}" data-i="${i}" data-v="${v}" ${QS.checked?'disabled':''}><b class="on">${v+1}</b><span>${UI.furi&&q.or&&!q.nl?q.or[v]:esc(t)}</span></button>`}).join('')}</div>`:`<div class="tf">${[1,0].map(v=>{let c='';if(QS.checked){if(v===q.a)c='right';else if(a===v)c='wrong'}else if(a===v)c='sel';return `<button class="opt ${c}" data-i="${i}" data-v="${v}" ${QS.checked?'disabled':''} aria-label="${v?'True':'False'}">${v?'○':'×'}</button>`}).join('')}</div>`}
  ${QS.checked?`<div class="expl ${ok?'ok':'ng'}"><b class="${ok?'r':'w'}">${ok?'Correct':a==null?'Not answered':'Wrong'}</b> · Answer <b>${q.o?(q.a+1)+'. '+esc(q.o[q.a]):q.a?'○':'×'}</b><div style="margin-top:4px">${esc(q.e[lk]||q.e.en)}</div></div>`:''}</article>`}
function qPage(){const I=QS.I,L=QS.list,pages=Math.ceil(L.length/QS.size),from=QS.page*QS.size,qs=L.slice(from,from+QS.size);let right=0;
  let tot=qs.length;if(QS.checked)qs.forEach((q,i)=>{if(QS.ans[i]===q.a)right+=(q.w||1)});if(qs.some(q=>q.w))tot=qs.reduce((s,q)=>s+(q.w||1),0);
  const tab=QS.mode==='mock'?'mock':QS.mode==='mistakes'?'mistakes':QS.mode==='test'?'units':'practice';
  let score='';if(QS.checked){const need=QS.mode==='mock'?QS.opt.pass:Math.ceil(qs.length*(I.pass||.9)),pass=right>=need;
    score=`<section class="card score"><div><div class="eyebrow">Result · 結果</div><div class="big">${right}<span style="font-size:22px;color:var(--muted)"> / ${tot}${tot!==qs.length?' pts':''}</span></div></div><div style="flex:1;min-width:180px">${QS.mode==='practice'||QS.mode==='mistakes'?(right===qs.length?'<b>Perfect! 満点</b>':right>=qs.length*.9?'<b>Very good!</b>':'Read the explanations and try again.'):(pass?`<b style="font-size:20px;color:var(--ok)">PASSED 合格</b><br><span class="muted">Pass line: ${need}</span>`:`<b style="font-size:20px;color:var(--shu)">NOT PASSED 不合格</b><br><span class="muted">Pass line: ${need}. Review the mistakes and try again.</span>`)}</div></section>`}
  const n=Object.keys(QS.ans).length;
  page(QS.id,tab,`<section class="card" style="padding:14px 16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><h2 style="margin:0;font-size:18px;flex:1">${esc(QS.title)}</h2>${QS.mode==='mock'&&!QS.checked?'<span class="timer" id="sctm">--:--</span>':''}
  <span class="muted">${pages>1?`Page ${QS.page+1} / ${pages} · `:''}${L.length} questions</span>${I.qlang==='ne'?(QS.mode==='mock'?'':`<button class="chip ${UI.en?'on':''}" id="scen">English</button>`):`<button class="chip ${UI.furi?'on':''}" id="scfuri"><ruby>振<rt>ふ</rt></ruby> Furigana</button>${QS.mode==='mock'?'':`<button class="chip ${UI.ne?'on':''}" id="scne">${exL()==='ne'?'नेपाली':'English'}</button>`}`}</section>
  <p class="muted" style="margin:8px 2px">${I.qtype==='mc'?'सबैभन्दा सही उत्तर छान्नुहोस्। Choose the best answer.':I.qlang==='ne'?'Choose ○ if the statement is correct, × if it is wrong.':'正しいものは ○、まちがっているものは × を選んでください。 Choose ○ if correct, × if wrong.'}</p>${score}
  ${qs.map((q,i)=>qHTML(q,i,from+i)).join('')}
  <div class="foot">${QS.checked?(QS.page+1<pages?`<button class="btn grad" id="scnext">Next question →</button>`:`<a class="btn" href="#sc/${QS.id}/${QS.mode==='practice'||QS.mode==='test'?'unit/'+(QS.opt.u||1):tab}">Finish</a><button class="btn grad" id="scagain">Try again</button>`):`<span class="muted" id="sccnt">${n} / ${qs.length} answered</span><button class="btn grad" id="sccheck">${QS.mode==='practice'||QS.mode==='mistakes'?'Check answers':'Submit'}</button>`}</div>`);
  const fu=$('#scfuri');if(fu)fu.onclick=()=>{UI.furi=!UI.furi;saveUI();qPage()};const en=$('#scen');if(en)en.onclick=()=>{UI.en=!UI.en;saveUI();qPage()};const ne=$('#scne');if(ne)ne.onclick=()=>{UI.ne=!UI.ne;saveUI();qPage()};
  $$('.scx .opt').forEach(b=>b.onclick=()=>{if(QS.checked)return;QS.ans[+b.dataset.i]=+b.dataset.v;b.parentNode.querySelectorAll('.opt').forEach(x=>x.classList.toggle('sel',x===b));const c=$('#sccnt');if(c)c.textContent=Object.keys(QS.ans).length+' / '+qs.length+' answered'});
  const ck=$('#sccheck');if(ck)ck.onclick=()=>qCheck(qs);
  const nx=$('#scnext');if(nx)nx.onclick=()=>{QS.page++;QS.ans={};QS.checked=false;qPage()};
  const ag=$('#scagain');if(ag)ag.onclick=()=>{QS.page=0;QS.ans={};QS.checked=false;QS.t0=Date.now();if(QS.mode!=='test')QS.list=shuffle(QS.list.slice());qPage()};
  if(QS.mode==='mock'&&!QS.checked)tick(qs)}
function qCheck(qs){clearInterval(QS.tm);QS.checked=true;const r=ST(QS.id,'res',{}),w=ST(QS.id,'wrong',{});
  qs.forEach((q,i)=>{const k=q.u+'-'+q.k,ok=QS.ans[i]===q.a;r[k]=ok?1:0;if(ok)delete w[k];else w[k]=1});SS(QS.id,'res',r);SS(QS.id,'wrong',w);
  if(QS.mode==='test'||QS.mode==='mock'){const h=ST(QS.id,'hist',[]);h.unshift({m:QS.mode,t:QS.title,s:qs.filter((q,i)=>QS.ans[i]===q.a).length,n:qs.length,d:Date.now()});SS(QS.id,'hist',h.slice(0,30))}
  qPage();window.scrollTo(0,0)}
function tick(qs){clearInterval(QS.tm);const end=QS.t0+QS.opt.min*60e3;const f=()=>{const el=$('#sctm');if(!el||location.hash!==QS.key){clearInterval(QS.tm);return}const s=Math.max(0,Math.round((end-Date.now())/1e3));el.textContent=String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');if(!s)qCheck(qs)};f();QS.tm=setInterval(f,1000)}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const tagQ=(U)=>U.q.map((q,k)=>Object.assign({u:U.n,k},q));
async function openUnits(I){const L=[];for(const u of I.units)if(u.ready&&isOpen(I,u))L.push(await unit(I.id,u.n));return L}
async function practice(I,n){if(!n){const op=I.units.filter(u=>u.ready&&isOpen(I,u));
    return page(I.id,'practice',`<h2 style="margin:6px 0 4px">Practice</h2><p class="muted">10 questions at a time. After checking you see 〇 / ✕ and the reason for every question.</p><section class="ugrid">${op.map(u=>`<a class="card uc" href="#sc/${I.id}/practice/${u.n}"><div class="h"><b>UNIT ${u.n}</b><span class="bdg">${u.nq} q</span></div><div class="t">${u.jr}</div><div class="ne">${esc(u.ne)}</div></a>`).join('')}<a class="card uc" href="#sc/${I.id}/practice/all"><div class="h"><b>ALL OPEN UNITS</b><span class="bdg">Mixed</span></div><div class="t">${I.qlang==='ne'?'Random':'ランダム'}</div><div class="ne">Random questions from every open unit</div></a></section>`)}
  if(n==='all'){const L=(await openUnits(I)).flatMap(tagQ);return qStart(I,'practice',shuffle(L),'Practice · all open units',{u:1})}
  const u=I.units.find(x=>x.n===+n);if(!u||!u.ready)return practice(I);if(!isOpen(I,u))return page(I.id,'practice',lockCard(I));
  const U=await unit(I.id,+n);qStart(I,'practice',shuffle(tagQ(U)),`Practice · Unit ${n} ${U.ja}`,{u:+n})}
async function test(I,n){const u=I.units.find(x=>x.n===+n);if(!u||!u.ready)return units(I);if(!isOpen(I,u))return page(I.id,'units',lockCard(I));
  const U=await unit(I.id,+n);qStart(I,'test',tagQ(U),`Unit test · Unit ${n} ${U.ja} (pass ${Math.round((I.pass||.9)*100)}%)`,{u:+n})}
async function mock(I,k){const M=I.mock||[];if(!k){const h=ST(I.id,'hist',[]).filter(x=>x.m==='mock');const nOpen=I.units.filter(u=>u.ready&&isOpen(I,u)).length;
    return page(I.id,'mock',`<h2 style="margin:6px 0 4px">Mock test</h2><p class="muted">Same pattern and time as the real test. Questions are drawn from every open unit${nOpen<I.units.length?' (more units are coming, so the mock grows as they open)':''}.</p>
    <section class="ugrid">${M.map(m=>`<a class="card uc" href="#sc/${I.id}/mock/${m.k}"><div class="h"><b>${esc(m.name)}</b><span class="bdg">${m.min} min</span></div><div class="t">${m.n} ${I.qlang==='ne'?'questions':'問'} · ${I.qtype==='mc'?'4 choices':'○×'}</div><small>Pass: ${m.pass}${m.w2?' / '+(m.n+m.w2)+' points':' or more'}</small></a>`).join('')}${I.info?'':`<div class="card uc soon"><div class="h"><b>${I.qlang==='ne'?'Full licence':'本免 Full licence'}</b><span class="bdg soon">Coming soon</span></div><div class="t">${I.qlang==='ne'?'95 questions':'95 問'} · 50 min</div><small>90 ○× + 5 hazard pictures · pass 90 / 100</small></div>`}</section>
    ${h.length?`<h3 style="margin:16px 0 6px">History</h3><section class="card" style="padding:12px 16px">${h.map(x=>`<div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span>${new Date(x.d).toLocaleDateString()} · ${esc(x.t)}</span><b>${x.s} / ${x.n}</b></div>`).join('')}</section>`:''}`)}
  const m=M.find(x=>x.k===k);if(!m)return mock(I);let L=shuffle((await openUnits(I)).flatMap(tagQ).filter(q=>!m.pt||m.pt.includes(q.pt)));
  if(m.w2){const H=L.filter(q=>q.ob).slice(0,m.w2).map(q=>Object.assign({},q,{w:2}));const hs=new Set(H.map(q=>q.u+'-'+q.k));L=L.filter(q=>!hs.has(q.u+'-'+q.k)).slice(0,m.n-H.length).concat(H)}else L=L.slice(0,m.n);
  const full=m.n+(m.w2||0),tp=L.reduce((s,q)=>s+(q.w||1),0),pass=Math.round(m.pass*tp/full);qStart(I,'mock',L,`${m.name} mock · ${L.length} questions · ${m.min} min`,{min:Math.max(1,Math.round(m.min*L.length/m.n)),pass})}
async function mistakes(I,go){const w=ST(I.id,'wrong',{});const keys=Object.keys(w);const L=[];
  for(const u of I.units)if(u.ready&&isOpen(I,u)&&keys.some(k=>+k.split('-')[0]===u.n)){const U=await unit(I.id,u.n);tagQ(U).forEach(q=>{if(w[q.u+'-'+q.k])L.push(q)})}
  if(go&&L.length)return qStart(I,'mistakes',shuffle(L),'Mistakes · '+L.length+' questions',{u:1});
  page(I.id,'mistakes',`<h2 style="margin:6px 0 4px">Mistakes</h2><p class="muted">Every question you got wrong is saved here until you answer it correctly.</p>${L.length?`<div class="acts"><a class="btn grad" href="#sc/${I.id}/mistakes/go">Practise ${L.length} mistakes</a></div><section class="card" style="padding:12px 16px">${L.map(q=>`<div style="padding:8px 0;border-bottom:1px solid var(--line)"><span class="muted">Unit ${q.u} · Answer ${q.o?(q.a+1)+'. '+esc(q.o[q.a]):q.a?'○':'×'}</span><div>${esc(q.j)}</div></div>`).join('')}</section>`:'<section class="card" style="padding:22px;text-align:center">No mistakes yet. Do a practice or a unit test first.</section>'}`)}
async function cards(I,n){const L=[];for(const U of await openUnits(I))if(!n||U.n===+n)U.terms.forEach(t=>L.push(t.concat(U.n)));if(!L.length)return page(I.id,'cards','<section class="card" style="padding:22px">No cards yet.</section>');
  let i=0,back=false;const draw=()=>{const t=L[i];page(I.id,'cards',`<h2 style="margin:6px 0 4px">Flashcards</h2><p class="muted">Tap the card to see the meaning. ${L.length} words${n?' · Unit '+n:''}.</p>
    <section class="card fc" id="scfc">${t.length===3?(back?`<div class="m">${esc(t[1])}</div><div class="r">${esc(t[0])}</div>`:`<div class="w" style="font-family:var(--f-body);font-size:30px">${esc(t[0])}</div>`):back?`<div class="m">${esc(t[2])}</div><div class="e">${esc(t[3])}</div><div class="r">${esc(t[0])} · ${esc(t[1])}</div>`:`<div class="w">${esc(t[0])}</div><div class="r">${esc(t[1])}</div>`}</section>
    <div class="foot" style="justify-content:space-between"><button class="btn" id="scprev">← Back</button><span class="muted">${i+1} / ${L.length} · Unit ${t[t.length-1]}</span><button class="btn grad" id="scnx">Next →</button></div>`);
    $('#scfc').onclick=()=>{back=!back;draw()};$('#scprev').onclick=()=>{i=(i-1+L.length)%L.length;back=false;draw()};$('#scnx').onclick=()=>{i=(i+1)%L.length;back=false;draw()}};draw()}
async function dict(I){const L=[];for(const U of await openUnits(I))U.terms.forEach(t=>L.push(t.concat(U.n)));
  const draw=q=>{const f=L.filter(t=>!q||t.slice(0,-1).join(' ').toLowerCase().includes(q.toLowerCase()));const two=L.length&&L[0].length===3;$('#scdl').innerHTML=`<table><tr>${two?'<th>नेपाली</th><th>English</th>':'<th>言葉</th><th>読み方</th><th>नेपाली</th><th>English</th>'}<th>Unit</th></tr>${f.map(t=>`<tr>${t.slice(0,-1).map(c=>`<td>${esc(c)}</td>`).join('')}<td>${t[t.length-1]}</td></tr>`).join('')}</table>`};
  page(I.id,'dict',`<h2 style="margin:6px 0 8px">Dictionary</h2><div class="dict"><input id="scq" placeholder="Search…" aria-label="Search"></div><section class="card note" style="margin-top:10px"><div class="tblw" id="scdl"></div></section>`);
  draw('');$('#scq').oninput=e=>draw(e.target.value.trim())}
function books(I,n){if(!n){return page(I.id,'books',`<h2 style="margin:6px 0 4px">Books</h2><p class="muted">${esc(I.bookNote||'One book per unit: notes, key words, 50 ○× questions and answers with explanations.')}</p><section class="ugrid">${I.units.map(u=>`<a class="card uc ${u.ready?'':'soon'}" ${u.ready?`href="#sc/${I.id}/books/${u.n}"`:''}><div class="h"><b>BOOK · UNIT ${u.n}</b>${!u.ready?'<span class="bdg soon">Coming soon</span>':isOpen(I,u)?(u.free?'<span class="bdg free">Free</span>':'<span class="bdg">Open</span>'):'<span class="bdg lk">🔒 Subscription</span>'}</div><div class="t">${u.jr}</div><div class="ne">${esc(u.ne)}</div></a>`).join('')}</section>`)}
  const u=I.units.find(x=>x.n===+n);if(!u||!u.ready)return books(I);if(!isOpen(I,u))return page(I.id,'books',lockCard(I));
  const pages=u.bp||14;page(I.id,'books',`<h2 style="margin:6px 0 4px">Book · Unit ${n}</h2><p class="muted">View only. © BP Nihongo Hub · Binod Paudel. Copying or sharing is not allowed.</p><section class="bk" oncontextmenu="return false">${Array.from({length:pages},(_,i)=>`<div class="bkwrap"><img loading="lazy" draggable="false" alt="page ${i+1}" ${u.enc&&!u.free?`data-enc="sc/${I.id}/book/u${pad(n)}/p${pad(i+1)}.bin"`:`src="sc/${I.id}/book/u${pad(n)}/p${pad(i+1)}.jpg"`}></div>`).join('')}</section>`)
  if(u.enc&&!u.free){const io=new IntersectionObserver(es=>es.forEach(async en=>{if(!en.isIntersecting)return;const im=en.target;io.unobserve(im);try{im.src=URL.createObjectURL(new Blob([await dec(I.id,im.dataset.enc)],{type:'image/jpeg'}))}catch(e){}}),{rootMargin:'600px'});$$('.scx img[data-enc]').forEach(im=>io.observe(im))}}
async function render(r){const p=r.split('/'),id=p[1]||'drive',v=p[2]||'home',n=p[3];let I;
  try{I=await idx(id)}catch(e){css();return shell('sc','<section class="card" style="padding:22px">Course not found.</section>')}
  try{await getKey(I)}catch(e){}
  if(v==='home')return home(I);if(v==='units')return units(I);if(v==='unit')return unitView(I,+n);if(v==='practice')return practice(I,n);if(v==='test')return test(I,n);
  if(v==='mock')return mock(I,n);if(v==='mistakes')return mistakes(I,n==='go');if(v==='cards')return cards(I,n);if(v==='dict')return dict(I);if(v==='books')return books(I,n);return home(I)}
window.SC={render};
})();
