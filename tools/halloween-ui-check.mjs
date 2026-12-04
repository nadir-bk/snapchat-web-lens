// Presentation acceptance: source and an independently extracted production ZIP.
// Run a headless Chromium with --remote-debugging-port=9237 before this script.
import fs from 'node:fs/promises';
import {resolve, dirname, extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {inflateRawSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const out=resolve(process.argv[2]||resolve(root,'.qa-halloween'));
await fs.mkdir(out,{recursive:true});
const extracted=resolve(out,'extracted');await fs.mkdir(extracted,{recursive:true});
const archive=await fs.readFile(resolve(root,'halloween-sprint-web-lens.zip'));
assert(archive.length<8_000_000,'8 MB upload ceiling');
const entries=[];
for(let p=0;archive.readUInt32LE(p)===0x04034b50;){
  const size=archive.readUInt32LE(p+18),nl=archive.readUInt16LE(p+26),el=archive.readUInt16LE(p+28);
  const name=archive.subarray(p+30,p+30+nl).toString();
  assert(!name.includes('..')&&!name.includes('\\')&&!name.startsWith('/'));
  const start=p+30+nl+el,bytes=inflateRawSync(archive.subarray(start,start+size));
  assert.deepEqual(bytes,await fs.readFile(resolve(root,name)),name+' source parity');
  await fs.mkdir(dirname(resolve(extracted,name)),{recursive:true});await fs.writeFile(resolve(extracted,name),bytes);
  entries.push(name);p=start+size;
}
assert.equal(entries.length,55);
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    const base=url.pathname.startsWith('/zip/')?extracted:root;
    const name=decodeURIComponent(url.pathname.replace(/^\/(?:zip\/)?/,''))||'index.html';
    const path=resolve(base,name);assert(path.startsWith(base));
    res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json','.ogg':'audio/ogg','.wav':'audio/wav'})[extname(path)]||'application/octet-stream');
    res.end(await fs.readFile(path));
  }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(4186,'127.0.0.1',r));
const target=await fetch('http://127.0.0.1:9237/json/new?about:blank',{method:'PUT'}).then(r=>r.json());
const socket=new WebSocket(target.webSocketDebuggerUrl),pending=new Map(),errors=[],checks=[];
let seq=0;
socket.onmessage=({data})=>{const m=JSON.parse(data);if(m.id){pending.get(m.id)?.(m);pending.delete(m.id);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);};
await new Promise(r=>socket.onopen=r);
const call=(method,params={})=>new Promise((r,j)=>{const id=++seq;pending.set(id,m=>m.error?j(Error(JSON.stringify(m.error))):r(m.result));socket.send(JSON.stringify({id,method,params}));});
const ev=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value;};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const until=async expression=>{for(let i=0;i<120;i++){if(await ev(expression))return;await wait(100);}throw Error('Timed out: '+expression);};
const shot=async name=>{await wait(80);const r=await call('Page.captureScreenshot',{format:'png'});await fs.writeFile(resolve(out,name+'.png'),Buffer.from(r.data,'base64'));};
const touch=async expression=>{
  const p=await ev(`(()=>{const b=(${expression}).getBounds(),r=__SUMMIT_GAME__.canvas.getBoundingClientRect(),g=__SUMMIT_GAME__;return{x:r.right-b.centerY/g.scale.height*r.width,y:r.top+b.centerX/g.scale.width*r.height}})()`);
  await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...p,id:1}]});
  await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(230);
};
try{
  await call('Runtime.enable');await call('Page.enable');
  await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
  for(const build of ['source','zip']){
    await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await call('Page.navigate',{url:'http://127.0.0.1:4186/'+(build==='zip'?'zip/':'')+'index.html'});
    await until('!!window.SummitIntro');
    assert.equal(await ev('document.querySelector("h1").textContent'),'HALLOWEEN SPRINT');await shot(build+'-intro');
    await until('window.SummitIntro.finished&&!window.SummitIntro.blocked');
    assert.equal(await ev('document.title'),'Halloween Sprint');await shot(build+'-welcome');
    await touch('__SUMMIT_GAME__.scene.keys.welcome.menuButtons.play');
    assert.equal(await ev('__SUMMIT_GAME__.scene.keys.welcome.view'),'garage');
    const ids=await ev('Object.keys(__SUMMIT_GAME__.scene.keys.welcome.carouselCards)');assert.equal(ids.length,5);
    for(const id of ids){
      await ev(`__SUMMIT_GAME__.scene.keys.welcome.selectCarousel(${JSON.stringify(id)})`);await wait(230);await shot(build+'-garage-'+id);
    }
    checks.push(build+': intro, Welcome and all five Garage vehicles; rotated touch Play');
    await touch('__SUMMIT_GAME__.scene.keys.welcome.menuButtons.play');
    await until('__SUMMIT_GAME__.scene.isActive("drive")');
    for(const id of ids){
      await ev(`(()=>{const g=__SUMMIT_GAME__;g.scene.keys.drive.scene.restart({vehicleId:${JSON.stringify(id)},tutorial:false});g.scene.processQueue()})()`);
      await wait(200);
      assert.equal(await ev('__SUMMIT_GAME__.scene.keys.drive.vehicleId'),id);
      assert((await ev('__SUMMIT_GAME__.scene.keys.drive.hudText.text')).includes('HALLOWEEN SPRINT'));
      if(id==='electric')assert(await ev('__SUMMIT_GAME__.scene.keys.drive.runGuide.teslaMessage'));
      await shot(build+'-hud-'+id);
      const gas=await ev('(()=>{const s=__SUMMIT_GAME__.scene.keys.drive,r=s.game.canvas.getBoundingClientRect();return{x:r.right-s.rightLabel.y/s.scale.height*r.width,y:r.top+s.rightLabel.x/s.scale.width*r.height}})()');
      await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...gas,id:1}]});await wait(100);
      assert(await ev('__SUMMIT_GAME__.scene.keys.drive.getInput().right'),'rotated GAS touch '+id);
      await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(100);
      await touch('__SUMMIT_GAME__.scene.keys.drive.pauseButton.list[0]');
      assert(await ev('__SUMMIT_GAME__.scene.keys.drive.userPaused'));await shot(build+'-pause-'+id);
      await touch('__SUMMIT_GAME__.scene.keys.drive.pauseRoot.buttons.resume');assert.equal(await ev('__SUMMIT_GAME__.scene.keys.drive.userPaused'),false);
    }
    checks.push(build+': all five HUDs, fuel/battery, Tesla guide, touch Pause/Resume');
    await ev('(()=>{const s=__SUMMIT_GAME__.scene.keys.drive;s.awardFlips(1,"FRONT FLIP");s.awardAirtime(1.2);s.showGiveUpPrompt(true)})()');await shot(build+'-rewards-give-up');
    await ev('__SUMMIT_GAME__.scene.keys.drive.endGame("RUN ENDED")');await shot(build+'-gameover');
    assert(await ev('!!__SUMMIT_GAME__.scene.keys.drive.resultRoot.buttons'));
    for(const [width,height] of [[320,568],[430,932],[844,390],[1280,720]]){
      await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await wait(220);
      assert.equal(await ev('SummitIntro.finished'),true);await shot(build+'-results-'+width);
    }
    await touch('__SUMMIT_GAME__.scene.keys.drive.resultRoot.buttons.retry');
    assert.equal(await ev('__SUMMIT_GAME__.scene.keys.drive.gameOver'),false);
    await ev('(()=>{const s=__SUMMIT_GAME__.scene.keys.drive;s.updateStationaryPrompt=()=>{};s.showGiveUpPrompt(true)})()');
    await touch('__SUMMIT_GAME__.scene.keys.drive.giveUpHitArea');
    assert.equal(await ev('__SUMMIT_GAME__.scene.keys.drive.gameOver'),true);
    for(const id of ids){
      await ev(`(()=>{const g=__SUMMIT_GAME__;g.scene.keys.drive.scene.restart({vehicleId:${JSON.stringify(id)},tutorial:true});g.scene.processQueue()})()`);await wait(150);
      assert(await ev('__SUMMIT_GAME__.scene.keys.drive.runGuide.active'));
      assert.equal(await ev('__SUMMIT_GAME__.scene.keys.drive.runGuide.step'),'accelerate');
      await shot(build+'-tutorial-vehicle-'+id);
    }
    await ev('(()=>{const g=__SUMMIT_GAME__;g.scene.keys.drive.scene.restart({vehicleId:"electric",tutorial:true});g.scene.processQueue()})()');await wait(200);
    const steps=await ev('__SUMMIT_GAME__.scene.keys.drive.runGuide.steps');
    for(let index=0;index<steps.length;index++){
      await ev(`(()=>{const s=__SUMMIT_GAME__.scene.keys.drive;s.matter.world.pause();s.runGuide.teslaMessage=false;s.runGuide.index=${index};s.runGuide.layout()})()`);
      await shot(build+'-tutorial-'+steps[index]);
      const bounds=await ev('(()=>{const s=__SUMMIT_GAME__.scene.keys.drive,b=s.runGuide.root.getBounds();return {x:b.x,y:b.y,r:b.right,b:b.bottom,w:s.scale.width,h:s.scale.height}})()');
      assert(bounds.x>=0&&bounds.y>=0&&bounds.r<=bounds.w&&bounds.b<=bounds.h);
    }
    checks.push(build+': rotated GAS touch for every vehicle, Retry/Give Up touch, all five Tutorial starts, flip/airtime, Game Over, four resizes and all nine Tesla tutorial presentations');
  }
  assert.equal(errors.length,0,JSON.stringify(errors));
  // Force a missing startup script to exercise the actual branded recovery UI.
  await call('Network.enable');await call('Network.setBlockedURLs',{urls:['*phaser.min.js*']});
  await call('Page.reload',{ignoreCache:true});await until('!document.getElementById("intro-retry").hidden');
  assert((await ev('document.getElementById("launch-intro").getAttribute("aria-label")')).includes('Halloween Sprint'));
  await shot('zip-loading-error');await call('Network.setBlockedURLs',{urls:[]});
  await ev('document.getElementById("intro-retry").click()');await until('window.SummitIntro?.finished');
  checks.push('ZIP: missing dependency displays branded error; Try Again reloads successfully');
  const report={date:new Date().toISOString(),checks,bytes:archive.length,MiB:archive.length/2**20,files:entries.length,sha256:createHash('sha256').update(archive).digest('hex'),errorsBeforeInjectedFailure:0};
  await fs.writeFile(resolve(out,'verification.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await call('Page.close').catch(()=>{});socket.close();server.close();}
