/* Private personal records. Snapchat alone handles leaderboard participation. */
'use strict';
window.HalloweenPersonalRecords = {
  create({ writeDelayMs = 600 } = {}) {
    const keys = { best: 'personalBestScoreV1',
      last: 'lastSubmittedBestV1', pending: 'pendingLeaderboardBestV1' };
    return new class {
      constructor() {
        this.key=keys.best;this.keys=keys;this.value=0;
        this.lastSubmittedBest=0;this.pending=0;this.ready=false;
        this.listeners=new Set();this.changes=new Set();this.dirty=new Set();
        this.loaded={};this.savedFloor=0;this.ownSavedBest=0;
        this.ends=[];this.timer=null;this.inFlight=null;this.saveChain=Promise.resolve();
      }
      valid(value) { try { const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(n))):0; } catch (_) { return 0; } }
      subscribe(fn) { this.listeners.add(fn);fn(this.value);return()=>this.listeners.delete(fn); }
      onChange(fn) { this.changes.add(fn);fn();return()=>this.changes.delete(fn); }
      publish() { for(const fn of this.listeners)fn(this.value);for(const fn of this.changes)fn(); }
      field(name) { return name==='best'?this.value:name==='last'?this.lastSubmittedBest:this.pending; }
      mark(...names) { for(const name of names)this.dirty.add(name);if(!this.timer)this.timer=setTimeout(()=>{this.timer=null;void this.flush();},writeDelayMs); }
      beginRun() { return {startBest:this.value,newBest:false,ended:false}; }
      record(score,run) {
        const next=this.valid(score);if(next<=this.value)return;
        this.value=next;if(run&&!run.ended)run.newBest=true;
        this.mark('best');this.publish();
      }
      async read(name) {
        if(!this.storage)return true;
        try {
          const result=await this.bridge.api.storage.get(keys[name]);const raw=result?.found?result.value:undefined;
          if(name==='best'){
            const value=this.valid(raw);if(value>this.ownSavedBest)this.savedFloor=Math.max(this.savedFloor,value);
            if(value>this.value){this.value=value;this.publish();}
          }else if(name==='last')this.lastSubmittedBest=Math.max(this.lastSubmittedBest,this.valid(raw));
          else if(name==='pending')this.pending=Math.max(this.pending,this.valid(raw));
          this.loaded[name]=true;return true;
        }catch(_){return false;}
      }
      restore(bridge) {
        if(this.load)return this.load;
        this.bridge=bridge;this.storage=bridge.supports('storage');
        this.load=(async()=>{
          if(this.storage)await Promise.all(Object.keys(keys).map(name=>this.read(name)));
          else for(const name of Object.keys(keys))this.loaded[name]=true;
          const recovered=Math.max(this.pending,this.lastSubmittedBest);
          if(recovered>this.value){this.value=recovered;this.mark('best');}
          if(this.pending<=this.lastSubmittedBest)this.pending=0;
          this.ready=true;this.processEnds();this.publish();
          if(this.dirty.size)this.mark();
        })();
        // Retry only completed pending records; never submit unfinished live scores.
        void this.load.then(()=>{if(this.pending>this.lastSubmittedBest)return this.submitPending();});return this.load;
      }
      queue(score) {
        const next=this.valid(score);if(next<=this.lastSubmittedBest||next<=this.pending)return;
        this.pending=next;this.mark('pending');
      }
      finishRun(score,run) {
        if(!run||run.ended)return;
        this.record(score,run);run.ended=true;
        this.ends.push({score:this.valid(score),run});this.processEnds();
        void this.submitPending();
      }
      processEnds() {
        if(!this.ready||!this.loaded.best)return;
        for(const {score,run} of this.ends)
          if(run.newBest&&score>Math.max(run.startBest,this.savedFloor))this.queue(score);
        this.ends=[];
      }
      submitPending() {
        if(this.inFlight)return this.inFlight;
        if(!this.bridge)return Promise.resolve(false);
        if(this.ready&&this.pending<=this.lastSubmittedBest&&!this.ends.length)return Promise.resolve(false);
        const operation=(async()=>{
          if(this.load)await this.load;
          if(!this.bridge.supports('leaderboards'))return false;
          // Failed reads cannot be treated as an empty acknowledged-score ledger.
          if(this.storage){
            if(!this.loaded.best&&!await this.read('best'))return false;
            if(!await this.read('last'))return false;
          }
          this.processEnds();let success=false;
          while(this.pending>this.lastSubmittedBest){
            const score=this.pending;
            if(!Number.isSafeInteger(score)||score<0)return false;
            // There is deliberately no automatic retry loop after a rejection.
            const accepted=await this.bridge.submitScore(score);
            if(!accepted){this.mark('pending');return false;}
            this.lastSubmittedBest=Math.max(this.lastSubmittedBest,score);
            if(this.pending<=this.lastSubmittedBest)this.pending=0;
            this.mark('last','pending');success=true;
          }
          return success;
        })().catch(()=>{this.mark('pending');return false;});
        this.inFlight=operation;void operation.finally(()=>{if(this.inFlight===operation)this.inFlight=null;});return operation;
      }
      flush() {
        clearTimeout(this.timer);this.timer=null;
        if(!this.ready||!this.bridge)return Promise.resolve();
        if(!this.storage){this.dirty.clear();return Promise.resolve();}
        this.saveChain=this.saveChain.then(async()=>{
          for(const name of ['best','last','pending']){
            if(!this.dirty.has(name))continue;
            // Merge monotonic values before writing; a failed read skips the
            // write rather than replacing an unknown, potentially larger value.
            if(['best','last'].includes(name)&&!await this.read(name))continue;
            if(name==='pending'&&this.pending<=this.lastSubmittedBest)this.pending=0;
            const value=this.field(name);
            try{
              await this.bridge.api.storage.set(keys[name],value);
              if(name==='best')this.ownSavedBest=Math.max(this.ownSavedBest,value);
              if(this.field(name)===value)this.dirty.delete(name);
            }catch(_){}
          }
        }).catch(()=>{});return this.saveChain;
      }
    }();
  }
};
