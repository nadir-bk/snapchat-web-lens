/* Observational lessons inside the real run. No body poses or forces are written. */
'use strict';
window.SummitRunGuide = function ({safeInsets}) {
  const TESLA_COPY='Hold GAS/BRAKE in the air to use thrusters.';
  function text(s,x,y,value,style){const t=s.add.text(x,y,value,style);t.setResolution(s.game.sharpRendering.resolution);t.frame.source.resolution=s.game.sharpRendering.resolution;return t;}
  return class RunGuide {
    constructor(scene,tutorial,progress=null){
      this.scene=scene;this.active=!!tutorial;this.finished=false;this.fuelRefilled=false;
      this.steps=['accelerate','brake','fuel','rotateGas','rotateBrake',...(scene.vehicle.spec.canFly?['frontBoost','rearBoost','bothBoost']:[]),'pause'];
      this.index=0;this.held=0;this.done=false;this.pauseSeen=false;this.lastAngle=scene.vehicle.chassis.angle;
      this.teslaMessage=scene.vehicleId==='electric';this.movementPointers=new Set();this.blockedPointers=new Set();
      this.completed=new Set();
      // Resume only a validated, contiguous prefix of this vehicle's lessons.
      if(this.active&&progress?.version===1&&progress.vehicleId===scene.vehicleId&&Array.isArray(progress.completed)){
        let index=0;while(index<this.steps.length&&progress.completed.includes(this.steps[index]))index++;
        if(index<this.steps.length&&progress.step===this.steps[index]){
          this.index=index;this.completed=new Set(this.steps.slice(0,index));
          const threshold=['rotateGas','rotateBrake'].includes(this.step)?100:220;
          this.held=Number.isFinite(progress.held)?Math.max(0,Math.min(progress.held,threshold-1)):0;
          this.teslaMessage=this.teslaMessage&&progress.teslaMessage!==false;
          this.fuelRefilled=progress.fuelRefilled===true;
        }
      }
      // Game-object events precede scene events, including propagation-stopping UI.
      this.objectDown=p=>{this.blockedPointers.add(p.id);this.movementPointers.delete(p.id);};
      this.pointerDown=p=>{if(!scene.userPaused&&!scene.gameOver&&!this.blockedPointers.has(p.id))this.movementPointers.add(p.id);};
      this.pointerUp=p=>{this.movementPointers.delete(p.id);this.blockedPointers.delete(p.id);};
      scene.input.on('gameobjectdown',this.objectDown);scene.input.on('pointerdown',this.pointerDown);
      scene.input.on('pointerup',this.pointerUp);scene.input.on('pointerupoutside',this.pointerUp);
      this.key=e=>{if(scene.userPaused||scene.gameOver||e.repeat)return;if(['Enter','KeyN'].includes(e.code)&&this.done){e.preventDefault();this.next();}else if(e.code==='KeyK'&&this.active){e.preventDefault();this.finish();}};
      scene.input.keyboard?.on('keydown',this.key);
      this.layout();
    }
    get step(){return this.steps[this.index];}
    validInput(input){
      const s=this.scene,k=s.keys;
      if(s.controlsBlockedUntilRelease||s.userPaused||s.gameOver)return{left:false,right:false};
      let left=!!(k?.A.isDown||k?.LEFT.isDown),right=!!(k?.D.isDown||k?.RIGHT.isDown||k?.SPACE.isDown);
      for(const p of s.input.manager.pointers)if(p.isDown&&this.movementPointers.has(p.id)&&!this.blockedPointers.has(p.id)){if(p.x<s.scale.width/2)left=true;else right=true;}
      return{left:left&&input.left,right:right&&input.right};
    }
    notifyFuel(){if(this.active&&this.step==='fuel')this.completeStep();}
    notifyPause(paused){if(this.active&&this.step==='pause'){if(paused)this.pauseSeen=true;else if(this.pauseSeen)this.completeStep();}}
    snapshot(){return{version:1,vehicleId:this.scene.vehicleId,completed:[...this.completed],step:this.step,held:this.held,teslaMessage:this.teslaMessage,fuelRefilled:this.fuelRefilled};}
    completeStep(){if(!this.active||this.scene.tutorialRestartPending||this.completed.has(this.step))return;this.completed.add(this.step);window.VehicleAudio?.playTutorialStepSound?.();this.next();}
    next(){if(!this.active||!this.completed.has(this.step))return;this.index++;this.held=0;this.done=false;this.pauseSeen=false;this.previousVx=undefined;if(this.index>=this.steps.length)this.finish();else{this.smoothInstruction=true;this.layout();}}
    finish(){
      if(!this.active||this.finished||this.scene.tutorialRestartPending)return;
      const s=this.scene;this.active=false;this.finished=true;
      // Independent from startX, which must continue anchoring terrain/pickups.
      const body=s.vehicle.chassis,spec=s.vehicle.spec;
      s.distanceOriginX=body.position.x-(spec.chassisCenterOfMassX||0)*Math.cos(body.angle)+(spec.chassisCenterOfMassY||0)*Math.sin(body.angle);
      s.maxX=s.distanceOriginX;s.distance=0;
      if(!this.fuelRefilled){this.fuelRefilled=true;s.fuel=spec.fuelCapacity;s.resetFuelEmptyTimeout();s.resetFuelEmptyStop();}
      s.distanceText.setText('0 m');s.updateScoreHud();s.drawHud();this.layout();
      if(this.completed.size===this.steps.length)this.showRunStartPopup();
    }
    showRunStartPopup(){
      if(this.runStartShown||this.scene.gameOver)return;
      this.runStartShown=true;
      const s=this.scene,popup=this.runStartPopup=s.add.container(0,0).setScrollFactor(0).setDepth(240).setAlpha(0);
      s.uiLayer.add(popup);
      popup.panel=s.add.rectangle(0,0,340,92,0x20182f,.94).setStrokeStyle(1,0xb7cf8b,.75);
      popup.title=text(s,0,-12,'Good Luck!',{fontFamily:'Arial',fontSize:'32px',fontStyle:'bold',color:'#fff4cf',align:'center'}).setOrigin(.5);
      popup.subtitle=text(s,0,22,'Your run begins now.',{fontFamily:'Arial',fontSize:'13px',color:'#b7cf8b',align:'center'}).setOrigin(.5);
      popup.add([popup.panel,popup.title,popup.subtitle]);this.layoutRunStartPopup();
      // Presentation only: no input shield, scene pause, camera movement or flash.
      s.tweens.add({targets:popup,alpha:1,duration:240,ease:'Sine.easeOut',onComplete:()=>{
        if(this.runStartPopup!==popup)return;
        s.tweens.add({targets:popup,alpha:0,delay:950,duration:600,ease:'Sine.easeIn',onComplete:()=>this.hideRunStartPopup()});
      }});
    }
    layoutRunStartPopup(){
      const popup=this.runStartPopup;if(!popup)return;
      const s=this.scene,i=safeInsets(),w=s.scale.width-i.left-i.right,h=s.scale.height-i.top-i.bottom;
      const width=Math.min(340,Math.max(160,w-32)),height=Math.min(92,Math.max(74,h*.23));
      popup.setPosition(i.left+w/2,i.top+Math.max(82+height/2,Math.min(h*.38,h-height/2-16)));
      popup.panel.setDisplaySize(width,height);
      popup.title.setFontSize(Math.min(32,Math.max(23,h*.08),width*.10));
      popup.subtitle.setFontSize(h<360?12:13);
    }
    hideRunStartPopup(){const popup=this.runStartPopup;if(!popup)return;this.scene.tweens.killTweensOf(popup);popup.destroy();this.runStartPopup=null;}
    tick(input,delta){
      const s=this.scene,valid=this.validInput(input),gas=valid.right&&!valid.left,brake=valid.left&&!valid.right;
      if(this.teslaMessage&&(valid.left||valid.right)){this.teslaMessage=false;this.layout();}
      const angle=s.vehicle.chassis.angle,difference=Math.atan2(Math.sin(angle-this.lastAngle),Math.cos(angle-this.lastAngle));this.lastAngle=angle;
      if(!this.active||this.done)return;
      const air=!s.hasRealTerrainContact();let successful=false;
      if(this.step==='accelerate')successful=gas&&s.vehicle.chassis.velocity.x>.1;
      if(this.step==='brake')successful=brake&&(s.vehicle.chassis.velocity.x<-.1||s.vehicle.chassis.velocity.x<this.previousVx-.015);
      if(this.step==='rotateGas')successful=gas&&air&&difference<-.001;
      if(this.step==='rotateBrake')successful=brake&&air&&difference>.001;
      if(this.step==='frontBoost')successful=gas&&air&&s.thrusterForces[0]>0;
      if(this.step==='rearBoost')successful=brake&&air&&s.thrusterForces[1]>0;
      if(this.step==='bothBoost')successful=valid.left&&valid.right&&air&&s.thrusterForces.every(force=>force>0);
      this.previousVx=s.vehicle.chassis.velocity.x;
      if(successful)this.held+=Math.min(delta,50);
      if(this.held>=(['rotateGas','rotateBrake'].includes(this.step)?100:220))this.completeStep();
    }
    layout(){
      if(this.scene.gameOver)this.hideRunStartPopup();else this.layoutRunStartPopup();
      if(this.instructionText)this.scene.tweens.killTweensOf(this.instructionText);
      this.root?.destroy();this.root=null;
      const s=this.scene;if((!this.active&&!this.teslaMessage)||s.gameOver)return;
      const w=s.scale.width,h=s.scale.height,i=safeInsets();
      const width=Math.min(500,w-i.left-i.right-32),x=i.left+(w-i.left-i.right-width)/2;
      const energy=s.vehicle.spec.resourceTheme==='energy';
      const copy={accelerate:'Hold GAS to accelerate.',brake:'Hold BRAKE to slow down, then reverse.',fuel:'Drive into a '+(energy?'battery':'red gas can')+' to refill.',rotateGas:'In the air, hold GAS to rotate forward.',rotateBrake:'In the air, hold BRAKE to rotate backward.',frontBoost:'In the air, hold GAS to use the front thruster.',rearBoost:'In the air, hold BRAKE to use the rear thruster.',bothBoost:'In the air, hold GAS and BRAKE together for full thrust.',pause:'Tap PAUSE, then Resume to finish the tutorial.'};
      const message=this.active?copy[this.step]:'';
      const content=this.teslaMessage?TESLA_COPY:message;
      const root=this.root=s.add.container(0,0).setScrollFactor(0).setDepth(220);s.uiLayer.add(root);
      const body=text(s,x+14,0,content,{fontFamily:'Arial',fontSize:(h<370?12:14)+'px',color:'#fff4cf',wordWrap:{width:width-28},lineSpacing:3,align:this.teslaMessage?'center':'left'});
      const height=body.height+(this.active?(this.teslaMessage?70:58):24),y=i.top+82;
      // Fit only the Tesla notice to its measured text, with 14px horizontal
      // and 12px vertical padding. Tutorial controls remain below the notice.
      const boxWidth=this.teslaMessage?Math.min(width,body.width+28):width;
      const boxHeight=this.teslaMessage?body.height+24:height;
      root.add(s.add.rectangle(x+width/2,y+boxHeight/2,boxWidth,boxHeight,0x20182f,.93).setStrokeStyle(1,0x79566d));
      if(this.teslaMessage)body.setOrigin(.5,0).setX(x+width/2);
      window.HalloweenUI.corners(s,root,x+width/2,y+boxHeight/2,boxWidth,boxHeight,.65);
      body.y=y+12;root.add(body);
      this.instructionText=body;
      if(this.smoothInstruction){this.smoothInstruction=false;body.setAlpha(.7);s.tweens.add({targets:body,alpha:1,duration:140,ease:'Sine.easeOut'});}
      if(this.active){
        root.add(text(s,x+14,y+height-22,this.teslaMessage?'GAS / BRAKE TO BEGIN':`${this.index+1} / ${this.steps.length} · GUIDED RUN`,{fontFamily:'Arial',fontSize:'10px',color:'#b7cf8b'}).setOrigin(0,.5));
        this.button(root,'skip',x+width-142,y+height-22,68,'SKIP',()=>this.finish());
        if(this.done)this.button(root,'next',x+width-58,y+height-22,84,this.index===this.steps.length-1?'FINISH':'NEXT',()=>this.next());
        const g=s.add.graphics();root.add(g);g.lineStyle(3,0xb7cf8b,.9);
        if(!this.done){
          if(this.step==='pause'){const b=s.pauseButton.getBounds();g.strokeRoundedRect(b.x-5,b.y-5,b.width+10,b.height+10,8);}
          else{const left=['brake','rotateBrake','rearBoost','bothBoost'].includes(this.step),right=['accelerate','fuel','rotateGas','frontBoost','bothBoost'].includes(this.step);
            // Use the actual controls rather than duplicating responsive geometry.
            const radius=Math.max(38,Math.min(58,(h-i.top-i.bottom)*.135));
            if(left)g.strokeCircle(s.leftLabel.x,s.leftLabel.y,radius+4);
            if(right)g.strokeCircle(s.rightLabel.x,s.rightLabel.y,radius+4);
          }
        }
      }
    }
    button(root,id,x,y,width,label,action){
      const s=this.scene,hit=s.add.rectangle(x,y,width,40,0x352541).setStrokeStyle(1,0x79566d).setInteractive({useHandCursor:true});window.HalloweenUI.button(hit);root.add(hit);
      root.add(text(s,x,y,label,{fontFamily:'Arial',fontSize:'12px',fontStyle:'bold',color:'#b7cf8b'}).setOrigin(.5));
      let pressed=null;hit.on('pointerdown',(p,_x,_y,e)=>{e.stopPropagation();s.controlsBlockedUntilRelease=true;this.objectDown(p);pressed=p.id;});hit.on('pointerout',()=>pressed=null);
      hit.on('pointerup',(p,_x,_y,e)=>{e.stopPropagation();this.pointerUp(p);if(pressed===p.id){pressed=null;action();}});this[id+'Button']=hit;
    }
    destroy(){const s=this.scene;this.hideRunStartPopup();window.VehicleAudio?.stopTutorialStepSound?.();s.input.off('gameobjectdown',this.objectDown);s.input.off('pointerdown',this.pointerDown);s.input.off('pointerup',this.pointerUp);s.input.off('pointerupoutside',this.pointerUp);s.input.keyboard?.off('keydown',this.key);if(this.instructionText)s.tweens.killTweensOf(this.instructionText);this.root?.destroy();this.movementPointers.clear();this.blockedPointers.clear();}
  };
};
