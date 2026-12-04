// Nursing 介護 (SSW1) course — own layout built around the two real exams (Binod 2026-12-04: not the JLPT/unit layout).
// Route: #sc/care[/<view>[/<arg>]]  views: home, skill, area/<k>, topic/<id>, jp, words/<n>, cards/<n>, jpq/<pt>, mock, mock/<k>-<set>, mistakes, books[/<n>]
// Data: sc/care/index.json {areas:[{k,ja,ne,n}], topics:[{id,u,a,ja,jr,ne,nq}], jps:[{pt,k,ja,ne,n}], mocks:[{k,name,n,min,pass,q:{area:n}}], units:[{n,ja,ne,ready,free,enc,bp}]}
//       sc/care/uNN.json|.bin {notes:[[ja,jr,ne,blocks,tid]], terms:[[w,rd,ne,en]], q:[{j,jr,o,or,a,pt,tp,nl,ob,doc,docr,e}]}
// Lock: same scheme as sc.js (12-byte IV + AES-GCM, keys.json code wraps, PSH.canKey/bind). Only Unit 1 topics are free.
(function(){
const ID='care';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P=()=>window.PSH;const shell=(a,b)=>P().shell(a,b);
const ST=(k,d)=>{try{const v=localStorage.getItem('rk_sc2_'+ID+'_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const SS=(k,v)=>{try{localStorage.setItem('rk_sc2_'+ID+'_'+k,JSON.stringify(v))}catch(e){}};
let I=null,KEY=null;const UX={};
const b64d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const pad=n=>String(n).padStart(2,'0');
async function unwrap(code){code=(code||'').toUpperCase().replace(/[^0-9A-Z]/g,'');let K;try{K=await fetch('sc/'+ID+'/keys.json',{cache:'no-cache'}).then(r=>r.json())}catch(e){return null}const w=K&&K.w&&K.w[code.slice(0,4)];if(code.length!==12||!w)return null;
  try{const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64d(w[0]),iterations:K.it,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
    return await crypto.subtle.importKey('raw',await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(w[1])},k,b64d(w[2])),'AES-GCM',false,['decrypt'])}catch(e){return null}}
async function getKey(){if(KEY)return KEY;const S=P(),B=S&&S.be&&S.be();
  if(B&&B.user&&B.api&&S.canKey&&S.canKey(ID)){try{const c=await B.api.key(ID);if(c){const k=await unwrap(c);if(k)return KEY=k}}catch(e){}}
  const c=ST('code','');if(c){const k=await unwrap(c);if(k)return KEY=k;SS('code','')}return null}
async function dec(url){const b=new Uint8Array(await fetch(url).then(r=>r.arrayBuffer()));return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},KEY,b.slice(12))}
async function idx(){if(!I)I=await fetch('sc/'+ID+'/index.json',{cache:'no-cache'}).then(r=>r.json());return I}
const U_=n=>I.units.find(u=>u.n===n);
const open=n=>{const u=U_(n);return !!u&&u.ready&&(u.free||!!KEY)};
async function unit(n){if(!UX[n]){const f='sc/'+ID+'/u'+pad(n),u=U_(n);
  const U=u.free?await fetch(f+'.json',{cache:'no-cache'}).then(r=>r.json()):JSON.parse(new TextDecoder().decode(await dec(f+'.bin')));
  U.q.forEach((q,k)=>{q.u=n;q.k=k});UX[n]=U}return UX[n]}
async function openUnits(){const L=[];for(const u of I.units)if(open(u.n))L.push(await unit(u.n));return L}
const UI={furi:true};try{Object.assign(UI,JSON.parse(localStorage.getItem('rk_sc_ui')||'{}'))}catch(e){}
const saveUI=()=>{try{localStorage.setItem('rk_sc_ui',JSON.stringify(UI))}catch(e){}};
const TABS=[['home','家','Home'],['skill','技','介護技能'],['jp','日','介護日本語'],['mock','試','Mock test'],['mistakes','誤','Mistakes'],['books','本','Books']];
let CSS=false;function css(){if(CSS)return;CSS=true;const s=document.createElement('style');s.textContent=`
.kx .tabsx{display:flex;gap:6px;overflow-x:auto;padding:4px 0 10px;scrollbar-width:none}.kx .tabsx::-webkit-scrollbar{display:none}
.kx .tabsx a{flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:8px 13px;border-radius:999px;border:1.5px solid var(--line);background:var(--paper);color:inherit;text-decoration:none;font-weight:700;font-size:13.5px}
.kx .tabsx a i{font-style:normal;font-family:var(--f-jp)}.kx .tabsx a.on{background:var(--ai);border-color:var(--ai);color:#fff}
.kx .hero{padding:20px;background:linear-gradient(120deg,#0b1d48,#1d4aa0);color:#fff;border:0;position:relative;overflow:hidden}
.kx .imps{color:#e5193f;font-weight:800}.kx .unith{margin:12px 2px 6px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.kx .unith small{flex-basis:100%;color:var(--muted)}
.kx .hero:after{content:'介';position:absolute;right:-10px;top:-40px;font:900 170px/1 var(--f-jp);opacity:.08}
.kx .hero .eb{color:#f3d27a;font-weight:800;font-size:12px;letter-spacing:3px}.kx .hero h1{margin:4px 0;font-size:25px}.kx .hero p{margin:0;opacity:.88;font-size:14px}.kx .hero rt{font-size:9px}
.kx .big3{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin:14px 0}
.kx .sec{padding:16px;text-decoration:none;color:inherit;display:flex;flex-direction:column;gap:6px;border-top:5px solid var(--ai)}
.kx .sec.s2{border-top-color:var(--shu)}.kx .sec.s3{border-top-color:#e3a200}
.kx .sec .k{font:900 30px/1 var(--f-jp)}.kx .sec b{font-size:17px}.kx .sec small{color:var(--muted);line-height:1.5}
.kx .steps{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 2px}.kx .steps span{background:var(--ai-soft);color:var(--ai);font-weight:800;font-size:12.5px;border-radius:999px;padding:4px 10px}
.kx .ugrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.kx .uc{padding:14px;display:flex;flex-direction:column;gap:6px;text-decoration:none;color:inherit}
.kx .uc .h{display:flex;justify-content:space-between;align-items:center;gap:8px}.kx .uc .h b{font-size:12.5px;color:var(--ai);letter-spacing:1px}
.kx .uc .t{font:700 16.5px var(--f-jp)}.kx .uc .t rt{font-size:9px}.kx .uc .ne{font-size:14.5px;font-weight:600}.kx .uc small{color:var(--muted)}
.kx .bdg{font-size:11.5px;font-weight:800;padding:3px 9px;border-radius:999px;background:var(--ai-soft);color:var(--ai);white-space:nowrap}
.kx .bdg.free{background:var(--ok-soft);color:var(--ok)}.kx .bdg.lk{background:var(--shu-soft);color:var(--shu)}.kx .bdg.soon{background:var(--line);color:var(--muted)}
.kx .uc.soon{opacity:.6}.kx .bar{height:6px;border-radius:9px;background:var(--line);overflow:hidden}.kx .bar i{display:block;height:100%;background:var(--ok)}
.kx .areah{display:flex;align-items:baseline;gap:10px;margin:20px 0 8px;flex-wrap:wrap}.kx .areah h2{margin:0;font-size:19px}.kx .areah small{color:var(--muted)}
.kx .note{padding:18px 20px;line-height:1.75}.kx .note h2{font-size:19px;margin:0 0 8px;padding-left:10px;border-left:5px solid var(--shu)}.kx .note h2 small{display:block;font-size:14px;color:var(--shu);margin-top:2px}.kx .note h2 rt{font-size:9px}
.kx .note h3{font-size:15px;margin:16px 0 6px;color:var(--ai)}
.kx .note table{width:100%;border-collapse:collapse;font-size:14px;margin:8px 0}.kx .note th{background:#0b1d48;color:#fff;text-align:left;padding:7px 8px}
.kx .note td{border:1px solid var(--line);padding:7px 8px;vertical-align:top}.kx .tblw{overflow-x:auto}
.kx .acts{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}.kx .acts .btn{flex:1 1 200px}
.kx .divh{display:flex;align-items:center;gap:10px;margin:22px 0 10px;font-weight:800;color:var(--shu)}.kx .divh:after{content:'';flex:1;height:2px;background:var(--shu-soft)}
.kx .q{padding:16px;position:relative;margin-bottom:10px}.kx .q .meta{display:flex;gap:8px;align-items:center;font-size:12.5px;color:var(--muted);flex-wrap:wrap}
.kx .q .num{background:var(--ai);color:#fff;border-radius:8px;padding:2px 8px;font-weight:800}
.kx .q .stem{font:500 17px/2.1 var(--f-jp);margin:8px 0 6px;padding-right:50px}.kx .q .stem rt{font-size:9.5px}.kx .q .stem.nl{font-family:var(--f-body);line-height:1.7}
.kx .mcx{display:grid;grid-template-columns:1fr;gap:8px}.kx .mcx .opt{justify-content:flex-start;text-align:left;gap:10px;font:500 15.5px/1.9 var(--f-jp);padding:8px 12px}.kx .mcx .opt rt{font-size:9px}.kx .mcx .opt.nl{font-family:var(--f-body);line-height:1.6}
.kx .mcx .opt b.on{flex:0 0 auto;width:26px;height:26px;border-radius:50%;background:var(--line);display:inline-flex;align-items:center;justify-content:center;font:800 13px var(--f-body)}
.kx .stamp{position:absolute;right:14px;top:10px;font:900 38px/1 var(--f-jp)}.kx .is-ok .stamp{color:var(--ok)}.kx .is-ng .stamp{color:var(--shu)}
.kx .expl.ok{background:var(--ok-soft);border-color:var(--ok)}.kx .expl.ng{background:var(--shu-soft);border-color:var(--shu)}.kx .expl b.r{color:var(--ok)}.kx .expl b.w{color:var(--shu)}
.kx .scdoc{border:1.5px solid #c99a2e;background:rgba(227,162,0,.08);border-radius:10px;padding:8px 12px;margin-bottom:8px;font-size:15.5px;white-space:pre-line}
.kx .foot{display:flex;gap:10px;justify-content:flex-end;align-items:center;margin:14px 0 30px;flex-wrap:wrap}
.kx .timer{position:sticky;top:8px;z-index:5;font:800 17px var(--f-disp);background:#0b1d48;color:#fff;border-radius:999px;padding:6px 14px;display:inline-block;box-shadow:0 0 0 2px #f3d27a}
.kx .timer.low{background:var(--shu)}
.kx .score{display:flex;gap:16px;align-items:center;padding:16px 18px;flex-wrap:wrap;margin-bottom:10px}.kx .score .big{font:900 40px var(--f-disp)}
.kx .fc{min-height:220px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;cursor:pointer;user-select:none}
.kx .fc .w{font:900 38px var(--f-jp)}.kx .fc .r{color:var(--muted);font-size:16px;margin-top:6px}.kx .fc .m{font-size:22px;font-weight:700}.kx .fc .e{color:var(--muted)}
.kx .bk{display:flex;flex-direction:column;gap:10px;align-items:center}.kx .bk img{width:100%;max-width:820px;border-radius:8px;box-shadow:var(--shadow);pointer-events:none;user-select:none}
.kx .bkwrap{position:relative}.kx .bkwrap:after{content:'© BP NIHONGO HUB · BINOD PAUDEL · VIEW ONLY';position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transform:rotate(-30deg);font-weight:900;font-size:24px;color:rgba(200,20,30,.12);pointer-events:none}
.kx .muted{color:var(--muted)}.kx .setg{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin:8px 0 4px}.kx .setg a{padding:12px;text-align:center;text-decoration:none;color:inherit;font-weight:800}.kx .setg a small{display:block;font-weight:600;color:var(--muted)}`;document.head.appendChild(s)}
const tabs=on=>`<nav class="tabsx" aria-label="Nursing sections">${TABS.map(([v,k,l])=>`<a href="#sc/${ID}/${v}" class="${v===on?'on':''}"><i>${k}</i>${l}</a>`).join('')}</nav>`;
function page(on,inner){css();shell('sc',`<div class="kx">${tabs(on)}${inner}</div>`);window.scrollTo(0,0)}
const lockCard=()=>`<section class="card" style="padding:22px;text-align:center"><div style="font-size:30px">🔒</div><h2 style="margin:6px 0">Open every topic</h2><p class="muted">Unit 1 (मर्यादा र स्वतन्त्रता) is free. Everything else opens with the subscription · <b>¥${Number(I.price||2000).toLocaleString('en')}</b> / 6 months.</p><a class="btn grad" href="#pay" data-subgo="1" data-subc="${ID}">Subscription</a><form class="kcode" style="display:flex;gap:8px;max-width:420px;margin:14px auto 0"><input placeholder="Code XXXX-XXXXXXXX" autocomplete="off" aria-label="Unlock code" style="flex:1;padding:10px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--paper);color:inherit"><button class="btn">Unlock</button></form><p class="muted kerr" style="min-height:1em"></p></section>`;
document.addEventListener('submit',async e=>{const f=e.target.closest&&e.target.closest('form.kcode');if(!f)return;e.preventDefault();const code=f.querySelector('input').value,er=f.parentNode.querySelector('.kerr'),b=f.querySelector('button');b.disabled=true;
  const k=await unwrap(code);if(!k){er.textContent='This code is not correct.';b.disabled=false;return}
  const S=P(),cc=code.toUpperCase().replace(/[^0-9A-Z]/g,'');let r=true,all=false;try{const K=await fetch('sc/'+ID+'/keys.json').then(r=>r.json());all=!!(K.a&&K.a.includes(cc.slice(0,4)))}catch(x){}
  if(S&&S.bind){try{r=await S.bind(ID,cc,all)}catch(x){r=true}}
  if(r!==true){er.textContent=r==='signin'?'Please sign in first (Account), then enter the code again.':r==='other'?'This code is already used by another account.':r==='dev3'?'This code is already used on 3 devices.':r==='expired'?'This code has expired (6 months).':'Your account is locked. Please contact the teacher.';b.disabled=false;return}
  KEY=k;SS('code',code);render(location.hash.slice(1))});
const RES=()=>ST('res',{});
const badge=(u,extra)=>{const x=U_(u);return !x||!x.ready?'<span class="bdg soon">Coming soon</span>':x.free?'<span class="bdg free">Free</span>':KEY?`<span class="bdg">${extra||'Open'}</span>`:'<span class="bdg lk">🔒</span>'};
function topicDone(t){const r=RES();let ok=0,n=0;for(const k in r){const [u,,tp]=k.split('|');if(tp===t.id){n++;if(r[k])ok++}}return {ok,n}}
/* ---------- home ---------- */
function home(){const ts=I.topics||[],ready=ts.length;
  page('home',`<section class="card hero"><div class="eb">${esc(I.eb)}</div><h1>介護 Nursing care</h1><p>特定技能1号 介護 · two exams, one course</p></section>
  <div class="big3">
   <a class="card sec" href="#sc/${ID}/skill"><span class="k">技</span><b>介護技能評価試験</b><small>45 प्रश्न · 60 मिनेट · नेपालीमा। ${I.areas.length-1} भाग: ${I.areas.filter(a=>a.k!=='jitsugi').map(a=>esc(a.ja)).join(' · ')}।</small><div class="steps"><span>① नोट पढ्ने</span><span>② त्यही विषयका प्रश्न</span></div><small>${ready} बुँदा · ${(I.units||[]).reduce((s,u)=>s+(u.nq||0),0)} प्रश्न · ${esc(I.book||'')}</small></a>
   <a class="card sec s2" href="#sc/${ID}/jp"><span class="k">日</span><b>介護日本語評価試験</b><small>15 問 · 30 分 · ことば 5 · 会話・声かけ 5 · 文章 5 (जापानीमा)। ${(I.jps||[]).length?'':'<b>Coming soon</b>'}</small><div class="steps"><span>ことば</span><span>声かけ</span><span>文章</span></div></a>
   <a class="card sec s3" href="#sc/${ID}/mock"><span class="k">試</span><b>Mock test · 模擬試験</b><small>असली परीक्षाजस्तै Set 1, 2, 3 … घडी चलिरहन्छ, समय सकिए आफैँ submit हुन्छ।</small><div class="steps"><span>技能 45問 60分</span><span>★ महत्त्वपूर्ण बुँदा Mock</span></div></a>
  </div>
  <section class="card" style="padding:14px 18px"><b>पढ्ने तरिका</b><ol style="margin:6px 0 0;padding-left:20px;line-height:1.8"><li>介護技能: एउटा विषय खोल्ने → नोट पढ्ने → तलै त्यसका प्रश्न गर्ने।</li><li>介護日本語: ことば याद गर्ने → 声かけ र 文章 का प्रश्न।</li><li>हप्तामा एक पटक Mock test (समय सहित)।</li><li>Mistakes मा गलत भएका प्रश्न फेरि गर्ने।</li></ol></section>
  ${KEY?'':lockCard()}`)}
/* ---------- 介護技能: areas → topics ---------- */
function topicCard(t){const d=topicDone(t),op=open(t.u);
  return `<a class="card uc ${U_(t.u)&&U_(t.u).ready?'':'soon'}" href="#sc/${ID}/topic/${t.id}"><div class="h"><b>TOPIC ${esc(t.id)}</b>${badge(t.u)}</div><div class="ne">${t.im?'<span class="imps">★</span> ':''}${esc(t.ne)}</div><div class="t">${t.jr}</div><small>${t.nq} questions</small>${op&&t.nq?`<div class="bar"><i style="width:${Math.round(d.ok/t.nq*100)}%"></i></div><small>✓ ${d.ok} / ${t.nq} correct</small>`:''}</a>`}
function skill(){const ts=I.topics||[];
  page('skill',`<h2 style="margin:6px 0 4px">介護技能評価試験 · ज्ञान भाग</h2><p class="muted">विषय छान्नुहोस्: पहिले नोट पढ्ने, अनि तलै त्यही विषयका प्रश्न। सबै नेपालीमा।</p>
  <p class="muted" style="margin:0 0 6px"><span class="imps">★</span> = महत्त्वपूर्ण बुँदा (परीक्षामा धेरै आउने)। ${esc(I.sub||'')}</p>
  ${I.areas.map(a=>{const us=I.units.filter(u=>u.a===a.k);return `<div class="areah"><h2>${esc(a.ja)}</h2><b>${esc(a.ne)}</b><small>परीक्षामा ${a.n} प्रश्न</small></div>${us.length?us.map(u=>{const L=ts.filter(t=>t.u===u.n);return `<div class="unith"><b>Unit ${u.n}</b> ${esc(u.ne)} ${badge(u.n)}<small>${esc(u.part||'')} · ${L.length} बुँदा · ${u.nq} प्रश्न</small></div><section class="ugrid">${L.map(topicCard).join('')}</section>`}).join(''):'<section class="card" style="padding:14px 16px">Coming soon · छिट्टै आउँदै छ</section>'}`}).join('')}`)}
function blocks(bl){return bl.map(b=>{const k=b[0];if(k==='p')return `<p>${esc(b[1])}</p>`;if(k==='ul')return `<ul>${b[1].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
  if(k==='h')return `<h3>${esc(b[1])}</h3>`;
  if(k==='tbl')return `<div class="tblw"><table><tr>${b[1].map(h=>`<th>${esc(h)}</th>`).join('')}</tr>${b[2].map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;return ''}).join('')}
async function topic(id){const ts=I.topics||[],i=ts.findIndex(t=>t.id===id),t=ts[i];if(!t)return skill();if(!open(t.u))return page('skill',`<h2 style="margin:6px 0">${esc(t.ne)}</h2>`+lockCard());
  const U=await unit(t.u),N=U.notes.find(n=>n[4]===id),Q=U.q.filter(q=>q.tp===id);const nx=ts[i+1],pv=ts[i-1];
  qStart('topic',Q,`${t.id} ${t.ne}`,{back:'#sc/'+ID+'/topic/'+id,pre:`<section class="card note"><h2>${t.im?'<span class="imps">★ महत्त्वपूर्ण</span> ':''}${esc(t.ne)}<small>${t.jr}</small></h2>${N?blocks(N[3]):''}</section><div class="divh">यो विषयका प्रश्न · ${Q.length}</div>`,
    post:`<div class="foot" style="justify-content:space-between">${pv?`<a class="btn" href="#sc/${ID}/topic/${pv.id}">← ${esc(pv.id)}</a>`:'<span></span>'}${nx?`<a class="btn grad" href="#sc/${ID}/topic/${nx.id}">Next topic ${esc(nx.id)} →</a>`:''}</div>`,tab:'skill'})}
/* ---------- 介護日本語 ---------- */
function jp(){const us=I.units.filter(u=>u.ready);if(!(I.jps||[]).length)return page('jp',`<h2 style="margin:6px 0 4px">介護日本語評価試験</h2><p class="muted">15 問 · 30 分 · ことば 5 · 会話・声かけ 5 · 文章 5</p><section class="card" style="padding:22px;text-align:center"><b>Coming soon · छिट्टै आउँदै छ</b><p class="muted" style="margin:6px 0 0">जापानी भाषा भागको किताब आएपछि यहाँ ことば, 声かけ, 文章 र Mock test थपिन्छ।</p></section>`);
  page('jp',`<h2 style="margin:6px 0 4px">介護日本語評価試験</h2><p class="muted">15 問 · 30 分 · ことば 5 · 会話・声かけ 5 · 文章 5. All questions are in Japanese (furigana button on top).</p>
  <div class="big3">${(I.jps||[]).map((s,j)=>`<a class="card sec ${j==1?'s2':j==2?'s3':''}" href="#sc/${ID}/jpq/${s.pt}"><span class="k">${['語','話','文'][j]||'日'}</span><b>${esc(s.ja)}</b><small>${esc(s.ne)}</small><small>Practice · 10 at a time</small></a>`).join('')}</div>
  <div class="areah"><h2>ことば · Words by topic</h2><small>शब्द सूची + flashcard</small></div>
  <section class="ugrid">${us.map(u=>`<a class="card uc" href="#sc/${ID}/words/${u.n}"><div class="h"><b>WORDS ${u.n}</b>${badge(u.n)}</div><div class="t">${u.jr}</div><div class="ne">${esc(u.ne)}</div></a>`).join('')}</section>`)}
async function words(n){if(!open(n))return page('jp',lockCard());const U=await unit(n);
  page('jp',`<h2 style="margin:6px 0 4px">ことば · ${esc(U.ja)}</h2><div class="acts"><a class="btn grad" href="#sc/${ID}/cards/${n}">Flashcards</a><a class="btn" href="#sc/${ID}/jpq/2-${n}">ことば questions</a></div>
  <section class="card note"><div class="tblw"><table><tr><th>#</th><th>言葉</th><th>読み方</th><th>नेपाली</th><th>English</th></tr>${U.terms.map((t,i)=>`<tr><td>${i+1}</td>${t.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>${(U.notes.find(x=>x[0]==='漢字')||[])[3]?`<h2 style="margin-top:18px">漢字</h2>${blocks(U.notes.find(x=>x[0]==='漢字')[3])}`:''}</section>`)}
async function cards(n){const L=[];for(const U of await openUnits())if(!n||U.n===+n)U.terms.forEach(t=>L.push(t));if(!L.length)return page('jp',lockCard());
  let i=0,back=false;const draw=()=>{const t=L[i];page('jp',`<h2 style="margin:6px 0 4px">Flashcards</h2><p class="muted">Tap the card to see the meaning · ${L.length} words</p>
    <section class="card fc" id="kfc">${back?`<div class="m">${esc(t[2])}</div><div class="e">${esc(t[3])}</div><div class="r">${esc(t[0])} · ${esc(t[1])}</div>`:`<div class="w">${esc(t[0])}</div>`}</section>
    <div class="foot" style="justify-content:space-between"><button class="btn" id="kpv">← Back</button><span class="muted">${i+1} / ${L.length}</span><button class="btn grad" id="knx">Next →</button></div>`);
    $('#kfc').onclick=()=>{back=!back;draw()};$('#kpv').onclick=()=>{i=(i-1+L.length)%L.length;back=false;draw()};$('#knx').onclick=()=>{i=(i+1)%L.length;back=false;draw()}};draw()}
async function jpq(arg){const [pt,n]=String(arg||'').split('-').map(Number);const s=(I.jps||[]).find(x=>x.pt===pt);if(!s)return jp();
  const L=(await openUnits()).filter(U=>!n||U.n===n).flatMap(U=>U.q.filter(q=>q.pt===pt));if(!L.length)return page('jp',lockCard());
  qStart('practice',shuffle(L),`${s.ja}${n?' · '+U_(n).ja:''}`,{tab:'jp',size:10,back:'#sc/'+ID+'/jp',post:KEY?'':lockCard()})}
/* ---------- mock tests: fixed sets, real pattern, running timer ---------- */
function rng(seed){let x=seed>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function seeded(a,seed){const r=rng(seed);a=a.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const areaOf=q=>{const t=(I.topics||[]).find(x=>x.id===q.tp);return t?t.a:'kihon'};
async function buildSet(m,set){const all=(await openUnits()).flatMap(U=>U.q).filter(q=>m.pt.includes(q.pt)&&(!m.im||q.im));let L=[];
  const by=k=>seeded(all.filter(q=>m.by==='pt'?String(q.pt)===k:areaOf(q)===k),set*7919+m.n);
  for(const [k,c] of Object.entries(m.q))L=L.concat(by(k).slice(0,c));
  if(L.length<m.n){const used=new Set(L);L=L.concat(seeded(all.filter(q=>!used.has(q)),set*104729).slice(0,m.n-L.length))}
  return m.by==='pt'?L.sort((a,b)=>a.pt-b.pt):L}
async function mock(arg){const M=I.mocks||[];
  if(!arg){const h=ST('hist',[]).filter(x=>x.m==='mock');const pool=(await openUnits()).flatMap(U=>U.q);
    return page('mock',`<h2 style="margin:6px 0 4px">Mock test · 模擬試験</h2><p class="muted">असली परीक्षाको ढाँचा र समय। घडी चलिरहन्छ; समय सकिए आफैँ submit हुन्छ। हरेक Set का प्रश्न फरक क्रममा।${KEY?'':' अहिले Free भागका प्रश्न मात्र; Subscription पछि सबै विषयबाट।'}</p>
    ${M.map(m=>{const n=pool.filter(q=>m.pt.includes(q.pt)&&(!m.im||q.im)).length;return `<div class="areah"><h2>${esc(m.name)}</h2><small>${m.n} 問 · ${m.min} 分 · pass ${m.pass}+ (${Math.round(m.pass/m.n*100)}%)</small></div><p class="muted" style="margin:0">${esc(m.desc||'')}</p><div class="setg">${Array.from({length:m.sets||5},(_,i)=>{const r=h.find(x=>x.k===m.k+'-'+(i+1));return `<a class="card" href="#sc/${ID}/mock/${m.k}-${i+1}">Set ${i+1}<small>${r?`last ${r.s}/${r.n}`:n<m.n?Math.min(n,m.n)+' q available':m.n+' q'}</small></a>`}).join('')}</div>`}).join('')}
    ${h.length?`<h3 style="margin:16px 0 6px">History</h3><section class="card" style="padding:12px 16px">${h.map(x=>`<div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span>${new Date(x.d).toLocaleDateString()} · ${esc(x.t)}</span><b>${x.s} / ${x.n}</b></div>`).join('')}</section>`:''}${KEY?'':lockCard()}`)}
  const [k,s]=arg.split('-'),m=M.find(x=>x.k===k);if(!m)return mock();const set=+s||1;const L=await buildSet(m,set);if(!L.length)return page('mock',lockCard());
  const pass=Math.ceil(m.pass*L.length/m.n);qStart('mock',L,`${m.name} · Set ${set}`,{min:Math.max(1,Math.round(m.min*L.length/m.n)),pass,tab:'mock',hk:k+'-'+set,back:'#sc/'+ID+'/mock'})}
/* ---------- quiz engine ---------- */
const QS={};
function qStart(mode,list,title,opt){Object.assign(QS,{mode,list,title,page:0,size:opt&&opt.size||list.length,ans:{},checked:false,opt:opt||{},t0:Date.now(),key:location.hash});qPage()}
function qHTML(q,i,gi){const a=QS.ans[i],ok=QS.checked&&a===q.a,nl=!!q.nl;
  return `<article class="card q ${QS.checked?(ok?'is-ok':'is-ng'):''}"><div class="meta"><span class="num">${gi+1}</span>${q.ob?'<span class="bdg" style="background:#e3a200;color:#fff">किताब बाहिर</span>':''}</div>${QS.checked?`<div class="stamp">${ok?'〇':'✕'}</div>`:''}
  <div class="stem ${nl?'nl':''}">${q.doc?`<div class="scdoc">${UI.furi?q.docr:esc(q.doc)}</div>`:''}${nl?esc(q.j):UI.furi?q.jr:esc(q.j)}</div>
  <div class="mcx">${q.o.map((t,v)=>{let c='';if(QS.checked){if(v===q.a)c='right';else if(a===v)c='wrong'}else if(a===v)c='sel';return `<button class="opt ${c} ${nl?'nl':''}" data-i="${i}" data-v="${v}" ${QS.checked?'disabled':''}><b class="on">${v+1}</b><span>${UI.furi&&q.or&&!nl?q.or[v]:esc(t)}</span></button>`}).join('')}</div>
  ${QS.checked?`<div class="expl ${ok?'ok':'ng'}"><b class="${ok?'r':'w'}">${ok?'सही · Correct':a==null?'उत्तर दिइएन':'गलत · Wrong'}</b> · उत्तर <b>${q.a+1}. ${esc(q.o[q.a])}</b><div style="margin-top:4px">${esc(q.e.ne||q.e.en)}</div></div>`:''}</article>`}
function qPage(){const L=QS.list,pages=Math.ceil(L.length/QS.size),from=QS.page*QS.size,qs=L.slice(from,from+QS.size);let right=0;
  if(QS.checked)qs.forEach((q,i)=>{if(QS.ans[i]===q.a)right++});const o=QS.opt,hasJ=qs.some(q=>!q.nl);
  let score='';if(QS.checked){const need=QS.mode==='mock'?o.pass:Math.ceil(qs.length*.7),pass=right>=need;
    score=`<section class="card score"><div><div class="eyebrow">Result · 結果</div><div class="big">${right}<span style="font-size:22px;color:var(--muted)"> / ${qs.length}</span></div></div><div style="flex:1;min-width:180px">${QS.mode==='mock'?(pass?`<b style="font-size:20px;color:var(--ok)">PASSED 合格</b>`:`<b style="font-size:20px;color:var(--shu)">NOT PASSED 不合格</b>`)+`<br><span class="muted">Pass line: ${need}</span>`:right===qs.length?'<b>Perfect! 満点</b>':'व्याख्या पढेर फेरि गर्नुहोस्।'}</div></section>`}
  const n=Object.keys(QS.ans).length;
  page(o.tab||'skill',`${QS.page===0&&o.pre?o.pre:''}<section class="card" style="padding:12px 16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><h2 style="margin:0;font-size:17px;flex:1">${esc(QS.title)}</h2>${QS.mode==='mock'&&!QS.checked?'<span class="timer" id="ktm">--:--</span>':''}<span class="muted">${pages>1?`Page ${QS.page+1} / ${pages} · `:''}${L.length} q</span>${hasJ?`<button class="chip ${UI.furi?'on':''}" id="kfuri"><ruby>振<rt>ふ</rt></ruby> Furigana</button>`:''}</section>
  <p class="muted" style="margin:8px 2px">सबैभन्दा सही उत्तर छान्नुहोस्। ${hasJ?'最も 適切な ものを 1つ 選んで ください。':''}</p>${score}
  ${qs.map((q,i)=>qHTML(q,i,from+i)).join('')}
  <div class="foot">${QS.checked?(QS.page+1<pages?`<button class="btn grad" id="knext">Next 10 →</button>`:`<button class="btn" id="kagain">Try again</button>${o.back?`<a class="btn grad" href="${o.back}">Finish</a>`:''}`):`<span class="muted" id="kcnt">${n} / ${qs.length} answered</span><button class="btn grad" id="kcheck">${QS.mode==='mock'?'Submit':'Check answers'}</button>`}</div>${o.post||''}`);
  const fu=$('#kfuri');if(fu)fu.onclick=()=>{UI.furi=!UI.furi;saveUI();const y=scrollY;qPage();scrollTo(0,y)};
  $$('.kx .opt').forEach(b=>b.onclick=()=>{if(QS.checked)return;QS.ans[+b.dataset.i]=+b.dataset.v;b.parentNode.querySelectorAll('.opt').forEach(x=>x.classList.toggle('sel',x===b));const c=$('#kcnt');if(c)c.textContent=Object.keys(QS.ans).length+' / '+qs.length+' answered'});
  const ck=$('#kcheck');if(ck)ck.onclick=()=>qCheck(qs);
  const nx=$('#knext');if(nx)nx.onclick=()=>{QS.page++;QS.ans={};QS.checked=false;qPage()};
  const ag=$('#kagain');if(ag)ag.onclick=()=>{QS.page=0;QS.ans={};QS.checked=false;QS.t0=Date.now();if(QS.mode==='practice')QS.list=shuffle(QS.list.slice());qPage()};
  if(QS.mode==='mock'&&!QS.checked)tick(qs)}
function qCheck(qs){clearInterval(QS.tm);QS.checked=true;const r=RES(),w=ST('wrong',{});
  qs.forEach((q,i)=>{const k=q.u+'|'+q.k+'|'+(q.tp||'p'+q.pt),ok=QS.ans[i]===q.a;r[k]=ok?1:0;if(ok)delete w[k];else w[k]=1});SS('res',r);SS('wrong',w);
  if(QS.mode==='mock'){const h=ST('hist',[]);h.unshift({m:'mock',k:QS.opt.hk,t:QS.title,s:qs.filter((q,i)=>QS.ans[i]===q.a).length,n:qs.length,d:Date.now()});SS('hist',h.slice(0,30))}
  const y=QS.mode==='topic'?($('.divh')||{}).offsetTop||0:0;qPage();window.scrollTo(0,Math.max(0,y-60))}
function tick(qs){clearInterval(QS.tm);const end=QS.t0+QS.opt.min*60e3;const f=()=>{const el=$('#ktm');if(!el||location.hash!==QS.key){clearInterval(QS.tm);return}const s=Math.max(0,Math.round((end-Date.now())/1e3));el.textContent=String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');el.classList.toggle('low',s<300);if(!s)qCheck(qs)};f();QS.tm=setInterval(f,1000)}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* ---------- mistakes, books ---------- */
async function mistakes(go){const w=ST('wrong',{});const L=[];for(const U of await openUnits())U.q.forEach(q=>{if(w[q.u+'|'+q.k+'|'+(q.tp||'p'+q.pt)])L.push(q)});
  if(go&&L.length)return qStart('practice',shuffle(L),'Mistakes · '+L.length,{tab:'mistakes',size:10,back:'#sc/'+ID+'/mistakes'});
  page('mistakes',`<h2 style="margin:6px 0 4px">Mistakes</h2><p class="muted">गलत भएका प्रश्न यहाँ बस्छन्; सही गरेपछि हट्छन्।</p>${L.length?`<div class="acts"><a class="btn grad" href="#sc/${ID}/mistakes/go">Practise ${L.length} mistakes</a></div>`:'<section class="card" style="padding:22px;text-align:center">No mistakes yet 👍</section>'}`)}
function books(n){const us=I.units.filter(u=>u.ready);if(!n)return page('books',`<h2 style="margin:6px 0 4px">Books</h2><p class="muted">${esc(I.bookNote||'')}</p><section class="ugrid">${us.map(u=>`<a class="card uc" href="#sc/${ID}/books/${u.n}"><div class="h"><b>BOOK ${u.n}</b>${badge(u.n)}</div><div class="t">${u.jr}</div><div class="ne">${esc(u.ne)}</div></a>`).join('')}</section>`);
  const u=U_(+n);if(!u||!u.ready)return books();if(!open(u.n))return page('books',lockCard());
  page('books',`<h2 style="margin:6px 0 4px">Book · ${esc(u.ja)}</h2><p class="muted">View only. © BP Nihongo Hub · Binod Paudel.</p><section class="bk" oncontextmenu="return false">${Array.from({length:u.bp||14},(_,i)=>`<div class="bkwrap"><img loading="lazy" draggable="false" alt="page ${i+1}" ${u.free?`src="sc/${ID}/book/u${pad(u.n)}/p${pad(i+1)}.jpg"`:`data-enc="sc/${ID}/book/u${pad(u.n)}/p${pad(i+1)}.bin"`}></div>`).join('')}</section>`);
  if(!u.free){const io=new IntersectionObserver(es=>es.forEach(async en=>{if(!en.isIntersecting)return;const im=en.target;io.unobserve(im);try{im.src=URL.createObjectURL(new Blob([await dec(im.dataset.enc)],{type:'image/jpeg'}))}catch(e){}}),{rootMargin:'600px'});$$('.kx img[data-enc]').forEach(im=>io.observe(im))}}
async function render(r){const p=r.split('/'),v=p[2]||'home',a=p[3];
  try{await idx()}catch(e){css();return shell('sc','<section class="card" style="padding:22px">Course not found.</section>')}
  try{await getKey()}catch(e){}
  if(v==='skill')return skill();if(v==='area')return skill();if(v==='topic')return topic(a);if(v==='jp')return jp();if(v==='words')return words(+a);if(v==='cards')return cards(a);
  if(v==='jpq')return jpq(a);if(v==='mock')return mock(a);if(v==='mistakes')return mistakes(a==='go');if(v==='books')return books(a);
  if(v==='unit'||v==='units'||v==='practice')return skill();return home()}
window.CARE={render};
})();
