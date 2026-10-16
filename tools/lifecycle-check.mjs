import { connect } from './cdp.mjs';
import { writeFile } from 'node:fs/promises';
const c=await connect();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
try{
  await c.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await c.call('Page.navigate',{url:'http://127.0.0.1:4178/index.html'});
  await wait(1800);
  const boot=await c.evaluate(`(() => {const s=__SUMMIT_GAME__.scene.getScene('drive');return {canvas:document.querySelectorAll('canvas').length,fuel:s.fuel,gameOver:s.gameOver,physicsListener:s.matter.world.listenerCount('beforeupdate')};})()`);
  await c.evaluate(`__SUMMIT_GAME__.scene.getScene('drive').keys.D.isDown=true`);
  await wait(5000);
  const drive=await c.evaluate(`(() => {const s=__SUMMIT_GAME__.scene.getScene('drive');s.keys.D.isDown=false;return {x:s.vehicle.chassis.position.x,distance:s.distance,gameOver:s.gameOver};})()`);
  const fuel=await c.evaluate(`(() => {const s=__SUMMIT_GAME__.scene.getScene('drive');const f=s.fuels.values().next().value;if(!f)return false;s.fuel=20;s.collectFuel(f.body);return s.fuel===100&&!s.fuels.has(f.body.id);})()`);
  await c.evaluate(`(() => {const s=__SUMMIT_GAME__.scene.getScene('drive');s.fuel=0;})()`);
  await wait(100);
  const over=await c.evaluate(`__SUMMIT_GAME__.scene.getScene('drive').gameOver`);
  const listeners=[];
  for(let i=0;i<3;i++){
    await c.evaluate(`__SUMMIT_GAME__.scene.getScene('drive').scene.restart()`);
    await wait(500);
    listeners.push(await c.evaluate(`(() => {const s=__SUMMIT_GAME__.scene.getScene('drive');return {gameOver:s.gameOver,canvas:document.querySelectorAll('canvas').length,physics:s.matter.world.listenerCount('beforeupdate'),start:s.matter.world.listenerCount('collisionstart'),active:s.matter.world.listenerCount('collisionactive'),end:s.matter.world.listenerCount('collisionend')};})()`));
  }
  const giveUp=await c.evaluate(`(() => {const s=__SUMMIT_GAME__.scene.getScene('drive'),B=Phaser.Physics.Matter.Matter.Body;B.setVelocity(s.vehicle.chassis,{x:0,y:0});s.hasDriven=true;s.updateStationaryPrompt(5000,true);return s.giveUpPrompt.visible;})()`);
  const shot=await c.call('Page.captureScreenshot',{format:'png'});
  await writeFile('natural-jump-phone-smoke.png',Buffer.from(shot.result.data,'base64'));
  const checks={boot:boot.canvas===1&&!boot.gameOver,liveDrive:drive.distance>300&&!drive.gameOver,fuelPickup:fuel,fuelFailure:over,restartClean:listeners.every(x=>!x.gameOver&&x.canvas===1),listenersClean:listeners.every(x=>x.physics===boot.physicsListener&&x.start===1&&x.active===1&&x.end===1),giveUpPreserved:giveUp,noErrors:c.errors.length===0};
  const report={passed:Object.values(checks).filter(Boolean).length,total:Object.keys(checks).length,checks,boot,drive,listeners,errors:c.errors};
  await writeFile('lifecycle-results.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));if(report.passed!==report.total)process.exitCode=1;
}finally{c.close();}
