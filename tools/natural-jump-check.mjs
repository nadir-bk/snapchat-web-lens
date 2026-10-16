import { connect } from './cdp.mjs';
import { readFile, writeFile } from 'node:fs/promises';
const results=JSON.parse(await readFile('scenarios-index.json','utf8'));
const byName=Object.fromEntries(results.reports.map(r=>[r.name,r]));
const longest=r=>r.flights.reduce((a,b)=>a.frames>b.frames?a:b,{frames:0,maxRotation:0});
const checks={
  fasterForwardSpeed:byName.flat.maxSpeed>22,
  quickerAcceleration:byName.flat.samples[12].vx>14,
  slowHillStaysGrounded:byName.slow.flights.length===0,
  naturalForwardJump:longest(byName.fastLevel).range>1200&&longest(byName.fastLevel).takeoff.vx>18&&longest(byName.fastLevel).takeoff.vy<-7,
  twoSecondAirtime:longest(byName.fastLevel).frames>=110,
  frontFlipBeforeFirstContact:longest(byName.frontFlip).maxRotation>=2*Math.PI,
  backFlipBeforeFirstContact:longest(byName.backFlip).maxRotation>=2*Math.PI,
  existingFlipBonus:byName.frontFlip.bonusPoints>=500&&byName.backFlip.bonusPoints>=500,
  noLandingSecondJump:byName.landing.flights.length===1,
  landingSettles:Math.abs(byName.landing.samples.at(-1).vy)<.1,
  noIdleJump:byName.idle.flights.length===0,
  noAirTraction:results.reports.every(r=>r.tractionInAir===0),
  wheelAlignment:results.reports.every(r=>r.maxLateral<.65),
  wheelbaseStable:results.reports.every(r=>r.spacingRange<1),
  noTunneling:results.reports.every(r=>r.maxPenetration<4),
  normalRouteCompletes:byName.route.samples.at(-1).x>30000,
  noRuntimeErrors:results.errors.length===0
};
const c=await connect();
async function load(){
  await c.call('Page.navigate',{url:'http://127.0.0.1:4178/index.html'});
  for(let i=0;i<100;i++){if(await c.evaluate('!!window.__SUMMIT_GAME__?.scene.getScene("drive")?.vehicle'))break;await new Promise(r=>setTimeout(r,50));}
}
try{
  await load();
  const unit=await c.evaluate(`(() => {
    const g=__SUMMIT_GAME__,s=g.scene.getScene('drive'),spec=s.vehicle.spec,B=Phaser.Physics.Matter.Matter.Body;
    g.loop.stop();s.matter.world.autoUpdate=false;
    const grounded={fullyAirborne:false,bumperPivoting:false};
    const torque=[];
    for(const ratio of [0,.25,.5,.8,1,1.1]){
      for(let i=0;i<2;i++){s.vehicle.wheelState[i].normals.set('test',{x:0,y:-1});B.setAngularVelocity(s.vehicle.wheels[i],spec.maxWheelSpeed*ratio);}
      s.drive({left:false,right:true},[true,true],1/60,grounded);
      torque.push(s.appliedWheelTorque[0]+s.appliedWheelTorque[1]);
    }
    B.setVelocity(s.vehicle.chassis,{x:0,y:0});
    for(const wheel of s.vehicle.wheels)B.setAngularVelocity(wheel,0);
    s.drive({left:true,right:false},[true,true],1/60,grounded);
    const reverse=s.appliedWheelTorque.reduce((a,b)=>a+b,0);
    for(const state of s.vehicle.wheelState)state.normals.clear();
    s.wheelLastContact=[s.physicsClock,s.physicsClock];
    s.drive({left:false,right:true},[true,true],1/60,{fullyAirborne:true,bumperPivoting:false});
    const graceTraction=s.appliedTractionForce.slice(),graceTorque=s.appliedWheelTorque.slice();
    let sx=0,sy=0;
    for(const b of s.vehicle.bodies){b.force.x=b.force.y=b.torque=0;}
    s.applySuspension(1/60);
    for(const b of s.vehicle.bodies){sx+=b.force.x;sy+=b.force.y;}
    return {torque,reverse,graceTraction,graceTorque,suspensionNetForce:{x:sx,y:sy},spec:{rest:spec.suspensionRestLength,compression:spec.suspensionMaxCompression,extension:spec.suspensionMaxExtension,k:spec.suspensionStiffness,cd:spec.suspensionCompressionDamping,rd:spec.suspensionReboundDamping,airTorque:spec.airControlTorque,airCap:spec.maxAirAngularSpeed,wheelRestitution:spec.wheelRestitution}};
  })()`);
  checks.smoothTorqueFade=unit.torque[0]===unit.torque[1]&&unit.torque[1]>unit.torque[2]&&unit.torque[2]>unit.torque[3]&&unit.torque[4]===0&&unit.torque[5]===0;
  checks.reverseTorquePreserved=Math.abs(unit.reverse+.62*.68)<1e-9;
  checks.graceCannotDrive=unit.graceTraction.every(v=>v===0)&&unit.graceTorque.every(v=>v===0);
  checks.balancedSuspension=Math.hypot(unit.suspensionNetForce.x,unit.suspensionNetForce.y)<1e-10;
  checks.suspensionSettingsPreserved=unit.spec.rest===23&&unit.spec.compression===6&&unit.spec.extension===8&&unit.spec.k===.38&&unit.spec.cd===.60&&unit.spec.rd===.58;
  checks.airControlPreserved=unit.spec.airTorque===.12&&unit.spec.airCap===.075;
  checks.lowRestitution=unit.spec.wheelRestitution<=.01;
  const fps=[];
  for(const rate of [30,60,90,120]){
    await load();
    fps.push(await c.evaluate(`(() => {
      const g=__SUMMIT_GAME__,s=g.scene.getScene('drive');g.loop.stop();s.matter.world.autoUpdate=false;s.checkFailStates=()=>{};s.getInput=()=>({left:false,right:true});
      const M=Phaser.Physics.Matter.Matter,B=M.Body,sp=s.vehicle.spec;
      // A single flat test floor isolates step scheduling from render-dependent
      // chunk/fuel creation order and subsequent chaotic ramp/air-control motion.
      for(const chunk of s.chunks.values())for(const b of chunk.bodies)s.matter.world.remove(b);
      s.chunks.clear();s.terrainBodies=[];s.terrainY=()=>600;
      s.createTerrainAround=()=>{};s.spawnFuelAhead=()=>{};s.pruneTerrain=()=>{};
      s.matter.add.rectangle(9000,650,20000,90,{isStatic:true,label:'terrain',friction:.45,frictionStatic:.55,restitution:0,slop:.05});
      // Recreate untouched primitives so boot's warm-start/contact impulses and
      // polygon rotation round-off are not inherited by one render schedule.
      for(const b of s.vehicle.bodies)s.matter.world.remove(b);
      for(const link of s.vehicle.wheelGuides)s.matter.world.removeConstraint(link);
      const common={collisionFilter:{group:-7},sleepThreshold:Infinity};
      const chassis=s.matter.add.rectangle(180,569,sp.chassisWidth,sp.chassisHeight,{...common,label:'chassis',density:sp.chassisDensity,friction:sp.chassisFriction,restitution:sp.chassisRestitution,frictionAir:.010,chamfer:{radius:11}});
      const wheels=[-sp.axleX,sp.axleX].map(ax=>s.matter.add.circle(180+ax,582,sp.wheelRadius,{...common,label:'wheel',density:sp.wheelDensity,friction:sp.wheelFriction,frictionStatic:sp.wheelFrictionStatic,restitution:sp.wheelRestitution,frictionAir:.008,slop:.02}));
      const guides=wheels.flatMap((wheel,i)=>[-1,1].map(d=>s.matter.add.constraint(chassis,wheel,Math.hypot(sp.wheelGuideSpan,sp.suspensionRestLength),sp.wheelGuideStiffness,{pointA:{x:(i?sp.axleX:-sp.axleX)+d*sp.wheelGuideSpan,y:sp.axleY},pointB:{x:0,y:0},damping:sp.wheelGuideDamping,angularStiffness:0})));
      Object.assign(s.vehicle,{chassis,wheels,bodies:[chassis,...wheels],wheelGuides:guides,driveWheel:wheels[0]});
      s.vehicle.suspension.forEach((m,i)=>{m.wheel=wheels[i];});
      // Normalize boot-step timing before comparing different render schedules.
      M.Engine.clear(s.matter.world.engine);s.matter.world.engine.timing.timestamp=0;
      M.Composite.setModified(s.matter.world.engine.world,true,false,true);
      const y=s.terrainY(180)+5-sp.wheelRadius-sp.axleY-sp.suspensionRestLength;
      s.vehicle.bodies.forEach((b,i)=>{
        B.setAngle(b,0);B.setPosition(b,{x:180+(i===0?0:i===1?-sp.axleX:sp.axleX),y:y+(i?sp.axleY+sp.suspensionRestLength:0)});
        B.setVelocity(b,{x:0,y:0});B.setAngularVelocity(b,0);
        b.force.x=b.force.y=b.torque=0;b.constraintImpulse.x=b.constraintImpulse.y=b.constraintImpulse.angle=0;
        b.positionImpulse.x=b.positionImpulse.y=0;
      });
      s.vehicle.wheelGuides.forEach((c,i)=>{c.pointA={x:(i<2?-sp.axleX:sp.axleX)+(i%2?1:-1)*sp.wheelGuideSpan,y:sp.axleY};c.angleA=0;c.angleB=0;});
      s.wheelContactPairs.forEach(p=>p.clear());s.vehicle.wheelState.forEach(w=>{w.normals.clear();w.physicalContact=false;w.normal=null;});
      s.wheelLastPhysicalStep=[-Infinity,-Infinity];s.wheelGripRecovery=[0,0];s.wheelLastContact=[-Infinity,-Infinity];s.physicsClock=0;
      s.vehicle.suspension.forEach(m=>{m.impactRecovery=0;m.compression=0;});
      let time=0,acc=0,steps=0,calls=0;
      const original=s.applySuspension;s.applySuspension=function(dt){calls++;return original.call(this,dt);};
      for(let i=0;i<${rate}*4;i++){
        s.update(time+=1000/${rate},1000/${rate});acc+=60/${rate};
        while(acc>=1-1e-9){s.matter.world.step(1000/60);acc-=1;steps++;}
      }
      const b=s.vehicle.chassis;return {fps:${rate},steps,calls,x:b.position.x,y:b.position.y,vx:b.velocity.x,vy:b.velocity.y,angle:b.angle};
    })()`));
  }
  checks.oneForceApplicationPerPhysicsStep=fps.every(x=>x.calls===240&&x.steps===240);
  checks.renderRateIndependent=fps.every(x=>Math.abs(x.x-fps[0].x)<.01&&Math.abs(x.y-fps[0].y)<.01&&Math.abs(x.vx-fps[0].vx)<.01);
  const source=await readFile('index.html','utf8');
  const suspension=source.slice(source.indexOf('applySuspension(deltaSeconds)'),source.indexOf('pruneStaleContacts() {'));
  checks.noWheelTeleports=!/setPosition|setVelocity/.test(suspension);
  checks.noScriptedLaunch=!/crestLift|jumpImpulse|launchImpulse|setVelocity\(chassis/.test(source);
  checks.noTestErrors=c.errors.length===0;
  const report={passed:Object.values(checks).filter(Boolean).length,total:Object.keys(checks).length,checks,unit,fps,errors:c.errors};
  await writeFile('natural-jump-results.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
  if(report.passed!==report.total)process.exitCode=1;
}finally{c.close();}
