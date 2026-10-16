import { connect } from './cdp.mjs';
import { writeFile } from 'node:fs/promises';
const c=await connect();
const page=process.argv[2]||'index.html';
const cases=process.argv[3]?JSON.parse(process.argv[3]):[
  {name:'flat',flat:true,frames:600},
  {name:'slow',x:14850,speed:5,slow:true,frames:700},
  {name:'fastLevel',x:14850,speed:30,level:true,frames:200},
  {name:'frontFlip',x:14850,speed:35,flip:1,frames:160},
  {name:'backFlip',x:14850,speed:37,flip:-1,frames:180},
  {name:'landing',flat:true,speed:26,drop:160,downSpeed:5,coast:true,frames:180},
  {name:'overspeed',x:14850,speed:40,level:true,frames:220},
  {name:'route',x:180,level:true,frames:2200},
  {name:'idle',flat:true,coast:true,frames:300}
];
const reports=[];
try {
  for(const options of cases){
    await c.call('Page.navigate',{url:'http://127.0.0.1:4178/'+page});
    for(let i=0;i<100;i++){
      if(await c.evaluate('!!window.__SUMMIT_GAME__?.scene.getScene("drive")?.vehicle'))break;
      await new Promise(r=>setTimeout(r,50));
    }
    reports.push(await c.evaluate(`(${function(options){
      const game=__SUMMIT_GAME__,s=game.scene.getScene('drive'),B=Phaser.Physics.Matter.Matter.Body;
      game.loop.stop();s.matter.world.autoUpdate=false;
      const spec=s.vehicle.spec,dt=1000/60;
      if(options.flat){
        for(const chunk of s.chunks.values()){for(const b of chunk.bodies)s.matter.world.remove(b);chunk.graphics.destroy();}
        s.chunks.clear();s.terrainBodies=[];s.terrainY=()=>600;
      }
      if(options.slow){spec.maxWheelSpeed=.35;spec.maxEngineTorque=.15;}
      const x=options.x||180,angle=Math.atan((s.terrainY(x+4)-s.terrainY(x-4))/8),co=Math.cos(angle),si=Math.sin(angle);
      s.createTerrainAround(x);
      const down=spec.axleY+spec.suspensionRestLength;
      const y=Math.min(...[-spec.axleX,spec.axleX].map(ax=>s.terrainY(x+co*ax-si*down)+5-spec.wheelRadius-si*ax-co*down));
      B.setAngle(s.vehicle.chassis,angle);B.setPosition(s.vehicle.chassis,{x,y});
      s.vehicle.wheels.forEach((b,i)=>{const ax=i?spec.axleX:-spec.axleX;B.setPosition(b,{x:x+co*ax-si*down,y:y+si*ax+co*down});});
      for(const b of s.vehicle.bodies){B.setVelocity(b,{x:(options.speed||0)*co,y:(options.speed||0)*si});B.setAngularVelocity(b,b===s.vehicle.chassis?0:(options.speed||0)/spec.wheelRadius);b.force.x=b.force.y=b.torque=0;}
      if(options.drop)for(const b of s.vehicle.bodies){B.translate(b,{x:0,y:-options.drop});B.setVelocity(b,{x:options.speed||0,y:options.downSpeed||0});}
      let input={left:false,right:false};s.getInput=()=>input;s.checkFailStates=()=>{};
      let frames=0,flight=null,flights=[],samples=[],clock=0,maxSpeed=0,maxLateral=0,minSpacing=Infinity,maxSpacing=-Infinity,maxPenetration=0,tractionInAir=0,seamUpward=0;
      const com=()=>{let m=0,vx=0,vy=0;for(const b of s.vehicle.bodies){m+=b.mass;vx+=b.mass*b.velocity.x;vy+=b.mass*b.velocity.y;}return {vx:vx/m,vy:vy/m};};
      const snap=()=>{const b=s.vehicle.chassis,cos=Math.cos(b.angle),sin=Math.sin(b.angle);return {x:b.position.x,y:b.position.y,vx:b.velocity.x,vy:b.velocity.y,angle:b.angle,w:b.angularVelocity,com:com(),chassisContact:s.chassisContactPairs.size>0,physical:s.vehicle.wheels.map((_,i)=>s.wheelContactPairs[i].size>0),travel:s.vehicle.suspension.map(m=>m.axialDisplacement+spec.suspensionRestLength)};};
      let prev=snap();
      const controls=[];
      for(let i=0;i<(options.frames||600);i++){
        const physical=prev.physical.some(Boolean);
        input={left:false,right:options.coast?false:physical||i<2};
        if(!physical&&flight&&flight.frames>1){
          if(options.flip && ((flight.takeoff.x>15000 && flight.takeoff.vy<-6) || flight.flipping)){
            flight.flipping=true;
            const rotation=prev.angle-flight.takeoff.angle;
            const target=flight.takeoff.angle+options.flip*2*Math.PI;
            // Only the existing gas/brake air controls; brake rotation in advance.
            const remaining=(target-prev.angle)*options.flip;
            let direction=remaining>0?options.flip:0;
            input={left:direction<0,right:direction>0};
          }else if(options.level){
            const target=Math.atan((s.terrainY(prev.x+100)-s.terrainY(prev.x))/100);
            const error=Math.atan2(Math.sin(target-prev.angle),Math.cos(target-prev.angle));
            const d=error-prev.w*15;
            input={left:d<-.025,right:d>.025};
          }else input={left:false,right:false};
        }
        s.update(clock+=dt,dt);s.matter.world.step(dt);
        const now=snap();maxSpeed=Math.max(maxSpeed,now.vx);
        const cos=Math.cos(now.angle),sin=Math.sin(now.angle),wheels=s.vehicle.wheels;
        const spacing=(wheels[1].position.x-wheels[0].position.x)*cos+(wheels[1].position.y-wheels[0].position.y)*sin;
        minSpacing=Math.min(minSpacing,spacing);maxSpacing=Math.max(maxSpacing,spacing);
        for(let j=0;j<2;j++){
          const w=wheels[j];const lateral=(w.position.x-now.x)*cos+(w.position.y-now.y)*sin-(j?spec.axleX:-spec.axleX);
          maxLateral=Math.max(maxLateral,Math.abs(lateral));
          maxPenetration=Math.max(maxPenetration,w.position.y+spec.wheelRadius-s.terrainY(w.position.x)-5);
          if(!now.physical[j]&&s.appliedTractionForce[j]!==0)tractionInAir++;
        }
        if(!now.physical.some(Boolean) && !now.chassisContact){
          if(!flight)flight={takeoff:now,before:prev,frames:0,range:0,maxRotation:0,maxClearance:0};
          flight.frames++;flight.range=now.x-flight.takeoff.x;
          flight.maxRotation=Math.max(flight.maxRotation,Math.abs(now.angle-flight.takeoff.angle));
          flight.maxClearance=Math.max(flight.maxClearance,s.terrainY(now.x)-spec.wheelRadius-down-now.y);
        }else if(flight){flight.landing=now;flights.push(flight);flight=null;}
        if(options.flat&&i>20)seamUpward=Math.max(seamUpward,prev.com.vy-now.com.vy);
        if(i%5===0)samples.push(now);
        prev=now;
      }
      if(flight)flights.push(flight);
      return {name:options.name,bonusPoints:s.bonusPoints,flipCount:s.flipCount,maxSpeed,maxLateral,spacingRange:maxSpacing-minSpacing,maxPenetration,tractionInAir,seamUpward,flights:flights.filter(f=>f.frames>5),samples};
    }.toString()})(${JSON.stringify(options)})`));
  }
  await writeFile('scenarios-'+page.replace('.html','')+'.json',JSON.stringify({reports,errors:c.errors},null,2));
  console.log(JSON.stringify({reports:reports.map(({samples,flights,...r})=>({...r,final:samples.at(-1),flights:flights.filter(f=>f.maxClearance>12).map(f=>({x:f.takeoff.x,vx:f.takeoff.vx,vy:f.takeoff.vy,frames:f.frames,range:f.range,rotation:f.maxRotation,clearance:f.maxClearance,landing:f.landing}))})),errors:c.errors},null,2));
}finally{c.close();}
