// Class Homework (N3 Day 1–52): Nepali → Japanese sentences (grammar + meaning) and kanji writing.
// Data: dayhw/dNN.json from raku-nihongo/website-lib/dayhw/build.py
//  g:[{n,t,m,it:[item]}], v:[{w,rd,m,...item}], k:[{s,ne,a:[..],rd,r,e}]
//  item = {ne, a:[accepted answers], r:model answer ruby html, tk:[[ [surface,[readings],optional,key] ]], e}
// Checking: ◯ = matches an accepted answer (kanji or kana, optional parts may be left out),
//           △ = the grammar / key word is right but the rest differs from the model, ✕ = key part missing.
(function(){
const DAYS=52,FREE=1,LV='n3';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DD={};const ST={day:1,sec:'g',ans:{},chk:null};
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
function keyParts(tk){const k=tk.filter(t=>t[3]);if(!k.length)return null;return [k.map(t=>t[0]).join(''),k.map(t=>t[1][0]).join('')]}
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
  const a=best(raw,it.a),kp=keyParts(it.tk[a]),anyKey=it.tk.map(keyParts).filter(Boolean);
  if(anyKey.some(k=>s.includes(k[0])||s.includes(k[1])))return {v:'s',a,why:'The key part is right. Other words differ from the model answer: compare the red and green parts.'};
  return {v:'x',a,why:kp?`The key part 「${kp[0]}」 is missing or wrong.`:'Different from the model answer.'}}
function gradeK(it,raw){const s=norm(raw);if(!s)return {v:'x',why:'No answer.'};
  if(it.a.some(a=>norm(a)===s))return {v:'o'};
  if(s===norm(it.rd))return {v:'x',why:'You wrote it in hiragana. Write it in kanji.'};
  return {v:'x',why:'Wrong kanji. Compare with the correct answer.'}}
const VJ={o:'◯',s:'△',x:'✕'},VT={o:'Correct',s:'Almost',x:'Wrong'};
async function load(n){if(!DD[n])DD[n]=await fetch('dayhw/d'+String(n).padStart(2,'0')+'.json').then(r=>{if(!r.ok)throw 0;return r.json()});return DD[n]}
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
.dh-legend{font-size:13px;color:var(--muted)}
</style>`;
function hdr(sub){return `${$('#dhwcss')?'':css}<section class="card dhero"><div><div class="eyebrow">JLPT N3 · クラス宿題 CLASS HOMEWORK</div><h2>${sub}</h2>
  <p class="muted">Every class day: grammar sentences, kanji and word meanings. Write your answer in Japanese, then press “Check answers”. You will see what is wrong, why, and the correct answer.</p></div></section>`}
function list(){const res=LSG(LV,{});let h='';
  for(let n=1;n<=DAYS;n++){const r=res[n]||{},on=n<=FREE||OPENP();const ready=n<=1;
    const sc=['g','k','v'].filter(s=>r[s]).map(s=>r[s]),pct=sc.length?Math.round(sc.reduce((a,x)=>a+x.b/x.t,0)/3*100):0;
    h+=ready?`<a class="card dh-day" href="#dhw/${n}"><b>Day ${n}</b><small>${on?(sc.length?'Best '+pct+'%':'Not started'):'🔒 Subscription'}</small><div class="bar"><i style="width:${pct}%;background:${pct>=70?'var(--ok)':'var(--shu)'}"></i></div></a>`
      :`<div class="card dh-day off"><b>Day ${n}</b><small>Coming soon</small></div>`}
  window.PSH.shell('dhw',hdr('Class Homework · Day 1–52')+`<div class="dh-days">${h}</div>`)}
const OPENP=()=>!window.PSH||!window.PSH.open||window.PSH.open(LV);
async function page(n){
  if(n>FREE&&!OPENP()){window.PSH.shell('dhw',hdr('Class Homework · Day '+n)+window.PSH.lockCard(LV));return}
  let D;try{D=await load(n)}catch(e){window.PSH.shell('dhw',hdr('Class Homework · Day '+n)+'<section class="card empty">Coming soon.</section>');return}
  if(ST.day!==n){ST.day=n;ST.ans={};ST.chk=null}
  const sec=ST.sec,cnt={g:D.g.reduce((a,g)=>a+g.it.length,0),k:D.k.length,v:D.v.length};
  const tabs=`<div class="dh-tabs" role="tablist">${[['g','文法','Grammar'],['k','漢字','Kanji'],['v','語彙','Meaning']].map(([s,j,e])=>`<button role="tab" aria-selected="${s===sec}" class="${s===sec?'on':''}" data-dsec="${s}"><b>${j} · ${e}</b><small>${cnt[s]} questions${(LSG(LV,{})[n]||{})[s]?' · best '+LSG(LV,{})[n][s].b+'/'+cnt[s]:''}</small></button>`).join('')}</div>`;
  const chk=ST.chk&&ST.chk.sec===sec?ST.chk:null,A=ST.ans[sec]||(ST.ans[sec]={});
  let i=0,body='',pts=0;
  const res=(it,g,k)=>{if(!chk)return '';const v=chk.r[k];pts+=v.v==='o'?1:v.v==='s'?.5:0;
    if(it.tk){const [s,m]=diff(A[k]||'',it.a[v.a]);
      return `<div class="dh-res"><div class="why">${VJ[v.v]} ${VT[v.v]}${v.why?' — '+esc(v.why):''}</div>
        ${v.v!=='o'&&(A[k]||'').trim()?`<div><span class="l">Your answer</span><span class="jp">${s}</span></div><div><span class="l">Model answer</span><span class="jp">${m}</span></div>`:''}
        <div><span class="l">Correct answer</span><span class="jp">${it.r}</span></div>
        ${it.a.length>1?`<div class="alt"><span class="l">Also correct</span>${it.a.slice(1).map(esc).join(' ／ ')}</div>`:''}
        <div><span class="l">Explanation</span><span class="ne">${esc(it.e)}</span></div></div>`}
    const [s,m]=diff(A[k]||'',it.a[0]);
    return `<div class="dh-res"><div class="why">${VJ[v.v]} ${VT[v.v]}${v.why?' — '+esc(v.why):''}</div>
      ${v.v!=='o'&&(A[k]||'').trim()?`<div><span class="l">Your answer</span><span class="jp">${s}</span></div>`:''}
      <div><span class="l">Correct answer</span><span class="jp">${it.r}（${esc(it.rd)}）</span></div><div><span class="l">Explanation</span><span class="ne">${esc(it.e)}</span></div></div>`};
  const q=(it,k,inner)=>{i++;const v=chk&&chk.r[k];return `<article class="card dh-q ${v?'v-'+v.v:''}">${v?`<div class="stamp">${VJ[v.v]}</div>`:''}${inner}
    ${it.tk?`<textarea lang="ja" rows="2" data-dk="${k}" placeholder="日本語で書いてください" ${chk?'readonly':''}>${esc(A[k]||'')}</textarea>`:`<input lang="ja" data-dk="${k}" placeholder="漢字で書いてください" value="${esc(A[k]||'')}" ${chk?'readonly':''}>`}${res(it,null,k)}</article>`};
  if(sec==='g'){body=`<p class="hsub">Translate each Nepali sentence into Japanese. Use the grammar shown above it.</p>`;
    D.g.forEach((g,gi)=>{body+=`<div class="dh-gp"><span class="n">${esc(g.n)}</span><b>${esc(g.t)}</b><div class="ne">${esc(g.m)}</div></div>`;
      g.it.forEach((it,j)=>{body+=q(it,gi+'_'+j,`<p class="ne"><span class="num">${i+1}</span>${esc(it.ne)}</p>`)})})}
  else if(sec==='k'){body=`<p class="hsub">Write the underlined word in kanji.</p>`;
    D.k.forEach((it,j)=>{body+=q(it,'k'+j,`<div class="jp"><span class="num">${i+1}</span>${esc(it.s).replace(/【(.*?)】/,'<u>$1</u>')}</div><p class="ne">${esc(it.ne)}</p>`)})}
  else{body=`<p class="hsub">Translate each Nepali sentence into Japanese. Use the word shown.</p>`;
    D.v.forEach((it,j)=>{body+=q(it,'v'+j,`<div class="dh-word">${esc(it.w)}（${esc(it.rd)}）<span class="ne"> = ${esc(it.m)}</span></div><p class="ne"><span class="num">${i+1}</span>${esc(it.ne)}</p>`)})}
  const tot=cnt[sec];
  const score=chk?`<section class="card dh-score"><div><div class="eyebrow">Day ${n} · ${sec==='g'?'Grammar':sec==='k'?'Kanji':'Meaning'} · 結果</div><div class="big">${pts}<span style="font-size:20px;color:var(--muted)"> / ${tot}</span></div></div>
    <div class="dh-legend">◯ Correct = 1 point · △ Almost (key part right, other words differ) = ½ point · ✕ Wrong = 0<br><span style="color:var(--shu)">Red</span> = wrong or extra in your answer · <span style="color:var(--ok)">Green</span> = missing part.</div></section>`:'';
  window.PSH.shell('dhw',hdr('Class Homework · Day '+n)+`<p><a href="#dhw">← All days</a></p>`+tabs+score+body+
    `<div style="display:flex;gap:10px;margin:16px 0">${chk?`<button class="btn grad" data-dagain="1">Try again</button>`:`<button class="btn grad" data-dcheck="1">Check answers · 答え合わせ</button>`}</div>`);
  $$('[data-dsec]').forEach(b=>b.onclick=()=>{ST.sec=b.dataset.dsec;page(n);scrollTo(0,0)});
  $$('[data-dk]').forEach(el=>el.oninput=()=>{A[el.dataset.dk]=el.value});
  const c=$('[data-dcheck]');if(c)c.onclick=()=>{const r={};
    if(sec==='g')D.g.forEach((g,gi)=>g.it.forEach((it,j)=>{const k=gi+'_'+j;r[k]=gradeS(it,A[k])}));
    else if(sec==='k')D.k.forEach((it,j)=>r['k'+j]=gradeK(it,A['k'+j]));
    else D.v.forEach((it,j)=>r['v'+j]=gradeS(it,A['v'+j]));
    ST.chk={sec,r};const p=Object.values(r).reduce((a,v)=>a+(v.v==='o'?1:v.v==='s'?.5:0),0);
    const all=LSG(LV,{}),d=all[n]||(all[n]={});if(!d[sec]||d[sec].b<p)d[sec]={b:p,t:tot};LSS(LV,all);page(n);scrollTo(0,0)};
  const ag=$('[data-dagain]');if(ag)ag.onclick=()=>{ST.chk=null;ST.ans[sec]={};page(n);scrollTo(0,0)};
}
window.renderDHW=r=>{const m=r.match(/^dhw\/(\d+)$/);if(m)return page(+m[1]);list()};
window.DHW={grade:gradeS,gradeK,norm};
})();
