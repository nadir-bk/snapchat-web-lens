import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const src=fs.readFileSync('index.html','utf8'),start=src.indexOf('    const HighScore ='),end=src.indexOf('    class VehicleFactory');
const scoreKey=src.slice(start,end).match(/key: '([^']+)'/)[1];
const tick=()=>new Promise(r=>setImmediate(r));
function setup(local='0',remote=0,{brokenLocal=false,brokenCloud=false}={}){
 const data=new Map([[scoreKey,local]]),writes=[];let active=0,maxActive=0;
 const api={isSupported:k=>k==='storage',storage:{get:async()=>({found:true,value:remote}),set:async(k,v)=>{active++;maxActive=Math.max(maxActive,active);await tick();writes.push({k,v});active--;if(brokenCloud)throw Error('offline');}}};
 const localStorage={getItem:k=>{if(brokenLocal)throw Error();return data.get(k)},setItem:(k,v)=>{if(brokenLocal)throw Error();data.set(k,v)}};
 const {score,bridge}=vm.runInNewContext('(()=>{'+src.slice(start,end)+'return {score:HighScore,bridge:new SnapBridge()};})()',{window:{snapchat:api},localStorage,setTimeout,clearTimeout,console});bridge.ready=true;
 score.loadLocal();return {score,bridge,writes,data,maxActive:()=>maxActive};
}
let count=0;
{
 const a=setup('125',800),seen=[];a.score.subscribe(v=>seen.push(v));
 let release;a.bridge.loadHighScore=()=>new Promise(r=>release=r);
 const restore=a.score.restore(a.bridge);a.score.record(200);await a.score.flush();assert.equal(a.writes.length,0,'must not overwrite unknown cloud record');
 release(800);await restore;assert.equal(a.score.value,800);assert.equal(a.data.get(a.score.key),'800');
 a.score.record(1300);assert.equal(seen.at(-1),1300,'immediate notification');await a.score.flush();a.score.record(700);await a.score.flush();assert.equal(a.score.value,1300);assert.equal(a.writes.at(-1).v,1300);count++;
}
{
 const a=setup('1700',500);await a.score.restore(a.bridge);await a.score.flush();assert.equal(a.writes.at(-1).v,1700,'local record must reconcile upwards');
 a.score.record(2000);const first=a.score.flush();await tick();a.score.record(2200);const second=a.score.flush();await Promise.all([first,second]);assert.equal(a.writes.at(-1).v,2200);assert.equal(a.maxActive(),1,'serialized saves');count++;
}
{
 const a=setup('90',0,{brokenCloud:true});await a.score.restore(a.bridge);a.score.record(1100);await a.score.flush();assert.equal(a.data.get(a.score.key),'1100','cloud failure keeps local fallback');assert.equal(a.score.value,1100);count++;
}
{
 const a=setup('0',1400,{brokenLocal:true});await a.score.restore(a.bridge);a.score.record(1500);await a.score.flush();assert.equal(a.writes.at(-1).v,1500);count++;
}
{
 const a=setup('not-a-number',0);a.bridge.ready=false;await a.score.restore(a.bridge);a.score.record(Infinity);a.score.record(-1);assert.equal(a.score.value,0);a.score.record(533.8);await a.score.flush();assert.equal(a.data.get(a.score.key),'533');assert.equal(a.writes.length,0);count++;
}
console.log(count+' high-score storage tests passed: late restore, maximum merge, immediate HUD notification, serialized writes, cloud/local failures, malformed data.');
