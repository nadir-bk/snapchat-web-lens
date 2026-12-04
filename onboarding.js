/* Responsive garage presentation. Run lessons are in live-guide.js. */
'use strict';
window.SummitOnboarding = function ({ Phaser, VEHICLES, GarageSelection, VehicleAudio,
  SharpRendering, safeInsets, loadVehicleArtwork, vehicleAxleX, addChassisEmblem, LaunchIntro }) {
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function uiText(scene,x,y,value,style){const item=scene.add.text(x,y,value,style);item.setResolution(scene.game.sharpRendering.resolution);item.frame.source.resolution=scene.game.sharpRendering.resolution;return item;}
  // Scan local artwork once, not each frame. Transparent padding is not part of
  // the visible vehicle. Cache by source image so reloads cannot use stale bounds.
  const visibleBounds=new WeakMap();
  function imageBounds(image){
    const source=image.texture.getSourceImage();let bounds=visibleBounds.get(source);
    if(!bounds){
      const canvas=document.createElement('canvas');canvas.width=source.width;canvas.height=source.height;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,0);
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      let left=canvas.width,top=canvas.height,right=-1,bottom=-1;
      for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++)if(pixels[(y*canvas.width+x)*4+3]>4){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
      bounds=right<0?{left:0,top:0,right:source.width,bottom:source.height}:{left,top,right:right+1,bottom:bottom+1};visibleBounds.set(source,bounds);
    }
    return {left:image.x+(bounds.left/source.width-.5)*image.displayWidth,
      right:image.x+(bounds.right/source.width-.5)*image.displayWidth,
      top:image.y+(bounds.top/source.height-.5)*image.displayHeight,
      bottom:image.y+(bounds.bottom/source.height-.5)*image.displayHeight};
  }
  function preview(scene,parent,id,x,y,scale){
    const spec=VEHICLES[id],car=scene.add.container(x,y).setScale(scale);parent.add(car);
    for(const axle of [vehicleAxleX(spec,0),vehicleAxleX(spec,1)])car.add(scene.add.image(axle,spec.axleY+spec.suspensionRestLength,spec.wheelTexture).setDisplaySize(spec.wheelRadius*spec.wheelVisualScale,spec.wheelRadius*spec.wheelVisualScale));
    car.add(scene.add.image(0,spec.bodyOffsetY,spec.bodyTexture).setDisplaySize(spec.visualWidth,spec.visualHeight));if(spec.emblem)addChassisEmblem(scene,car);
    const parts=car.list.filter(part=>part.type==='Image').map(imageBounds);
    const bounds={left:Math.min(...parts.map(b=>b.left)),right:Math.max(...parts.map(b=>b.right)),top:Math.min(...parts.map(b=>b.top)),bottom:Math.max(...parts.map(b=>b.bottom))};
    // Center the visible assembly on Y only; preserve its authored X and scale.
    car.y=y-(bounds.top+bounds.bottom)*scale/2;
    car.visibleHeight=(bounds.bottom-bounds.top)*scale;car.visibleVehicleBounds=bounds;return car;
  }
  const garageMethods={
    cleanupCarousel(){if(this.carouselTween)this.carouselTween.stop();this.carouselTween=null;this.carouselTrack?.clearMask();this.carouselMask?.destroy();this.carouselMask=null;this.carouselMaskShape?.destroy();this.carouselMaskShape=null;this.swipeStart=null;},
    openGarage(tutorial=false){if(LaunchIntro.blocked)return;VehicleAudio.stopPreview();this.tutorialMode=!!tutorial;this.view='garage';this.renderMenu();},
    beginGarageSwipe(pointer){if(this.view==='garage'&&this.carouselArea?.contains(pointer.x,pointer.y))this.swipeStart={id:pointer.id,x:pointer.x,y:pointer.y};},
    endGarageSwipe(pointer){const start=this.swipeStart;if(!start||start.id!==pointer.id)return false;this.swipeStart=null;const dx=pointer.x-start.x,dy=pointer.y-start.y;if(Math.abs(dx)<40||Math.abs(dx)<Math.abs(dy)*1.2)return false;this.moveCarousel(dx<0?1:-1);return true;},
    moveCarousel(direction){const ids=Object.keys(VEHICLES),index=ids.indexOf(GarageSelection.id);this.selectCarousel(ids[clamp(index+direction,0,ids.length-1)]);},
    selectCarousel(id){
      if(!Object.hasOwn(VEHICLES,id)||!this.carouselTrack)return;
      const changed=GarageSelection.id!==id;
      if(changed){GarageSelection.select(id);}
      const ids=Object.keys(VEHICLES),index=ids.indexOf(id),target=this.carouselCenter-index*this.carouselStride;
      if(this.carouselTween)this.carouselTween.stop();
      this.carouselTween=this.tweens.add({targets:this.carouselTrack,x:target,duration:180,ease:'Cubic.easeOut',onComplete:()=>{if(this.carouselTrack?.scene){const d=this.game.sharpRendering.resolution;this.carouselTrack.x=Math.round(target*d)/d;}}});
      for(const [carId,card]of Object.entries(this.carouselCards)){
        const selected=carId===id;card.root.setAlpha(selected?1:.55);card.hit.setFillStyle(selected?0x3d2a43:0x20182f).setStrokeStyle(selected?2:1,selected?0xb7cf8b:0x79566d);
        const energy=VEHICLES[carId].resourceTheme==='energy';card.state.setText((selected?'✓ SELECTED':'SELECT')+'  ·  '+(energy?'⚡ ENERGY':'⛽ FUEL'));
      }
      for(const [key,disabled]of [['previous',index===0],['next',index===ids.length-1]]){const b=this.menuButtons[key];b.setAlpha(disabled?.35:1);b.input.enabled=!disabled;}
    },
    renderGarageCarousel(w,h,inset,contentWidth,contentHeight,centerX){
      this.menuButton('home',inset.left+66,inset.top+30,104,44,'‹ HOME',()=>{VehicleAudio.stopPreview();this.view='welcome';this.tutorialMode=false;this.renderMenu();});
      this.menuText(centerX,inset.top+28,this.tutorialMode?'TUTORIAL GARAGE':'GARAGE',contentHeight<360?19:28);
      const top=inset.top+68,cardH=Math.min(300,Math.max(92,h-inset.bottom-84-top));
      const area=this.carouselArea=new Phaser.Geom.Rectangle(inset.left+12,top,contentWidth-24,cardH);
      const viewport=this.carouselViewport=new Phaser.Geom.Rectangle(area.x+58,top,area.width-116,cardH);
      const cardW=Math.min(360,Math.max(174,viewport.width*.68)),stride=this.carouselStride=cardW+18;
      this.carouselCenter=centerX;
      const ids=Object.keys(VEHICLES),index=ids.indexOf(GarageSelection.id);
      const track=this.carouselTrack=this.add.container(centerX-index*stride,top+cardH/2);this.menuRoot.add(track);this.carouselCards={};
      const maskShape=this.carouselMaskShape=this.make.graphics({x:0,y:0,add:false}).fillStyle(0xffffff).fillRect(viewport.x,viewport.y,viewport.width,viewport.height);
      this.carouselMask=maskShape.createGeometryMask();track.setMask(this.carouselMask);
      ids.forEach((id,n)=>{
        const spec=VEHICLES[id],card=this.add.container(n*stride,0);track.add(card);
        const hit=this.add.rectangle(0,0,cardW,cardH-4,0x20182f).setStrokeStyle(1,0x79566d).setInteractive({useHandCursor:true});card.add(hit);
        window.HalloweenUI.corners(this,card,0,0,cardW,cardH-4);
        const base=hit.input.hitAreaCallback;hit.input.hitAreaCallback=(a,x,y,go)=>{const p=go.getWorldTransformMatrix().transformPoint(x-go.displayOriginX,y-go.displayOriginY);return base(a,x,y,go)&&viewport.contains(p.x,p.y);};
        let pressed=null;
        hit.on('pointerdown',(p,_x,_y,e)=>{e.stopPropagation();pressed=p.id;this.beginGarageSwipe(p);});
        hit.on('pointerout',()=>pressed=null);
        hit.on('pointerup',(p,_x,_y,e)=>{e.stopPropagation();if(this.endGarageSwipe(p))return;if(pressed!==p.id)return;pressed=null;this.selectCarousel(id);});
        const car=preview(this,card,id,0,0,Math.min((cardW-28)/190,cardH*.48/85,1.9));
        const gap=clamp(cardH*.06,7,16);
        const name=uiText(this,0,0,spec.displayName,{fontFamily:'Arial',fontSize:(cardH<140?14:18)+'px',fontStyle:'bold',color:'#fff4cf',resolution:this.game.sharpRendering.resolution}).setOrigin(.5);
        name.y=-car.visibleHeight/2-gap-name.height/2;card.add(name);
        const state=uiText(this,0,0,'SELECT  ·  FUEL',{fontFamily:'Arial',fontSize:'11px',fontStyle:'bold',color:'#b7cf8b',resolution:this.game.sharpRendering.resolution}).setOrigin(.5);
        state.y=car.visibleHeight/2+gap+state.height/2;card.add(state);
        this.carouselCards[id]={root:card,hit,state,name,preview:car};this.menuButtons[id]=hit;
      });
      this.menuButton('previous',area.x+23,top+cardH/2,44,54,'‹',()=>this.moveCarousel(-1));
      this.menuButton('next',area.right-23,top+cardH/2,44,54,'›',()=>this.moveCarousel(1));
      this.menuButton('play',centerX,h-inset.bottom-36,Math.min(contentWidth-44,320),48,this.menuReady?'PLAY':'LOADING…',()=>this.startRun(),true);
      this.selectCarousel(GarageSelection.id);this.carouselTween?.stop();track.x=centerX-index*stride;
    }
  };
  function bindGarage(scene){
    const down=p=>scene.beginGarageSwipe(p),up=p=>scene.endGarageSwipe(p);
    const key=e=>{
      if(!scene.menuReady||scene.startingRun||LaunchIntro.blocked)return;
      if(scene.view==='garage'&&['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();scene.moveCarousel(e.code==='ArrowRight'?1:-1);}
      if(e.code==='Enter'&&!e.repeat){e.preventDefault();if(scene.view==='garage')scene.startRun();else scene.openGarage(false);}
      if(e.code==='Escape'&&scene.view==='garage'){VehicleAudio.stopPreview();scene.view='welcome';scene.tutorialMode=false;scene.renderMenu();}
    };
    scene.input.on('pointerdown',down);scene.input.on('pointerup',up);scene.input.on('pointerupoutside',up);scene.input.keyboard?.on('keydown',key);
    return()=>{scene.cleanupCarousel();scene.input.off('pointerdown',down);scene.input.off('pointerup',up);scene.input.off('pointerupoutside',up);scene.input.keyboard?.off('keydown',key);};
  }

  function bindPauseKeys(scene){
    const handler=e=>{if(e.repeat||scene.gameOver||LaunchIntro.blocked)return;
      if(['KeyP','Escape'].includes(e.code)){e.preventDefault();scene.setUserPaused(!scene.userPaused);}
      else if(e.code==='KeyT'&&scene.userPaused){e.preventDefault();scene.replayTutorial();}
    };
    scene.input.keyboard?.on('keydown',handler);return()=>scene.input.keyboard?.off('keydown',handler);
  }
  return {garageMethods,bindGarage,bindPauseKeys};
};
