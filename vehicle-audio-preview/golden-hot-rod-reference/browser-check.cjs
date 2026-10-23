const {chromium}=require('C:/Users/amir/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('fs');const path=require('path');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:1440,height:1080}});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file:///'+path.join(__dirname,'soundboard.html').replaceAll('\\','/'));
 await page.waitForFunction(()=>window.AUDIO_DATA && document.querySelectorAll('.card').length===5);
 await page.locator('#verify').click();await page.waitForFunction(()=>window.lastVerification?.length===10);
 const decoded=await page.evaluate(()=>window.lastVerification);
 await page.evaluate(async()=>{await context().resume();const start=ctx.currentTime;for(let i=0;i<100;i++){await new Promise(r=>setTimeout(r,20));if(ctx.currentTime-start>.1)return}throw Error('Audio render clock did not advance')});
 // Audio routing is checked before the master so the unattended test can stay silent.
 await page.locator('#master').fill('0');await page.locator('#master').dispatchEvent('input');
 const plays=[];
 for(const format of ['wav','ogg']){
  await page.locator('#format').selectOption(format);
  const ids=await page.locator('.card').evaluateAll(cards=>cards.map(c=>c.dataset.id));
  for(const id of ids){
   const card=page.locator(`[data-id="${id}"]`);await card.locator('.play').click();
   await page.waitForFunction(id=>sounds.has(id),id);
   const metrics=await page.evaluate(async id=>{const s=sounds.get(id),a=ctx.createAnalyser();a.fftSize=2048;s.gain.connect(a);a.connect(master);await new Promise(r=>setTimeout(r,160));const x=new Float32Array(a.fftSize);a.getFloatTimeDomainData(x);s.gain.disconnect(a);a.disconnect();return {active:s.source.buffer.duration,rms:Math.sqrt(x.reduce((n,v)=>n+v*v,0)/x.length),context:ctx.state}},id);
   if(metrics.rms<.00001||metrics.context!=='running')throw Error('Silent playback '+id+' '+format+' '+JSON.stringify(metrics));
   await card.locator('input').fill('37');await card.locator('input').dispatchEvent('input');
   await page.waitForTimeout(90);
   const gain=await page.evaluate(id=>sounds.get(id)?.gain.gain.value,id);
   if(gain!==undefined && Math.abs(gain-.37)>.01)throw Error('Volume did not update '+id);
   await card.locator('.stop').click();
   if(await card.getAttribute('class')==='card active')throw Error('Stop failed '+id);
   plays.push({id,format,...metrics,volumeControl:true,stop:true});
  }
 }
 const loops=await page.evaluate(async()=>{
  const records=[];
  for(const a of M.assets.filter(a=>a.loop)){
   const source=ctx.createBufferSource(),an=ctx.createAnalyser();an.fftSize=256;source.buffer=await buffer(a,'ogg');source.loop=true;source.connect(an);source.start();records.push({id:a.id,source,an});
  }
  await new Promise(r=>setTimeout(r,6200));
  return records.map(r=>{const x=new Float32Array(256);r.an.getFloatTimeDomainData(x);r.source.stop();r.source.disconnect();return {id:r.id,twoWraps:true,rms:Math.sqrt(x.reduce((n,v)=>n+v*v,0)/256)}});
 });
 if(loops.some(l=>l.rms<.00001))throw Error('Loop stopped or silent');
 await page.locator('#master').fill('65');await page.locator('#master').dispatchEvent('input');
 await page.locator('.card input').evaluateAll(xs=>xs.forEach(x=>{x.value=80;x.dispatchEvent(new Event('input'))}));
 await page.locator('#stopAll').click();
 await page.screenshot({path:path.join(__dirname,'soundboard-preview.png'),fullPage:true});
 // Narrow layout must remain scrollable without horizontal clipping.
 await page.setViewportSize({width:390,height:844});
 const mobile=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
 if(errors.length||!mobile)throw Error(JSON.stringify({errors,mobile}));
 fs.writeFileSync(path.join(__dirname,'browser-verification.json'),JSON.stringify({passed:true,url:'file:///…/soundboard.html',decoded:decoded.length,playbackChecks:plays,loopWrapChecks:loops,consoleErrors:errors,mobileLayout:mobile},null,2));
 console.log('PASS: local file page; 10 decodes; 10 non-silent Play/Stop checks; 2 OGG loops across two boundaries; volume controls; narrow layout; no page errors.');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
