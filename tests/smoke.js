// Smoke test: open the main pages of every course and fail on any JavaScript error.
const {chromium}=require('playwright');
/* the small .z.bin copies must match their big locked JSON (run tools/zlock.py after every repack) */
const fs=require('fs');for(const f of ['locked.json','units-locked.json','locked-n4.json','units-n4-locked.json','locked-n5.json','units-n5-locked.json','locked-n2.json','units-n2-locked.json','locked-n1.json','units-n1-locked.json']){if(!fs.existsSync(f))continue;
  const L=JSON.parse(fs.readFileSync(f,'utf8')),z=f.replace(/\.json$/,'.z.bin');if(!fs.existsSync(z)){console.error('FAILED missing '+z);process.exit(1)}
  const t=fs.readFileSync(z).subarray(4,36).toString(),want=L.iv.slice(0,16).padEnd(16)+String(L.ct.length).padStart(16,'0');
  if(t!==want){console.error('FAILED '+z+' is older than '+f+': run python3 tools/zlock.py MASTER.json');process.exit(1)}}
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  const base='http://localhost:8765/';
  const go=async h=>{await pg.goto(base+h);await pg.waitForTimeout(1500)};
  await go('#home');
  for(const ex of ['n3','n4','n5','n2','n1']){
    await pg.evaluate(ex=>localStorage.setItem('rk_exam',JSON.stringify(ex)),ex);
    for(const h of ['#home','#units','#quiz','#mock','#srs','#review','#words','#books','#pass','#acc','#unlock']){await go(h);
      const n=await pg.evaluate(()=>document.querySelector('main')?document.querySelector('main').innerText.length:0);
      if(n<20)errs.push(ex+' '+h+': page is empty')}
  }
  for(const h of ['#sc/drive','#sc/drive/units','#sc/drive/unit/1','#sc/drive/practice','#sc/drive/practice/1','#sc/drive/test/1','#sc/drive/mock','#sc/drive/mock/kari','#sc/drive/cards','#sc/drive/mistakes','#sc/drive/dict','#sc/drive/books','#sc/drive/books/1']){await go(h);
    const n=await pg.evaluate(()=>document.querySelector('.scx')?document.querySelector('.scx').innerText.length:0);
    if(n<40)errs.push('driving '+h+': page is empty')}
  for(const h of ['#sc/care','#sc/care/points/1','#sc/care/points/2','#sc/care/mock','#sc/care/mock/1','#sc/care/book']){await go(h);
    const n=await pg.evaluate(()=>document.querySelector('.kx')?document.querySelector('.kx').innerText.length:0);
    if(n<40)errs.push('nursing '+h+': page is empty')}
  await pg.evaluate(()=>localStorage.setItem('rk_exam','"n3"'));await go('#home');
  await pg.evaluate(()=>document.querySelector('#splash')&&document.querySelector('#splash').remove());
  await pg.click('[data-go="kanji"]');await pg.waitForTimeout(1200);
  if(!await pg.$('.opt'))errs.push('practice: no questions');
  await b.close();
  if(errs.length){console.error('FAILED\n'+errs.join('\n'));process.exit(1)}console.log('smoke test ok');
})();
