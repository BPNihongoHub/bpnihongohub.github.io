// Class Homework (N3 Day 1–52): Nepali → Japanese sentences (grammar + meaning) and kanji writing.
// Data: dayhw/dNN.json from raku-nihongo/website-lib/dayhw/build.py
//  g:[{n,t,m,it:[item]}], v:[{w,rd,m,...item}], k:[{s,ne,a:[..],rd,r,e}]
//  item = {ne, a:[accepted answers], r:model answer ruby html, tk:[[ [surface,[readings],optional,key] ]], e}
// Checking: ◯ = matches an accepted answer (kanji or kana, optional parts may be left out),
//           △ = the grammar / key word is right but the rest differs from the model, ✕ = key part missing.
(function(){
const DAYS=52,FREE=0,LV='n3';
/* Binod 12-12: free users see only the days whose link the teacher shared (opened once = stays open); subscribers see every day */
const GOT=()=>LSG(LV+'_gk',{}),GIVE=(n,t)=>{const g=GOT();if(g[n]!==t){g[n]=t;LSS(LV+'_gk',g)}};
let PT=null;async function ptoks(){if(!PT)try{const j=await fetch('dayhw/p.json').then(r=>r.json());PT=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.z),c=>c.charCodeAt(0)).reverse()))}catch(e){PT={}}return PT}
async function tokOf(n){const g=GOT();if(g[n])return g[n];if(OPENP())return (await ptoks())[n]||null;return null}
const SHORT=id=>({unit:'gu',week:'kw',voc:'mw'}[id.match(/^[a-z]+/)[0]])+(+id.match(/\d+/)[0]),LONG=sn=>({gu:'unit',kw:'week',mw:'voc'}[sn.slice(0,2)])+String(+sn.slice(2)).padStart(2,'0');
const ADMIN=()=>{try{return !!window.PSH.be().admin}catch(e){return false}};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DD={};const ST={day:0,sec:'g',ans:{},chk:{}};
const LSG=(k,d)=>{try{const v=localStorage.getItem('rk_dhw_'+k);return v?JSON.parse(v):d}catch(e){return d}};
const LSS=(k,v)=>{try{localStorage.setItem('rk_dhw_'+k,JSON.stringify(v))}catch(e){}};
const hira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const PUN=/[\s、。，．,.!?！？「」『』…・]/g;
const norm=s=>hira(String(s||'').normalize('NFKC').replace(PUN,''));
function matchTk(stu,tk){const memo=new Map();
  const go=(i,j)=>{if(j===tk.length)return i===stu.length;const key=i*500+j;if(memo.has(key))return memo.get(key);
    const t=tk[j];let ok=false;if(t[2]&&go(i,j+1))ok=true;
    if(!ok)for(const c of [t[0],...t[1]])if(c&&stu.startsWith(c,i)&&go(i+c.length,j+1)){ok=true;break}
    memo.set(key,ok);return ok};return go(0,0)}
function keyRuns(tk){const R=[];let cur=null;tk.forEach(t=>{if(t[3]){if(!cur){cur=[];R.push(cur)}cur.push(t)}else cur=null});return R.map(r=>[r.map(t=>t[0]).join(''),r.map(t=>t[1][0]).join('')])}
function keyParts(tk){const R=keyRuns(tk);if(!R.length)return null;return [R.map(r=>r[0]).join('…'),'']}
const hasKeys=(s,tk)=>{const R=keyRuns(tk);return R.length&&R.every(r=>s.includes(r[0])||s.includes(r[1]))};
/* character diff on normalised text, shown with original characters */
function chars(s){return [...String(s||'').normalize('NFKC')].map(c=>({c,n:PUN.test(c)?'':hira(c)})).map(x=>(PUN.lastIndex=0,x))}
function lcs(a,b){const A=a.filter(x=>x.n),B=b.filter(x=>x.n),n=A.length,m=B.length,L=Array.from({length:n+1},()=>new Uint16Array(m+1));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=A[i].n===B[j].n?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  const ia=new Set(),ib=new Set();let i=0,j=0;while(i<n&&j<m){if(A[i].n===B[j].n){ia.add(A[i]);ib.add(B[j]);i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++}
  return {ia,ib,len:L[0][0]}}
function diff(stu,model){const a=chars(stu),b=chars(model),{ia,ib}=lcs(a,b);
  return [a.map(x=>!x.n||ia.has(x)?esc(x.c):`<del>${esc(x.c)}</del>`).join(''),b.map(x=>!x.n||ib.has(x)?esc(x.c):`<ins>${esc(x.c)}</ins>`).join('')]}
function best(stu,list){let bi=0,bv=-1;list.forEach((a,i)=>{const v=lcs(chars(stu),chars(a)).len/Math.max(1,norm(a).length);if(v>bv){bv=v;bi=i}});return bi}
/* grade one sentence item → {v:'o'|'s'|'x', why, a:index of closest answer} */
function gradeS(it,raw){const s=norm(raw);if(!s)return {v:'x',why:'No answer.',a:0};
  for(let i=0;i<it.tk.length;i++)if(matchTk(s,it.tk[i]))return {v:'o',a:i};
  const a=best(raw,it.a),kp=keyParts(it.tk[a]);
  if(it.tk.some(tk=>hasKeys(s,tk)))return {v:'s',a,why:'The key part is right. Other words differ from the model answer: compare the red and green parts.'};
  return {v:'x',a,why:kp?`The key part 「${kp[0]}」 is missing or wrong.`:'Different from the model answer.'}}
function gradeK(it,raw){const s=norm(raw);if(!s)return {v:'x',why:'No answer.'};
  if(it.a.some(a=>norm(a)===s))return {v:'o'};
  if(s===norm(it.rd))return {v:'x',why:'You wrote it in hiragana. Write it in kanji.'};
  return {v:'x',why:'Wrong kanji. Compare with the correct answer.'}}
const VJ={o:'◯',s:'△',x:'✕'},VT={o:'Correct',s:'Almost correct',x:'Not correct'};
/* score message (Binod 12-11): 100 / 90+ praise, 70+ good effort, 60+ okay, 50+ a bit more, under 50 not enough */
function praise(p){return p>=100?['🎉','満点！ Perfect!','Excellent work. Keep it up!']:p>=90?['🌟','すばらしい！ Excellent!','You studied very well. Great job!']:p>=70?['👍','よくがんばりました！ Good effort!','You worked hard. Keep going like this!']:p>=60?['🙂','まあまあです · Okay','Not bad. Review the wrong answers once more.']:p>=50?['💪','もう少し！ A little more','A bit more practice is needed. Try again.']:['📚','もっと練習しましょう · Study more','Not enough practice yet. Study this part again and try once more.']}
function pctCard(label,p,sub){const [ic,h,m]=praise(p);return `<section class="card dh-score dh-p${p>=90?'a':p>=70?'b':p>=60?'c':'d'}"><div><div class="eyebrow">${label}</div><div class="big">${p}<span style="font-size:22px">%</span></div></div><div class="dh-pm"><b>${ic} ${h}</b><span>${m}</span>${sub?`<small>${sub}</small>`:''}</div></section>`}
async function load(n){if(!DD[n]){const t=await tokOf(n);if(!t)throw 'nokey';const j=await fetch('dayhw/x/'+t+'.json').then(r=>r.ok?r.json():null).catch(()=>null);if(!j||j.day!==n){const g=GOT();delete g[n];LSS(LV+'_gk',g);throw 'nokey'}DD[n]=j}return DD[n]}
const css=`<style id="dhwcss">
.dh-days{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:14px 0}
.dh-day{display:flex;flex-direction:column;gap:4px;padding:14px;border-radius:14px;text-decoration:none;color:inherit}
.dh-day b{font-size:18px}.dh-day small{color:var(--muted)}.dh-day.off{opacity:.55}
.dh-day .bar{height:6px;border-radius:4px;background:var(--line);overflow:hidden}.dh-day .bar i{display:block;height:100%}
.dh-tabs{display:flex;gap:8px;margin:12px 0;flex-wrap:wrap}.dh-tabs button{flex:1;min-width:120px;padding:10px;border-radius:12px;border:2px solid var(--line);background:var(--paper);color:var(--ink);font:inherit;cursor:pointer}
.dh-tabs button.on{border-color:var(--ai);background:var(--ai-soft)}.dh-tabs b{display:block;font-size:16px}.dh-tabs small{color:var(--muted)}
.dh-gp{margin:18px 0 6px;padding:10px 14px;border-left:5px solid var(--shu);background:var(--paper);color:var(--ink);border-radius:10px}
.dh-gp b{font-family:var(--f-jp);font-size:17px}.dh-gp .n{display:inline-block;background:var(--ai);color:#fff;border-radius:6px;padding:1px 8px;margin-right:8px;font-size:13px}
.dh-q{position:relative;padding:14px 16px;margin:10px 0}.dh-q .ne{font-size:16px;margin:0 0 8px;line-height:1.6}
.dh-q .num{display:inline-block;min-width:26px;height:26px;border-radius:50%;background:var(--ai);color:#fff;text-align:center;line-height:26px;font-size:13px;margin-right:8px}
.dh-q textarea,.dh-q input{width:100%;box-sizing:border-box;font-family:var(--f-jp);font-size:18px;padding:10px;border-radius:10px;border:2px solid var(--line);resize:vertical;background:var(--paper);color:var(--ink)}
.dh-q .jp{font-family:var(--f-jp);font-size:19px;margin:4px 0 8px}.dh-q .jp u{text-decoration-color:var(--shu);text-decoration-thickness:2px;text-underline-offset:4px}
.dh-word{display:inline-block;font-family:var(--f-jp);background:var(--paper);color:var(--ink);border:2px solid var(--gold);border-radius:8px;padding:2px 10px;margin:0 0 8px}
.dh-q .stamp{position:absolute;right:14px;top:8px;font-size:34px;font-weight:700}
.dh-q.v-o{border:2px solid var(--ok)}.dh-q.v-o .stamp{color:var(--ok)}
.dh-q.v-s{border:2px solid var(--gold)}.dh-q.v-s .stamp{color:var(--gold)}.dh-q.v-x{border:2px solid var(--shu)}.dh-q.v-x .stamp{color:var(--shu)}
.dh-res{margin-top:10px;padding:10px 12px;border-radius:10px;background:var(--paper);color:var(--ink);border:1px solid var(--line);line-height:1.7}
.dh-res .l{display:inline-block;min-width:118px;font-size:12px;color:var(--muted);font-weight:700}
.dh-res .jp{font-family:var(--f-jp);font-size:18px;margin:0}
.dh-res del{color:var(--shu);text-decoration:line-through;background:var(--shu-soft)}.dh-res ins{color:var(--ok);text-decoration:none;background:var(--ok-soft);font-weight:700}
.dh-key{color:var(--shu);background:var(--shu-soft);border-radius:4px;padding:0 2px}.dh-op{color:var(--muted)}.dh-op::before{content:'('}.dh-op::after{content:')'}
.dh-res .why{font-weight:700}.dh-res .alt{font-family:var(--f-jp);font-size:14px}
.dh-score{display:flex;gap:18px;align-items:center;flex-wrap:wrap}.dh-score .big{font-size:40px;font-weight:800}
.dh-pm{display:flex;flex-direction:column;gap:4px;flex:1;min-width:220px}.dh-pm b{font-size:20px}.dh-pm small{color:var(--muted)}
.dh-pa{border:2px solid var(--ok)}.dh-pb{border:2px solid var(--ai)}.dh-pc{border:2px solid var(--gold)}.dh-pd{border:2px solid var(--shu)}
.dh-vt{font-weight:800;font-size:16px;margin-bottom:6px}.dh-ro .dh-vt{color:var(--ok)}.dh-rs .dh-vt{color:var(--gold)}.dh-rx .dh-vt{color:var(--shu)}
.dh-row{display:grid;grid-template-columns:130px 1fr;gap:10px;padding:6px 0;border-top:1px solid var(--line);align-items:baseline}.dh-row .l{font-size:12px;color:var(--muted);font-weight:700}
.dh-row .ne{font-size:15px;line-height:1.7}.dh-row.alt span:last-child{font-family:var(--f-jp);font-size:16px;line-height:1.9}
.dh-kw1{font-family:var(--f-jp);font-size:30px}
.dh-miss{outline:3px solid var(--shu)!important;outline-offset:2px}.dh-need{color:var(--shu);font-weight:700;align-self:center}
.dh-vopts{grid-template-columns:1fr!important}
.dh-kinfo{padding:16px;margin:6px 0 26px;border:2px solid var(--gold)}.dh-kih{display:flex;gap:18px;align-items:center}.dh-kih .l{display:inline-block;min-width:64px;font-size:12px;background:var(--ai-soft);border-radius:5px;padding:1px 6px;margin-right:6px}
.dh-kih>div{display:flex;flex-direction:column;gap:4px;font-family:var(--f-jp)}.dh-sub{font-weight:800;margin:14px 0 6px;font-family:var(--f-jp)}
.dh-sos{display:flex;flex-wrap:wrap;gap:6px}.dh-sos>div{display:flex;flex-direction:column;align-items:center}.dh-sos small{color:var(--muted);font-size:11px}
.dh-so{width:58px;height:58px;background:#fff;border-radius:6px;border:1px solid var(--line)}.dh-so path{fill:none;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
.dh-so .g{stroke:#e3e6f0;stroke-width:1;stroke-dasharray:3 3}.dh-so .p{stroke:#222}.dh-so .n{stroke:#e5193f;stroke-width:5}.dh-so .h{stroke:#d9dce6}
.dh-kws{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px}.dh-kws>div{display:flex;flex-direction:column;padding:8px 10px;border-radius:10px;background:var(--ai-soft)}
.dh-kws b{font-size:20px}.dh-kws span{font-size:13px}.dh-cr{font-size:11px;color:var(--muted);margin:10px 0 0}
.dh-teaser{border:2px solid var(--gold);padding:16px 18px;margin:14px 0}.dh-th{font-weight:800;color:var(--gold);letter-spacing:.06em}.dh-teaser ul{margin:6px 0 10px 18px;line-height:1.8}
.dh-demo{position:relative;border:1px dashed var(--line);border-radius:10px;padding:8px 12px 8px;margin:6px 0 14px;opacity:.85}.dh-dl{position:absolute;right:8px;top:4px;font-size:10px;font-weight:800;color:var(--gold)}
.dh-modal{position:fixed;inset:0;z-index:9999;background:rgba(5,8,20,.7);display:grid;place-items:center;padding:16px}.dh-mbox{position:relative;max-width:560px;width:100%;background:var(--bg);border-radius:18px}
.dh-mbox .dh-teaser{margin:0}.dh-mx{position:absolute;right:10px;top:8px;z-index:2;border:0;background:transparent;color:var(--ink);font-size:22px;cursor:pointer}
.dh-legend{font-size:13px;color:var(--muted)}
.dh-tabs a.dh-jt{flex:1;min-width:120px;padding:10px;border-radius:12px;background:var(--paper);text-align:center;text-decoration:none;color:var(--ink);border:2px solid var(--gold)}
.dh-cl{margin-top:6px;padding:4px 10px;border-radius:999px;border:1px solid var(--gold);background:transparent;color:var(--ink);font:inherit;font-size:12px;cursor:pointer}
.dh-fold{margin:10px 0;padding:0}.dh-fold summary{display:flex;gap:12px;align-items:center;padding:14px 16px;cursor:pointer;font-size:17px}.dh-fold summary i{font-style:normal;font-size:24px}.dh-fold summary small{color:var(--muted);margin-left:auto}.dh-fold[open] summary{border-bottom:1px solid var(--line)}.dh-fold .dh-tests{padding:0 12px 12px}
.dh-tests{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px;margin:10px 0 18px}
.dh-test{display:flex;gap:14px;align-items:center;padding:14px 16px;text-decoration:none;color:inherit;border:2px solid var(--gold)}.dh-test i{font-style:normal;font-family:var(--f-jp);font-size:28px;width:48px;height:48px;border-radius:12px;display:grid;place-items:center;background:var(--ai-soft)}
.dh-test div{flex:1;display:flex;flex-direction:column}.dh-test small{color:var(--muted)}.dh-test em{font-style:normal;font-size:22px}
.dh-pager{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.dh-pager button{padding:6px 12px;border-radius:999px;border:2px solid var(--line);background:var(--paper);color:var(--ink);font:inherit;cursor:pointer}.dh-pager button.on{border-color:var(--ai);background:var(--ai-soft)}.dh-pager button.done{border-color:var(--ok)}
.dh-part{font-family:var(--f-jp);font-size:16px;margin:18px 0 6px;padding:8px 12px;border-radius:10px;background:var(--ai-soft)}
.dh-tq .stem{font-family:var(--f-jp);font-size:20px;line-height:2.1}.dh-tg{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}.dh-star{color:var(--shu)}
.dh-chk{display:flex;gap:10px;margin:12px 0 22px}
.dh-gx{margin:6px 0 24px;padding:12px 16px;border:2px solid var(--ai)}.dh-gxh{display:flex;justify-content:space-between;font-family:var(--f-jp);margin-bottom:6px}.dh-gxh span{font-weight:800}
.dh-gx table{width:100%;border-collapse:collapse}.dh-gx th{background:transparent!important;border:0;border-bottom:1px solid var(--line);text-align:left;white-space:nowrap;padding:6px 10px 6px 0;color:var(--ai);font-family:'Noto Sans Devanagari',sans-serif;vertical-align:top;width:1%}.dh-gx td{padding:6px 0;border-bottom:1px solid var(--line);font-family:var(--f-jp),'Noto Sans Devanagari',sans-serif}
.dh-kc{padding:14px 16px;margin:12px 0}.dh-kh{display:flex;gap:16px;align-items:center;border-bottom:1px solid var(--line);padding-bottom:10px;margin-bottom:6px}
.dh-big{font-family:var(--f-jp);font-size:52px;line-height:1;min-width:64px;text-align:center}.dh-kh .l{display:inline-block;background:var(--ai-soft);border-radius:5px;padding:0 6px;font-size:12px}
.dh-kw{display:grid;grid-template-columns:36px 220px 1fr 40px;gap:10px;align-items:center;padding:8px 0;border-bottom:1px dashed var(--line)}.dh-kw:last-child{border-bottom:0}
.dh-kw .num{margin:0}.dh-rd{font-family:var(--f-jp);font-size:20px}.dh-kw input{font-size:20px;padding:8px}.dh-ks{font-size:26px;font-weight:800}
.dh-kw.v-o .dh-ks{color:var(--ok)}.dh-kw.v-x .dh-ks{color:var(--shu)}.dh-kw.v-x input{border-color:var(--shu)}.dh-kw.v-o input{border-color:var(--ok)}
.dh-kr{grid-column:2/5;font-size:15px}.dh-kr .jp{font-family:var(--f-jp);font-size:20px;color:var(--ok)}.dh-kr .why{color:var(--shu);font-size:13px}
.dh-vl{padding:4px 16px;margin:8px 0 18px}.dh-vw{display:grid;grid-template-columns:1fr auto;gap:8px 14px;align-items:center;padding:10px 0;border-bottom:1px dashed var(--line)}.dh-vw:last-child{border-bottom:0}
.dh-vj .jp{font-family:var(--f-jp);font-size:22px}.dh-kb{display:flex;gap:6px}.dh-kb button{padding:6px 12px;border-radius:999px;border:2px solid var(--line);background:var(--paper);color:var(--ink);font:inherit;cursor:pointer}
.dh-kb button.on{border-color:var(--ok);background:var(--ok-soft)}.dh-kb button.on.x{border-color:var(--shu);background:var(--shu-soft)}
.dh-vw.m-x .dh-vj .jp{color:var(--shu)}.dh-vm{grid-column:1/3;background:var(--shu-soft);border-radius:10px;padding:8px 12px;line-height:1.6}
</style>`;
function hdr(sub,txt){if(!$('#dhwcss'))document.head.insertAdjacentHTML('beforeend',css);return `<section class="card dhero"><div><div class="eyebrow">JLPT N3 · クラス宿題 CLASS HOMEWORK</div><h2>${sub}</h2>
  <p class="muted">${txt||'Every class day: grammar sentences, kanji and word meanings. Write your answer in Japanese, then press “Check”. You will see what is wrong, why, and the correct answer.'}</p></div></section>`}
async function list(){await loadIdx();const res=LSG(LV,{});let h='';
  const got=GOT(),all=OPENP(),adm=ADMIN();
  for(let n=1;n<=DAYS;n++){const r=res[n]||{},on=true;const ready=READY.includes(n)&&(all||!!got[n]);
    const sc=['g','k'].filter(s=>r[s]).map(s=>r[s]),pct=sc.length?Math.round(sc.reduce((a,x)=>a+x.b/x.t,0)/2*100):0;
    h+=ready?`<a class="card dh-day" href="#dhw/${n}"><b>Day ${n}</b><small>${on?(sc.length?'Best '+pct+'%':'Not started'):'🔒 Subscription'}</small><div class="bar"><i style="width:${pct}%;background:${pct>=70?'var(--ok)':'var(--shu)'}"></i></div>${adm?`<button class="dh-cl" data-cl="${n}">🔗 Copy link</button>`:''}</a>`
      :''}  /* Binod 12-12: days not made yet are hidden */
  const tb=LSG(LV+'_t',{});
  const card=([id,g,t,d])=>`<a class="card dh-test" href="#dhw/t/${id}"><i>${g}</i><div><b>${t}</b><small>${d}</small>${tb[id]?`<small class="pm">Best ${Math.round(tb[id].b/tb[id].t*100)}%</small>`:''}${adm?`<button class="dh-cl" data-cl="${id}">🔗 Copy link (${SHORT(id)})</button>`:''}</div><em>→</em></a>`;
  /* Binod 12-12: days on top, tests below in folders Grammar / Kanji / Meaning */
  const F=[['文','文法 · Grammar tests','Unit 1–12'],['漢','漢字 · Kanji tests','Soumatome kanji book Week 1–6'],['語','語彙 · Meaning tests','Soumatome 語彙 book Week 1–6']];
  const tests=`<h2 class="hsec2">テスト · Tests</h2>`+F.map(([g,t,s])=>{const L=TESTS.filter(x=>x[1]==g&&(all||got[x[0]]));return L.length?`<details class="card dh-fold"><summary><i>📁</i><b>${t}</b><small>${s} · ${L.length} tests</small></summary><div class="dh-tests">${L.map(card).join('')}</div></details>`:''}).join('');
  const last=Math.max(0,...READY);
  window.PSH.shell('dhw',hdr(all?'Class Homework · Day 1–'+last:'Class Homework')+`<h2 class="hsec2">毎日の宿題 · Every day</h2>`+(h?`<div class="dh-days">${h}</div>`:`<section class="card empty">Open the day link your teacher sends after each class. Days you open stay here.</section>`)+tests);
  $$('[data-cl]').forEach(b=>b.onclick=async e=>{e.preventDefault();e.stopPropagation();const n=b.dataset.cl,t=(await ptoks())[n];const u=location.origin+location.pathname+'#dhw/'+(/^\d+$/.test(n)?n:SHORT(n));
    try{await navigator.clipboard.writeText(u);b.textContent='✓ Copied'}catch(_){prompt('Link',u)}})}
const PAID=()=>{try{return !!(window.PSH&&window.PSH.open&&window.PSH.open(LV))}catch(e){return false}};
const OPENP=()=>!window.PSH||!window.PSH.open||window.PSH.open(LV);
function kcard(K){const sp=K.sp||[];
  const box=m=>`<svg viewBox="0 0 109 109" class="dh-so"><path d="M54.5 0V109M0 54.5H109" class="g"/>${sp.map((d,x)=>`<path d="${d}" class="${x<m-1?'p':x===m-1?'n':'h'}"/>`).join('')}</svg>`;
  const words=[...K.w.map(w=>[w[0],w[1],w[2]]),...(K.ow||[]).map(w=>[w[0],w[1],w[2]])];
  return `<section class="card dh-kinfo"><div class="dh-kih"><span class="dh-big">${esc(K.k)}</span><div><div><span class="l">音読み</span> ${esc(K.on||'—')}</div><div><span class="l">訓読み</span> ${esc(K.kun||'—')}</div><div class="ne">${esc(K.m)}</div></div></div>
    ${sp.length?`<div class="dh-sub">書き順 · How to write (${sp.length} strokes)</div><div class="dh-sos">${sp.map((_,x)=>`<div>${box(x+1)}<small>${x+1}</small></div>`).join('')}</div>`:''}
    <div class="dh-sub">「${esc(K.k)}」を使う言葉 · Words with this kanji</div><div class="dh-kws">${words.map(w=>`<div><b class="jp">${esc(w[0])}</b><span class="jp">${esc(w[1])}</span><span class="ne">${esc(w[2])}</span></div>`).join('')}</div>
    <p class="dh-cr">Stroke order: KanjiVG © Ulrich Apel (CC BY-SA 3.0)</p></section>`}
function teaser(kind){const L={g:['Full Nepali explanation for every sentence','2–3 other correct ways to say it','What to fix in your answer','Grammar table: meaning, where it is used, how to join'],
  k:['Correct answer with Nepali meaning','How to write (stroke order, step by step)','音読み and 訓読み','Other words that use the kanji'],w:['Every day: full Nepali explanation for grammar, kanji and words','Kanji: stroke order, 音読み・訓読み and more words','Grammar: other ways to say it and what to fix'],v:['Nepali explanation: where and how the word is used','Example use in daily life']}[kind];
  const demo={g:`<div class="dh-row"><span class="l">Can also say</span><span class="jp">・部長、この書類をチェックしていただけないでしょうか。</span></div><div class="dh-row"><span class="l">Explanation</span><span class="ne">हाकिम माथिल्लो पदको मान्छे भएकोले सबैभन्दा नम्र ていただけませんか प्रयोग गरियो।</span></div>`,
    w:`<div class="dh-row"><span class="l">駐</span><span class="jp">チュウ · 15 strokes · 駐車・駐車場・駐車禁止</span></div>`,
    k:`<div class="dh-row"><span class="l">書き順</span><span class="jp">駐 · 15 strokes · ① ② ③ …</span></div><div class="dh-row"><span class="l">音読み / 訓読み</span><span class="jp">チュウ / —</span></div>`,
    v:`<div class="dh-row"><span class="l">電子レンジ</span><span class="ne">खाना तताउने मेसिन। बोलचालमा छोटकरीमा レンジ। レンジで温める = माइक्रोवेभमा तताउनु।</span></div>`}[kind];
  return `<section class="card dh-teaser"><div class="dh-th">✦ Subscription · N3</div><p>Subscribers see much more after “Check”:</p><ul>${L.map(x=>`<li>${x}</li>`).join('')}</ul>
  <div class="dh-demo"><span class="dh-dl">DEMO</span>${demo}</div><a class="btn grad" href="#pay" data-subgo="1" data-subc="n3">Subscribe · ¥2,000 / 6 months →</a></section>`}
/* Binod 12-11: every 10th Check (grammar, kanji, meaning, tests) a free user sees the subscription box once */
function countCheck(sec){const k=LV+'_cc_'+sec,c=(LSG(k,0)||0)+1;LSS(k,c);if(c%10||PAID())return;
  setTimeout(()=>{const o=document.createElement('div');o.className='dh-modal';o.innerHTML=`<div class="dh-mbox"><button class="dh-mx" aria-label="Close">✕</button>${teaser(sec==='t'?'w':sec).replace('Subscribers see much more after “Check”:','For better study, subscribers get:').replace(/Subscribe · ¥2,000 \/ 6 months →/,'For better study, click here →')}</div>`;
    document.body.appendChild(o);o.onclick=e=>{if(e.target===o||e.target.closest('.dh-mx'))o.remove();else if(e.target.closest('a'))o.remove()}},400)}
function needAll(btn,n){let m=btn.parentNode.querySelector('.dh-need');if(!m){m=document.createElement('span');m.className='dh-need';btn.parentNode.appendChild(m)}
  m.textContent=`Please answer all questions first (${n} left).`;const f=document.querySelector('.dh-miss');if(f)f.scrollIntoView({behavior:'smooth',block:'center'})}
function kops(w){const o=[w[1],...(w[3]||[])];let h=0;for(const ch of w[0])h=(h*31+ch.charCodeAt(0))%997;const r=[];while(o.length){h=(h*17+7)%997;r.push(o.splice(h%o.length,1)[0])}return r}
async function page(n,K){
  if(K&&/^[0-9a-f]{16}$/.test(K)){GIVE(n,K);history.replaceState(null,'','#dhw/'+n)}
  else if(!GOT()[n]){const t=(await ptoks())[n];if(t)GIVE(n,t)}
  let D;try{D=await load(n)}catch(e){if(e==='nokey'){location.replace(location.pathname+'#home');return}window.PSH.shell('dhw',hdr('Class Homework · Day '+n)+(e==='nokey'?'<section class="card empty">This day opens only from the link your teacher sends. Please open that link.</section>':'<section class="card empty">Coming soon.</section>'));return}
  if(ST.day!==n){ST.day=n;ST.ans={};ST.chk={}}
  const sec=ST.sec,nk=D.kl.reduce((a,k)=>a+k.w.length,0),nv=D.vl.reduce((a,s)=>a+s.w.length,0);
  const cnt={g:D.g.reduce((a,g)=>a+g.it.length,0),k:nk,v:nv},best=(LSG(LV,{})[n]||{});
  const jt=D.j&&D.j.length?`<a role="tab" class="dh-jt" href="#dhw/t/jd${n}"><b>問題 · JLPT</b><small>${D.j.length} questions</small></a>`:'';
  const tabs=`<div class="dh-tabs" role="tablist">${[['g','文法','Grammar'],['k','漢字','Kanji'],['v','語彙','Meaning']].filter(x=>x[0]!=='v'||D.vl.length).map(([s,j,e])=>`<button role="tab" aria-selected="${s===sec}" class="${s===sec?'on':''}" data-dsec="${s}"><b>${j} · ${e}</b><small>${cnt[s]} ${s==='v'?'words':'questions'}${best[s]&&s!=='v'?' · best '+Math.round(best[s].b/best[s].t*100)+'%':''}</small></button>`).join('')}${jt}</div>`;
  const A=ST.ans[sec]||(ST.ans[sec]={}),C=ST.chk;
  const inp=(k,ph,ta)=>{const ro=C[k.split(':')[0]]?'readonly':'';return ta?`<textarea lang="ja" rows="2" data-dk="${k}" placeholder="${ph}" ${ro}>${esc(A[k]||'')}</textarea>`:`<input lang="ja" data-dk="${k}" placeholder="${ph}" value="${esc(A[k]||'')}" ${ro}>`};
  let body='',score='';
  if(sec==='g'){let i=0,pts=0,done=0;
    body=`<p class="hsub">Translate each Nepali sentence into Japanese using the grammar above it. After every 5 sentences press “Check these 5”.</p>`;
    D.g.forEach((g,gi)=>{const gk='g'+gi,c=C[gk];
      body+=`<div class="dh-gp"><span class="n">${esc(g.n)}</span><b>${esc(g.t)}</b><div class="ne">${esc(g.m)}</div></div>`;
      let gp=0;
      g.it.forEach((it,j)=>{i++;const k=gk+':'+j,v=c&&c[j];if(v)gp+=v.v==='o'?1:v.v==='s'?.5:0;
        let res='';if(v){const [s,m]=diff(A[k]||'',it.a[v.a]);
          const kp=keyParts(it.tk[v.a]),hint=v.v==='x'?((A[k]||'').trim()?(kp?`यो वाक्यमा 「${kp[0]}」 प्रयोग गर्नुपर्छ।`:''):'उत्तर लेखिएको छैन।'):v.v==='s'?'व्याकरण ठीक छ। तर अरू शब्द अलि फरक छन्, तलको सही उत्तरसँग दाँज्नुहोस्।':'';
          res=!PAID()?`<div class="dh-res dh-r${v.v}"><div class="dh-vt">${VJ[v.v]} ${VT[v.v]}</div><div class="dh-row"><span class="l">Answer</span><span class="jp">${it.r}</span></div></div>`:`<div class="dh-res dh-r${v.v}"><div class="dh-vt">${VJ[v.v]} ${VT[v.v]}</div>
          <div class="dh-row"><span class="l">Answer</span><span class="jp">${it.r}</span></div>
          ${it.a.length>1?`<div class="dh-row alt"><span class="l">Can also say</span><span>${it.a.slice(1).map(x=>'・'+esc(x)).join('<br>')}</span></div>`:''}
          ${hint?`<div class="dh-row"><span class="l">What to fix</span><span class="ne">${esc(hint)}</span></div>`:''}
          <div class="dh-row"><span class="l">Explanation</span><span class="ne">${esc(it.e)}</span></div>
</div>`}
        body+=`<article class="card dh-q ${v?'v-'+v.v:''}">${v?`<div class="stamp">${VJ[v.v]}</div>`:''}<p class="ne"><span class="num">${i}</span>${esc(it.ne)}</p>${inp(k,'日本語で書いてください',1)}${res}</article>`});
      if(c){pts+=gp;done+=g.it.length;
        if(!PAID())body+=`<section class="card dh-gx"><div class="dh-gxh"><b>${esc(g.t)}</b><span>${Math.round(gp/g.it.length*100)}%</span></div></section>`;
        else body+=`<section class="card dh-gx"><div class="dh-gxh"><b>${esc(g.t)}</b><span>${Math.round(gp/g.it.length*100)}%</span></div>${g.x&&g.x.length?`<table>${g.x.map(([h,l])=>`<tr><th>${esc(h)}</th><td class="ne">${esc(l)}</td></tr>`).join('')}</table>`:''}</section>`}
      else body+=`<div class="dh-chk"><button class="btn grad" data-gchk="${gi}">Check these ${g.it.length} · 答え合わせ</button></div>`});
    if(done){const all=done===cnt.g,p=Math.round(pts/done*100);score=all?pctCard(`Day ${n} · Grammar · 結果`,p,'◯ correct · △ almost (counts half) · ✕ not correct'):`<section class="card dh-score"><div><div class="eyebrow">Day ${n} · Grammar · so far</div><div class="big">${p}<span style="font-size:22px">%</span></div></div><div class="dh-pm"><span>Finish all ${D.g.length} grammar points to see your result.</span></div></section>`;
      if(all){const all2=LSG(LV,{}),d=all2[n]||(all2[n]={});if(!d.g||d.g.b<pts)d.g={b:pts,t:cnt.g};LSS(LV,all2)}}
    if(done===cnt.g&&!PAID())body+=teaser('g');
    body+=`<div class="dh-chk"><button class="btn ghost" data-dagain="1">Start again</button></div>`}
  else if(sec==='k'){const c=C.k;let i=0,pts=0;
    body=`<h3 class="dh-part">問題 · ＿＿の言葉の読み方として最もよいものを選びなさい。</h3>`;
    D.kl.forEach((K,ki)=>K.w.forEach((w,j)=>{const k=ki+'_'+j,ops=kops(w),a=A[k],ok=c&&a===w[1];if(ok)pts++;i++;
      body+=`<article data-kart="${k}" class="card q dh-tq ${c?(ok?'is-ok':'is-ng'):''}"><div class="meta"><span class="num">${i}</span></div>${c?`<div class="stamp">${ok?'〇':'✕'}</div>`:''}
        <div class="stem"><span class="dh-tg dh-kw1">${esc(w[0])}</span></div><div class="opts dh-vopts">${ops.map((o,x)=>{let cl='';if(c){if(o===w[1])cl='right';else if(a===o)cl='wrong'}else if(a===o)cl='sel';
        if(c&&!PAID())cl=a===o?(o===w[1]?'right':'wrong'):'';
        return `<button class="opt ${cl}" data-kq="${k}" data-ko="${esc(o)}" ${c?'disabled':''}><span class="c">${x+1}</span><span>${esc(o)}</span></button>`}).join('')}</div>
        ${c&&!PAID()?`<div class="expl ${ok?'ok':'ng'}"><div class="ex-h"><b>${ok?'◯ Correct':'✕ Not correct'}</b></div></div>`:''}
        ${c&&PAID()?`<div class="expl ${ok?'ok':'ng'}"><div class="ex-h"><b>${ok?'◯ Correct':a==null?'✕ No answer':'✕ Not correct'}</b><span>Answer: <b>${esc(w[1])}</b></span></div><div class="ex-sec"><span class="jp">${esc(w[0])}（${esc(w[1])}）</span> = <span class="ne">${esc(w[2])}</span></div></div>`:''}</article>`;
      if(c&&PAID()&&j===K.w.length-1)body+=kcard(K)}));
    if(c){const p=Math.round(pts/nk*100);score=pctCard(`Day ${n} · Kanji · 結果`,p,`${pts} of ${nk} correct`);
      const all2=LSG(LV,{}),d=all2[n]||(all2[n]={});if(!d.k||d.k.b<pts)d.k={b:pts,t:nk};LSS(LV,all2)}
    body+=`<div class="dh-chk">${c?`<button class="btn grad" data-dagain="1">Try again</button>`:`<button class="btn grad" data-kchk="1">Check answers · 答え合わせ</button>`}</div>`}
  else{const KN=LSG(LV+'_v'+n,{}),c=C.v;let unk=0;
    body=`<p class="hsub">${esc(D.vt[0])} <span class="ne">(${esc(D.vt[1])})</span>. Mark every word: ◯ I know it / ✕ I don't know it. Then press “Show meanings”: the words you don't know get their meaning and explanation.</p>`;
    D.vl.forEach((S,si)=>{body+=`<div class="dh-gp"><b>${esc(S.h)}</b></div><section class="card dh-vl">`;
      S.w.forEach((w,j)=>{const k=si+'_'+j,m=KN[k];if(m==='x')unk++;
        body+=`<div class="dh-vw ${m?'m-'+m:''}"><div class="dh-vj"><span class="jp">${w[1]?`<ruby>${esc(w[0])}<rt>${esc(w[1])}</rt></ruby>`:esc(w[0])}</span></div>
          <div class="dh-kb"><button class="${m==='o'?'on':''}" data-kn="${k}" data-v="o">◯ Know</button><button class="${m==='x'?'on x':''}" data-kn="${k}" data-v="x">✕ Don't know</button></div>
          ${c&&m==='x'?`<div class="dh-vm"><b class="ne">${esc(w[2])}</b> <small>(${esc(w[3])})</small>${w[4]&&PAID()?`<div class="ne">${esc(w[4])}</div>`:''}</div>`:''}</div>`});
      body+=`</section>`});
    const marked=Object.keys(KN).length;
    score=`<section class="card dh-score"><div><div class="eyebrow">Day ${n} · Meaning</div><div class="big">${marked-unk}<span style="font-size:20px;color:var(--muted)"> know · </span>${unk}<span style="font-size:20px;color:var(--muted)"> don't know · ${nv-marked} not marked</span></div></div></section>`;
    body+=`<div class="dh-chk"><button class="btn grad" data-vchk="1">${c?'Update meanings':'Show meanings · 意味を見る'}</button>${c?`<button class="btn ghost" data-vall="1">Show all meanings</button>`:''}</div>`}
  window.PSH.shell('dhw',hdr('Class Homework · Day '+n)+`<p><a href="#dhw">← All days</a></p>`+tabs+score+body);
  $$('[data-dsec]').forEach(b=>b.onclick=()=>{ST.sec=b.dataset.dsec;page(n);scrollTo(0,0)});
  $$('[data-dk]').forEach(el=>el.oninput=()=>{A[el.dataset.dk]=el.value;el.classList.remove('dh-miss')});
  const keep=f=>{const y=scrollY;f();page(n).then(()=>scrollTo(0,y))};
  $$('[data-gchk]').forEach(b=>b.onclick=()=>{const gi=+b.dataset.gchk,g=D.g[gi];
    const miss=g.it.map((it,j)=>j).filter(j=>!(A['g'+gi+':'+j]||'').trim());
    if(miss.length){miss.forEach(j=>{const el=$(`[data-dk="g${gi}:${j}"]`);if(el)el.classList.add('dh-miss')});needAll(b,miss.length);return}
    keep(()=>{C['g'+gi]=g.it.map((it,j)=>gradeS(it,A['g'+gi+':'+j]))});countCheck('g')});
  const kc=$('[data-kchk]');if(kc)kc.onclick=()=>{const miss=[];D.kl.forEach((K,ki)=>K.w.forEach((w,j)=>{if(A[ki+'_'+j]==null)miss.push(ki+'_'+j)}));
    if(miss.length){miss.forEach(k=>{const el=$(`[data-kart="${k}"]`);if(el)el.classList.add('dh-miss')});needAll(kc,miss.length);return}C.k=1;page(n);scrollTo(0,0);countCheck('k')};
  $$('[data-kq]').forEach(b=>b.onclick=()=>{A[b.dataset.kq]=b.dataset.ko;const y=scrollY;page(n).then(()=>scrollTo(0,y))});
  $$('[data-kn]').forEach(b=>b.onclick=()=>{const KN=LSG(LV+'_v'+n,{});KN[b.dataset.kn]=b.dataset.v;LSS(LV+'_v'+n,KN);keep(()=>{})});
  const vc=$('[data-vchk]');if(vc)vc.onclick=()=>{C.v=1;page(n);scrollTo(0,0);countCheck('v')};
  const va=$('[data-vall]');if(va)va.onclick=()=>keep(()=>{const KN={};D.vl.forEach((S,si)=>S.w.forEach((w,j)=>KN[si+'_'+j]='x'));LSS(LV+'_v'+n,KN)});
  $$('[data-dagain]').forEach(b=>b.onclick=()=>{if(sec==='g')Object.keys(C).filter(k=>k[0]==='g').forEach(k=>delete C[k]);else delete C[sec];ST.ans[sec]={};page(n);scrollTo(0,0)});
}

/* ---------- Unit (grammar) and Week (kanji) tests: 10 questions per page, check, then the next 10 ---------- */
let TESTS=[],READY=[1];let IDX=null;
async function loadIdx(){if(!IDX)try{IDX=await fetch('dayhw/index.json').then(r=>r.json());TESTS=IDX.tests;READY=IDX.days}catch(e){IDX={}}}
const TS={name:null,ans:{},pg:0,chk:{}};const TD={};
async function test(name,pg){await loadIdx();const jd=name.match(/^jd(\d+)$/);
  if(jd&&!TD[name]){const n=+jd[1];let D;try{D=await load(n)}catch(e){location.replace(location.pathname+'#home');return}if(!D.j||!D.j.length)return page(n);TD[name]={t:'Day '+n+' · JLPT grammar',q:D.j}}
  const T=jd?[name,'問','Day '+jd[1]+' · JLPT grammar','Day '+jd[1]+' grammar · JLPT-style questions']:TESTS.find(t=>t[0]===name);if(!T)return list();
  if(!TD[name]){const t=await tokOf(name);const j=t?await fetch('dayhw/x/'+t+'.json').then(r=>r.ok?r.json():null).catch(()=>null):null;
    if(!j||j.t!==T[2]){const g=GOT();delete g[name];LSS(LV+'_gk',g);location.replace(location.pathname+'#home');return}TD[name]=j}
  const D=TD[name],N=D.q.length,P=Math.ceil(N/10);if(TS.name!==name){TS.name=name;TS.ans={};TS.chk={}}
  pg=Math.max(0,Math.min(P-1,pg||0));TS.pg=pg;const c=TS.chk[pg],from=pg*10,to=Math.min(N,from+10);
  let right=0,body='';
  for(let i=from;i<to;i++){const q=D.q[i],a=TS.ans[i],ok=c&&a===q.a;if(ok)right++;
    const head=q.k==='★'&&(i===0||D.q[i-1].k!=='★')?`<h3 class="dh-part">問題2 · ★ に入るものを選びなさい</h3>`:q.k==='文'&&i===from&&i===0?`<h3 class="dh-part">問題1 · （　）に入るものを選びなさい</h3>`:q.k==='読'&&i===0?`<h3 class="dh-part">問題1 · ＿＿の言葉の読み方を選びなさい</h3>`:q.k==='書'&&(i===0||D.q[i-1].k!=='書')?`<h3 class="dh-part">問題2 · ＿＿の言葉を漢字で書くとき、最もよいものを選びなさい</h3>`:q.k==='脈'&&(i===0||D.q[i-1].k!=='脈')?`<h3 class="dh-part">問題1 · （　）に入れるのに最もよいものを選びなさい</h3>`:q.k==='換'&&(i===0||D.q[i-1].k!=='換')?`<h3 class="dh-part">問題2 · ＿＿に意味が最も近いものを選びなさい</h3>`:'';
    const ops=q.o.map((o,j)=>{let cl='';if(c){if(j===q.a)cl='right';else if(a===j)cl='wrong'}else if(a===j)cl='sel';
      return `<button class="opt ${cl}" data-tq="${i}" data-to="${j}" ${c?'disabled':''}><span class="c">${j+1}</span><span>${q.or_[j]}</span></button>`}).join('');
    body+=`${head}<article data-tart="${i}" class="card q dh-tq ${c?(ok?'is-ok':'is-ng'):''}"><div class="meta"><span class="num">${i+1}</span></div>${c?`<div class="stamp">${ok?'〇':'✕'}</div>`:''}
      <div class="stem">${q.qr.replace(/★/,'<b class="dh-star">★</b>')}</div><div class="opts ${q.o.some(o=>o.length>8)?'long':''}">${ops}</div>
      ${c?`<div class="expl ${ok?'ok':'ng'}"><div class="ex-h"><b>${ok?'◯ Correct':a==null?'✕ No answer':'✕ Wrong'}</b><span>Answer: <b>${q.a+1}. ${esc(q.o[q.a])}</b></span></div>${jd&&!PAID()?'':`<div class="ex-sec"><span class="ne">${esc(q.e)}</span></div>`}</div>`:''}</article>`}
  const done=Object.keys(TS.chk).map(Number),tot=done.reduce((s,p)=>{for(let i=p*10;i<Math.min(N,p*10+10);i++)if(TS.ans[i]===D.q[i].a)s++;return s},0),cn=done.reduce((s,p)=>s+Math.min(N,p*10+10)-p*10,0);
  const last=pg===P-1,allDone=done.length===P;
  if(allDone){const b=LSG(LV+'_t',{});if(!b[name]||b[name].b<tot){b[name]={b:tot,t:N};LSS(LV+'_t',b)}}
  const pager=`<div class="dh-pager">${Array.from({length:P},(_,p)=>`<button class="${p===pg?'on':''} ${TS.chk[p]?'done':''}" data-tp="${p}">${p*10+1}–${Math.min(N,p*10+10)}</button>`).join('')}</div>`;
  const score=c?(allDone?pctCard(T[2]+' · 結果',Math.round(tot/N*100),`${tot} of ${N} correct`):`<section class="card dh-score"><div><div class="eyebrow">Questions ${from+1}–${to}</div><div class="big">${Math.round(right/(to-from)*100)}<span style="font-size:22px">%</span></div></div><div class="dh-pm"><span>So far: ${Math.round(tot/cn*100)}% · Finish all ${N} questions to see your result.</span></div></section>`):'';
  const ad=allDone&&last&&name.startsWith('week')&&!PAID()?teaser('w'):'';
  window.PSH.shell('dhw',hdr(T[2],'JLPT-style test. Choose the right answer for every question, like the real exam.')+`<p>${jd?`<a href="#dhw/${jd[1]}">← Day ${jd[1]}</a>`:'<a href="#dhw">← Class Homework</a>'}</p><p class="hsub">${esc(T[3])} · ${N} questions · 10 at a time. Choose the answers, press “Check”, then go to the next 10.</p>`+pager+score+body+
    ad+`<div class="dh-chk">${c?(last?`<button class="btn ghost" data-tagain="1">Start again</button>`:`<button class="btn grad" data-tp="${pg+1}">Next: questions ${to+1}–${Math.min(N,to+10)} →</button>`):`<button class="btn grad" data-tchk="1">Check · 答え合わせ</button>`}</div>`);
  $$('[data-tq]').forEach(b=>b.onclick=()=>{TS.ans[+b.dataset.tq]=+b.dataset.to;const y=scrollY;test(name,pg).then(()=>scrollTo(0,y))});
  $$('[data-tp]').forEach(b=>b.onclick=()=>{location.hash='#dhw/t/'+name+'/'+(+b.dataset.tp+1)});
  const ck=$('[data-tchk]');if(ck)ck.onclick=()=>{const miss=[];for(let i=from;i<to;i++)if(TS.ans[i]==null)miss.push(i);
    if(miss.length){miss.forEach(i=>{const el=$(`[data-tart="${i}"]`);if(el)el.classList.add('dh-miss')});needAll(ck,miss.length);return}TS.chk[pg]=1;test(name,pg);scrollTo(0,0);countCheck(name.startsWith('week')?'t':name.startsWith('voc')?'v':'g')};
  const ag=$('[data-tagain]');if(ag)ag.onclick=()=>{TS.ans={};TS.chk={};location.hash='#dhw/t/'+name+'/1'};
}
window.renderDHW=r=>{let s=r.match(/^dhw\/((?:gu|kw|mw)\d+)(?:\/([0-9a-f]{16}))?$/);if(s){const id=LONG(s[1]);ptoks().then(T=>{const t=s[2]||T[id];if(t)GIVE(id,t);location.replace(location.pathname+'#dhw/t/'+id)});return}
  s=r.match(/^dhw\/t\/(\w+)/);if(s&&!/^jd\d+$/.test(s[1])&&!OPENP()&&!GOT()[s[1]]){location.replace(location.pathname+'#home');return}
  let m=r.match(/^dhw\/t\/(\w+)(?:\/(\d+))?$/);if(m)return test(m[1],(+m[2]||1)-1);m=r.match(/^dhw\/(\d+)(?:\/([0-9a-f]{16}))?$/);if(m)return page(+m[1],m[2]);list()};
window.DHW={grade:gradeS,gradeK,norm};
})();
