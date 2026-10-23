const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--autoplay-policy=document-user-activation-required','--disable-audio-output']});
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 await context.addInitScript(()=>{
  localStorage.setItem('summitSprint.selectedVehicle.v1','electric');
  window.audioEvents=[];
  const create=AudioContext.prototype.createBufferSource;
  AudioContext.prototype.createBufferSource=function(){
   const source=create.call(this),ctx=this,entry={source,ctx,starts:[],stops:[]};
   audioEvents.push(entry);
   const start=source.start.bind(source),stop=source.stop.bind(source);
   source.start=(...args)=>{entry.starts.push({at:ctx.currentTime,when:args[0]??ctx.currentTime,offset:args[1]??0,rate:source.playbackRate.value});return start(...args)};
   source.stop=(...args)=>{entry.stops.push({at:ctx.currentTime,when:args[0]??ctx.currentTime});return stop(...args)};
   return source;
  };
 });
 const page=await context.newPage(),errors=[],checks=[],requests=[];
 page.on('request',r=>{if(r.url().includes('/assets/audio/'))requests.push(r.url())});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
 const check=(name,pass,detail)=>{checks.push({name,pass,detail});assert.ok(pass,name+': '+JSON.stringify(detail))};
 try{
  await page.goto('http://127.0.0.1:4178/index.html?audio=electric-v1');
  await page.waitForFunction(()=>window.__SUMMIT_GAME__?.scene.getScene('welcome').menuReady);
  const pos=await page.evaluate(()=>{const b=__SUMMIT_GAME__.scene.getScene('welcome').menuButtons.play;return{x:b.x,y:b.y}});
  await page.touchscreen.tap(pos.x,pos.y);
  await page.waitForFunction(()=>VehicleAudio.session?.data?.size===5);
  check('Trusted Play unlocks Roadster profile',await page.evaluate(()=>VehicleAudio.context.state==='running'&&VehicleAudio.session.profile.version==='electric-v1'));
  await page.keyboard.down('ArrowRight');await page.waitForTimeout(180);await page.keyboard.up('ArrowRight');await page.waitForTimeout(50);
  check('Real gas press/release starts attack then release',await page.evaluate(()=>{
   const a=VehicleAudio.session;return audioEvents.some(e=>e.source.buffer===a.data.get(a.profile.acceleration).buffer&&e.starts.length)&&a.voices.get('engine')?.id===a.profile.release;
  }));
  await page.evaluate(()=>{
   __SUMMIT_GAME__.loop.sleep();window.a=VehicleAudio.session;
   window.t={...a.telemetry,fuel:20,gas:false,reverse:false,speed:0,wheelSpeed:0,load:0};
   window.originalLoops=[...a.nodes.values()].map(n=>n.source);
   window.analyser=VehicleAudio.context.createAnalyser();analyser.fftSize=2048;VehicleAudio.master.connect(analyser);
  });
  for(const interval of [80,150,300,600]){
   const r=await page.evaluate(async interval=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    a.update({...t,gas:false},0);await wait(120);a.cooldowns.clear();
    const buffer=a.data.get(a.profile.acceleration).buffer,startIndex=audioEvents.length,pressed=[];
    let peak=0,maxVoices=0,maxRetiring=0;
    for(let i=0;i<6;i++){
     const now=VehicleAudio.context.currentTime;a.update({...t,gas:true,load:.6},.016);
     const voice=a.voices.get('engine');pressed.push({at:now,id:voice?.id,source:voice?.source});
     maxVoices=Math.max(maxVoices,a.voices.size);maxRetiring=Math.max(maxRetiring,a.retiringVoices.size);
     await wait(interval/2);
     const samples=new Float32Array(2048);analyser.getFloatTimeDomainData(samples);for(const s of samples)peak=Math.max(peak,Math.abs(s));
     a.update({...t,gas:false},.016);await wait(interval/2);
    }
    const attacks=audioEvents.slice(startIndex).filter(e=>e.source.buffer===buffer&&e.starts.length);
    const fades=attacks.flatMap(e=>e.stops.filter(s=>Math.abs((s.when-s.at)-.025)<.006));
    return{interval,presses:pressed.length,attacks:attacks.length,immediate:attacks.every((e,i)=>e.starts[0].when<=e.starts[0].at+.001&&e.source===pressed[i].source),
     unique:new Set(pressed.map(p=>p.source)).size,fadeCount:fades.length,maxVoices,maxRetiring,peak,
     duration:attacks.map(e=>e.stops[0].when-e.starts[0].when),rates:attacks.map(e=>e.starts[0].rate),offsets:attacks.map(e=>e.starts[0].offset)};
   },interval);
   check(`Six immediate attacks at ${interval} ms; bounded fades and headroom`,r.attacks===6&&r.unique===6&&r.immediate&&r.maxVoices===1&&r.maxRetiring<=1&&(interval===600||r.fadeCount===6)&&r.peak>0&&r.peak<.8,r);
  }
  const guards=await page.evaluate(async()=>{
   const wait=ms=>new Promise(r=>setTimeout(r,ms));await wait(100);a.lastThrottle=false;a.cooldowns.clear();
   const buffer=a.data.get(a.profile.acceleration).buffer,count=()=>audioEvents.filter(e=>e.source.buffer===buffer&&e.starts.length).length;
   const before=count();a.update({...t,gas:true},.016);a.lastThrottle=false;a.update({...t,gas:true},.016);
   const immediate=count()-before;await wait(90);a.lastThrottle=false;const old=a.voices.get('engine');a.update({...t,gas:true},.016);
   const next=a.voices.get('engine'),retired=a.retiringVoices.has(old);
   await wait(60);return{immediate,after90:count()-before,replaced:next!==old,retired,cleaned:!a.retiringVoices.has(old)};
  });
  check('Duplicate guard and occupied acceleration replacement',guards.immediate===1&&guards.after90===2&&guards.replaced&&guards.retired&&guards.cleaned,guards);
  const pitch=await page.evaluate(async()=>{
   const wait=ms=>new Promise(r=>setTimeout(r,ms));a.update({...t,gas:false},.016);await wait(100);
   a.update({...t,gas:true},.016);const low=a.voices.get('engine'),lowEvent=audioEvents.find(e=>e.source===low.source).starts[0];
   a.update({...t,gas:true,speed:23,wheelSpeed:3,load:1},.016);await wait(100);const dynamic=low.source.playbackRate.value;
   a.update({...t,gas:false},.016);await wait(100);a.update({...t,gas:true,speed:23,wheelSpeed:3,load:1},.016);
   const high=a.voices.get('engine'),highEvent=audioEvents.find(e=>e.source===high.source).starts[0];
   return{lowRate:lowEvent.rate,highRate:highEvent.rate,dynamic,lowOffset:lowEvent.offset,highOffset:highEvent.offset};
  });
  check('RPM/load change rate and sample offset, including during an attack',pitch.lowRate>=.89999&&pitch.highRate<=1.25&&pitch.highRate>pitch.lowRate+.1&&pitch.dynamic>pitch.lowRate+.1&&pitch.highOffset>pitch.lowOffset+.3,pitch);
  const steady=await page.evaluate(async()=>{
   const wait=ms=>new Promise(r=>setTimeout(r,ms));const buffer=a.data.get(a.profile.acceleration).buffer;
   const count=()=>audioEvents.filter(e=>e.source.buffer===buffer&&e.starts.length).length,before=count();
   for(let i=0;i<25;i++){a.update({...t,gas:true,speed:15,wheelSpeed:1,load:.5},.04);await wait(40)}
   return{extra:count()-before,attackEnded:!a.voices.has('engine'),sameLoops:[...a.nodes.values()].every((n,i)=>n.source===originalLoops[i]),gains:[...a.nodes.values()].map(n=>n.gain.gain.value)};
  });
  check('Sustained throttle stays smooth with persistent loops and no repeated attack',steady.extra===0&&steady.attackEnded&&steady.sameLoops,steady);
  const empty=await page.evaluate(async()=>{
   const wait=ms=>new Promise(r=>setTimeout(r,ms));a.update({...t,gas:false},.016);await wait(100);a.update({...t,gas:true},.016);
   a.update({...t,gas:true,fuel:0},.016);await wait(100);const before=audioEvents.length;
   for(let i=0;i<4;i++){a.update({...t,gas:false,fuel:0},.04);a.update({...t,gas:true,fuel:0},.04);await wait(100)}
   return{newVoices:audioEvents.length-before,power:a.power.gain.value,voices:a.voices.size,tails:a.retiringVoices.size};
  });
  check('Zero fuel stops attacks and refuses all new presses',empty.newVoices===0&&empty.power<.001&&empty.voices===0&&empty.tails===0,empty);
  await page.evaluate(()=>__SUMMIT_GAME__.scene.getScene('drive').setUserPaused(true));await page.waitForTimeout(150);
  check('Pause suspends audio',await page.evaluate(()=>VehicleAudio.context.state==='suspended'));
  await page.evaluate(()=>__SUMMIT_GAME__.loop.wake());await page.waitForTimeout(250);const resumePoint=await page.evaluate(()=>{const r=__SUMMIT_GAME__.scene.getScene('drive').pauseRoot;return{x:r.panel.x+r.buttons.resume.x,y:r.panel.y+r.buttons.resume.y}});await page.touchscreen.tap(resumePoint.x,resumePoint.y);await page.waitForFunction(()=>VehicleAudio.context.state==='running');
  const resume = await page.evaluate(()=>({state:VehicleAudio.context.state,active:a.active,ownerPaused:a.owner.gamePaused,paused:a.paused,hidden:document.hidden,blocked:a.blocked,same:[...a.nodes.values()].every((n,i)=>n.source===originalLoops[i]),count:a.nodes.size}));check('Resume retains loops',resume.state==='running'&&resume.same&&resume.count===2,resume);
  await page.evaluate(()=>{__SUMMIT_GAME__.loop.wake();__SUMMIT_GAME__.scene.getScene('drive').scene.restart({vehicleId:'electric'})});
  for(let i=0;i<3;i++){
   await page.waitForFunction(()=>VehicleAudio.session?.data?.size===5);await page.waitForTimeout(150);
   await page.evaluate(()=>{window.retired=VehicleAudio.session;retired.update({...retired.telemetry,gas:true,fuel:20},.016);retired.lastThrottle=false;retired.cooldowns.clear();retired.update({...retired.telemetry,gas:true,fuel:20},.016);__SUMMIT_GAME__.scene.getScene('drive').scene.restart({vehicleId:'electric'})});
   await page.waitForFunction(()=>VehicleAudio.session?.data?.size===5);await page.waitForTimeout(180);
   check(`Restart ${i+1} clears active and retiring voices`,await page.evaluate(()=>!retired.active&&retired.nodes.size===0&&retired.voices.size===0&&retired.retiringVoices.size===0&&VehicleAudio.session.nodes.size===2));
  }


  for(const [name,keys] of [['front',['ArrowRight']],['rear',['ArrowLeft']],['both',['ArrowLeft','ArrowRight']]]) {
   await page.evaluate(()=>{const d=__SUMMIT_GAME__.scene.getScene('drive'),B=Phaser.Physics.Matter.Matter.Body;d.fuel=80;for(const b of d.vehicle.bodies){B.translate(b,{x:0,y:-400});B.setVelocity(b,{x:0,y:0});B.setAngularVelocity(b,0)}d.thrusterContactReady=true;__SUMMIT_GAME__.loop.wake()});
   for(const key of keys)await page.keyboard.down(key);
   await page.waitForTimeout(160);
   const r=await page.evaluate(()=>{const d=__SUMMIT_GAME__.scene.getScene('drive'),a=VehicleAudio.session;return{forces:d.thrusterForces,telemetry:a.telemetry,voice:a.nodes.has(a.profile.thruster)}});
   check('Actual '+name+' airborne input synchronizes thrust',r.voice&&r.telemetry.airborne&&r.telemetry.thrustStrength>0&&r.forces.some(f=>f>0),r);
   for(const key of keys)await page.keyboard.up(key);
   await page.waitForTimeout(130);
   check('Actual '+name+' release clears thrust sound',await page.evaluate(()=>!VehicleAudio.session.nodes.has(VehicleAudio.session.profile.thruster)));
  }
  await page.evaluate(()=>{__SUMMIT_GAME__.loop.sleep();window.a=VehicleAudio.session;window.t={...a.telemetry,fuel:20,gas:false,reverse:false,brake:false,speed:0,wheelSpeed:0,load:0,airborne:true,thrustStrength:0}});
  for(const [name,strength] of [['front',.5],['rear',.5],['both',1]]) {
   const r=await page.evaluate(async strength=>{a.update({...t,thrustStrength:strength},.016);await new Promise(r=>setTimeout(r,160));const n=a.nodes.get(a.profile.thruster);return{count:a.nodes.size,gain:n?.gain.gain.value}},strength);
   check(name+' boost uses exactly one audible thruster',r.count===3&&r.gain>.1,r);
  }
  for(const [name,override] of [['thrust stops',{thrustStrength:0}],['landing',{airborne:false}],['fuel empty',{fuel:0}]]) {
   await page.evaluate(async override=>{a.update({...t,thrustStrength:1},.016);await new Promise(r=>setTimeout(r,100));a.update({...t,thrustStrength:1,...override},.016)},override);
   await page.waitForTimeout(110);
   check(name+' stops thruster',await page.evaluate(()=>!a.nodes.has(a.profile.thruster)));
  }
  await page.evaluate(()=>{a.update({...t,brake:false},.016);a.update({...t,brake:true,speed:10},.016)});
  check('Brake onset without throttle lift plays regen',await page.evaluate(()=>a.voices.get('engine')?.id===a.profile.release));
  await page.evaluate(()=>__SUMMIT_GAME__.loop.wake());
  await page.evaluate(()=>__SUMMIT_GAME__.scene.getScene('drive').endGame('TEST'));await page.waitForTimeout(160);
  check('Game Over clears session',await page.evaluate(()=>VehicleAudio.session===null));
  await page.evaluate(()=>__SUMMIT_GAME__.scene.getScene('drive').scene.start('welcome',{view:'garage'}));
  await page.waitForTimeout(200);
  check('Roadster Garage has no demo or motor playback',await page.evaluate(()=>VehicleAudio.session===null));
  for(const id of ['orange','pink','hotrod']){
   await page.evaluate(id=>__SUMMIT_GAME__.scene.getScene('welcome').scene.start('drive',{vehicleId:id}),id);await page.waitForTimeout(180);
   check(`${id} isolation`,await page.evaluate(()=>VehicleAudio.session===null));
   await page.evaluate(()=>__SUMMIT_GAME__.scene.getScene('drive').scene.start('welcome'));await page.waitForTimeout(80);
  }

  check('Roadster requests contain only its five electric assets',requests.filter(u=>/\.(ogg|wav)/.test(u)).every(u=>u.includes('/electric-roadster/')&&!u.includes('high_speed')&&!u.includes('driving_demo')),requests);
  const fallback=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  await fallback.addInitScript(()=>localStorage.setItem('summitSprint.selectedVehicle.v1','electric'));
  const fp=await fallback.newPage();const wav=[];
  await fp.route('**/*.ogg*',r=>r.abort());fp.on('request',r=>{if(r.url().includes('.wav'))wav.push(r.url())});
  await fp.goto('http://127.0.0.1:4178/index.html');await fp.waitForFunction(()=>window.__SUMMIT_GAME__?.scene.getScene('welcome').menuReady);
  const pp=await fp.evaluate(()=>{const b=__SUMMIT_GAME__.scene.getScene('welcome').menuButtons.play;return{x:b.x,y:b.y}});await fp.touchscreen.tap(pp.x,pp.y);
  await fp.waitForFunction(()=>VehicleAudio.session?.data?.size===5);
  check('All five WAV fallbacks decode successfully',wav.length===5);await fallback.close();
  check('No browser errors',!errors.length,errors);
 }catch(e){errors.push(e.stack);process.exitCode=1}
 finally{const report={checks,errors};fs.writeFileSync('tools/roadster-audio-results.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));await browser.close()}
})();






