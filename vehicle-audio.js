/* Local, manifest-driven vehicle audio. Reads telemetry; never writes vehicle state. */
(() => {
  'use strict';
  const AUDIO_VERSION = 'reference-v2-throttle-response-1';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  // Both cars share this profile object, its decoded-buffer cache and asset URLs.
  const sharedGtrProfile = {
      version: 'gtr-two-speed-v2',
      manifest: './assets/audio/gtr-racer/gtr-v1/manifest.json?v=gtr-two-speed-v2',
      motorType: 'two-speed',
      volume: .8,
      // Relative idle/drive/transition balance; calibrated buffers feed the bus.
      mix: { idle: .165, low: .17, drive: .196, acceleration: .104, release: .088 },
      roles: {
        loops: ['gtr idle loop', 'gtr low loop', 'gtr low mid loop'],
        acceleration: 'gtr acceleration', release: 'gtr deceleration'
      }
  };
  const profiles = {
    orange: sharedGtrProfile,
    pink: sharedGtrProfile,
    hotrod: {
      version: 'hotrod-v1',
      volume: 1.1,
      mix: { idle: .165 },
      roleTrim: { acceleration: 1.4 },
      manifest: './assets/audio/golden-hot-rod/hotrod-v1/manifest.json?v=hotrod-v1',
      motorType: 'hotrod',
      roles: {
        loops: ['idle loop', 'low mid loop'],
        acceleration: 'acceleration', release: 'brake', preview: 'driving demo'
      }
    },
    electric: {
      version: 'electric-v1',
      volume: 1,
      mix: { idle: .12, drive: .08, speedLift: .02, throttleLift: .008 },
      roleTrim: { acceleration: 1, release: .65 },
      manifest: './assets/audio/electric-roadster/electric-v1/manifest.json?v=electric-v1',
      motorType: 'electric',
      roles: {
        loops: ['idle ready loop', 'low mid motor loop'],
        acceleration: 'electric acceleration', release: 'regenerative braking',
        thruster: 'blue thruster loop'
      }
    },
    trail: {
      volume: 1.25,
      roleTrim: { acceleration: 2 },
      manifest: `./assets/audio/trail-scout/reference-v2/manifest.json?v=${AUDIO_VERSION}`,
      throttleAttack: { guard: .08, fade: .025, duration: .32 },
      roles: {
        loops: ['idle loop', 'torque drive loop', 'loaded climb loop'],
        acceleration: 'throttle acceleration', release: 'throttle release', preview: 'driving demo'
      }
    }
  };
  const smooth = (param, value, time, seconds = .08) => {
    // Replace future automation, preserving the instantaneous interpolated value.
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(time);
    else { const current = param.value; param.cancelScheduledValues(time); param.setValueAtTime(current, time); }
    param.setTargetAtTime(value, time, seconds);
  };

  // Calibrate decoded originals once per cached profile. This changes gain,
  // never the samples, loops, playback rate, envelopes or trigger timings.
  function calibratedAsset(asset, buffer, role) {
    let energy=0, peak=0, samples=0;
    for(let channel=0;channel<buffer.numberOfChannels;channel++){
      const data=buffer.getChannelData(channel);samples+=data.length;
      for(let i=0;i<data.length;i++){const v=data[i];energy+=v*v;peak=Math.max(peak,Math.abs(v));}
    }
    const rms=Math.sqrt(energy/Math.max(1,samples));
    const target=role==='thruster'?.11:role==='loop'?.20:.28;
    const trim=rms>1e-5?Math.min(target/rms,8,.90/Math.max(peak,1e-5)):0;
    return {...asset,buffer,gain:(asset.gain??1)*trim,rawRms:rms,rawPeak:peak,mixRole:role};
  }

  // Original "Summit Spark": three rounded ascending plinks, with tiny pitch
  // scoops and soft tails. Synthesized locally: no downloaded/copied sound asset.
  function createTutorialStepCue(owner) {
    const ctx=owner.context,now=ctx.currentTime,cue={gain:ctx.createGain(),voices:new Set()};
    cue.gain.gain.value=1;cue.gain.connect(owner.cueBus);
    for(const [frequency,delay,duration,level] of [[1046.5,0,.12,.105],[1396.91,.06,.13,.085],[1864.66,.12,.18,.075]]){
      const source=ctx.createOscillator(),gain=ctx.createGain(),at=now+delay;
      source.type='sine';source.frequency.setValueAtTime(frequency*1.025,at);
      source.frequency.exponentialRampToValueAtTime(frequency,at+.025);
      gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(level,at+.006);
      gain.gain.exponentialRampToValueAtTime(.0001,at+duration-.008);
      gain.gain.linearRampToValueAtTime(0,at+duration);
      source.connect(gain);gain.connect(cue.gain);
      const voice={source,gain};cue.voices.add(voice);
      source.onended=()=>{source.disconnect();gain.disconnect();cue.voices.delete(voice);
        if(!cue.voices.size){cue.gain.disconnect();if(owner.tutorialCue===cue)owner.tutorialCue=null;}};
      source.start(at);source.stop(at+duration+.005);
    }
    return cue;
  }

  class VehicleAudioSession {
    constructor(owner, profile, vehicleId, mode = 'gameplay') {
      this.owner = owner;
      this.profile = profile;
      this.vehicleId = vehicleId;
      this.mode = mode;
      this.active = true;
      this.paused = false;
      this.nodes = new Map();
      this.voices = new Map();
      this.retiringVoices = new Set();
      this.cooldowns = new Map();
      this.lastThrottle = false;
      this.clock = 0;
      this.telemetry = null;
      this.ready = owner.load(profile, mode).then(data => {
        if (!this.active) return;
        this.data = data;
        const ctx = owner.context;
        this.gate = ctx.createGain(); this.gate.gain.value = 0;
        this.power = ctx.createGain(); this.power.gain.value = 0;
        this.effects = ctx.createGain(); this.effects.gain.value = 1;
        this.power.connect(this.gate); this.effects.connect(this.gate);
        this.gate.connect(owner.vehicleBus);
        // Exactly one long-lived source per loop, including at idle/zero fuel.
        // Start them on one clock; use the entire decoded buffer per the manifest.
        const when = Math.max(ctx.currentTime, owner.nextStart || 0);
        for (const id of mode === 'gameplay' ? profile.loops : []) {
          const asset = data.get(id);
          if (!asset?.loop) throw new Error(`Expected supplied loop: ${id}`);
          const source = ctx.createBufferSource(), gain = ctx.createGain();
          source.buffer = asset.buffer; source.loop = asset.loop; gain.gain.value = 0;
          source.connect(gain); gain.connect(this.power);
          source.onended = () => { source.disconnect(); gain.disconnect(); this.nodes.delete(id); };
          this.nodes.set(id, { source, gain });
          source.start(when);
        }
        this.syncPause();
        if (mode === 'preview') {
          this.power.gain.value = 1;
          this.shot(profile.preview, .2, 1, 'engine', 0);
        }
        if (this.telemetry) this.update(this.telemetry, 0);
      }).catch(error => {
        console.error('Vehicle audio unavailable:', error);
        this.stop();
      });
    }

    get blocked() { return this.paused || document.hidden || this.owner.gamePaused; }

    syncPause() {
      clearTimeout(this.suspendTimer);
      if(this.blocked)this.owner.stopTutorialStepSound();
      const ctx = this.owner.context;
      if (!this.active || !ctx || !this.gate) return;
      // Per-vehicle output trim balances the supplied sounds without changing
      // their crossfades, pitch, throttle response or the shared mute/master.
      smooth(this.gate.gain, this.blocked ? 0 : (this.profile.volume ?? 1), ctx.currentTime, .012);
      if (this.blocked) {
        // Freeze buffer positions after the fade, so resume continues each loop.
        this.suspendTimer = setTimeout(() => {
          if (this.active && this.blocked) ctx.suspend().catch(() => {});
        }, 75);
      } else this.owner.resume();
    }

    setPaused(paused) {
      this.paused = paused;
      this.syncPause();
    }

    fadeVoice(voice, seconds = .025) {
      if (!voice || this.retiringVoices.has(voice)) return;
      const now = this.owner.context.currentTime, param = voice.gain.gain;
      if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now);
      else { const value = param.value; param.cancelScheduledValues(now); param.setValueAtTime(value, now); }
      param.linearRampToValueAtTime(0, now + seconds);
      voice.source.stop(now + seconds);
      this.retiringVoices.add(voice);
      if (this.voices.get(voice.group) === voice) this.voices.delete(voice.group);
    }

    shot(id, volume, rate = 1, group = 'effect', cooldown = .8, options = {}) {
      if (!this.active || this.blocked || !this.data ||
          this.owner.context.currentTime + .004 < (this.cooldowns.get(id) || 0)) return;
      const asset = this.data.get(id);
      if (!asset || asset.loop) return; // Never turn the supplied transients into loops.
      if (id === this.profile.preview && this.mode !== 'preview') return;
      if (this.mode === 'gameplay' && group === 'engine' && !(this.telemetry?.fuel > 0)) return;
      const ctx = this.owner.context, now = ctx.currentTime;
      const previous = this.voices.get(group);
      if (previous) {
        if (!options.retrigger && id !== this.profile.release) return;
        this.fadeVoice(previous, options.fade ?? .025);
      }
      if (this.voices.size >= 3) return;
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      source.buffer = asset.buffer; source.loop = false;
      source.playbackRate.value = clamp(rate, .85, 1.25);
      const offset = clamp(options.offset ?? 0, 0, Math.max(0, source.buffer.duration - .08));
      // Reserve enough source material for the fastest allowed pitch, including
      // subsequent RPM changes. Short attacks reuse the original unedited sample.
      const duration = options.duration === undefined
        ? (source.buffer.duration - offset) / source.playbackRate.value
        : Math.min(options.duration, (source.buffer.duration - offset) / 1.25);
      // The asset calibration and mix limiter provide headroom, not an
      // arbitrary low cap that would prevent future balanced one-shot levels.
      const level = clamp(volume, 0, 1) * asset.gain;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(level, now + .008);
      if (options.duration !== undefined) {
        gain.gain.exponentialRampToValueAtTime(Math.max(.0001, level * .28), now + duration - .045);
      } else gain.gain.setValueAtTime(level, now + Math.max(.009, duration - .045));
      gain.gain.linearRampToValueAtTime(0, now + duration);
      source.connect(gain); gain.connect(group === 'engine' ? this.power : this.effects);
      const voice = { source, gain, id, group };
      this.voices.set(group, voice);
      this.cooldowns.set(id, now + cooldown);
      source.onended = () => {
        source.disconnect(); gain.disconnect();
        if (this.voices.get(group) === voice) this.voices.delete(group);
        this.retiringVoices.delete(voice);
        if (this.mode === 'preview' && this.active) this.stop();
      };
      source.start(now, offset);
      if (options.duration !== undefined) source.stop(now + duration);
    }

    update(t, seconds) {
      if (this.mode !== 'gameplay') return;
      this.telemetry = t;
      if (!this.active || this.blocked) return;
      this.clock += seconds;
      if (this.profile.motorType === 'electric') return this.updateElectric(t);
      if (['hotrod', 'two-loop', 'two-speed'].includes(this.profile.motorType)) return this.updateTwoLoopEngine(t, seconds);
      const throttle = t.fuel > 0 && (t.gas || t.reverse);
      // Matter velocities are read in their native per-step units and normalized
      // by the existing vehicle limits. Wheel spin, road speed and actual torque
      // load all contribute; airborne wheels do not imply road contact.
      const road = clamp(t.speed / t.maxRoadSpeed);
      const wheel = clamp(t.wheelSpeed / t.maxWheelSpeed);
      const load = clamp(t.load);
      const rpm = clamp(road * .72 + wheel * .32 + (throttle ? .12 + load * .12 : 0));
      const blend = rpm < .46 ? rpm / .46 : (rpm - .46) / .54;
      const weights = rpm < .46
        ? [Math.cos(blend * Math.PI / 2), Math.sin(blend * Math.PI / 2), 0]
        : [0, Math.cos(blend * Math.PI / 2), Math.sin(blend * Math.PI / 2)];
      if (this.gate) {
        const now = this.owner.context.currentTime;
        smooth(this.power.gain, t.fuel > 0 ? 1 : 0, now, .06);
        // The continuous engine owns the mix; an attack never ducks its loops.
        const volume = .13 + (throttle ? .045 + load * .025 : .005);
        this.profile.loops.forEach((id, i) => {
          const node = this.nodes.get(id);
          if (!node) return;
          smooth(node.gain.gain, weights[i] * volume * this.data.get(id).gain, now, .065);
          smooth(node.source.playbackRate, clamp(.88 + rpm * .32 + load * .04, .85, 1.3), now, .1);
        });
        const attack = this.profile.throttleAttack;
        const attackRate = clamp(.90 + rpm * .30 + load * .05, .90, 1.25);
        const current = this.voices.get('engine');
        if (attack && current?.id === this.profile.acceleration) {
          smooth(current.source.playbackRate, attackRate, now, .035);
        }
        if (t.fuel <= 0) this.fadeVoice(current, attack?.fade);
        if (throttle && !this.lastThrottle) {
          this.shot(this.profile.acceleration, attack ? .065 + load * .02 : .12,
            attack ? attackRate : 1, 'engine', attack?.guard ?? 1.2,
            attack ? { retrigger: true, fade: attack.fade, duration: attack.duration,
              offset: .06 + rpm * .9 } : {});
        }
        if (this.profile.release && !throttle && this.lastThrottle && t.fuel > 0) {
          // Always cancel the attack on lift, even if a duplicate release is gated.
          this.fadeVoice(this.voices.get('engine'), attack?.fade);
          this.shot(this.profile.release, attack ? .075 : .14,
            attack ? attackRate : 1, 'engine', attack?.guard ?? .8,
            attack ? { retrigger: true, fade: attack.fade } : {});
        }
        this.lastThrottle = throttle;
      }
    }

    updateTwoLoopEngine(t, seconds) {
      if (!this.gate) return;
      const now = this.owner.context.currentTime;
      const throttle = t.fuel > 0 && (t.gas || t.reverse);
      const road = clamp(t.speed / t.maxRoadSpeed);
      const wheel = clamp(t.wheelSpeed / t.maxWheelSpeed);
      const load = clamp(t.load);
      const rpm = clamp(road * .7 + wheel * .3 + (throttle ? load * .12 : 0));
      const blend = clamp(rpm * 2 + (throttle ? .18 : 0));
      const twoSpeed = this.profile.motorType === 'two-speed';
      const idleBlend = clamp(rpm / .16 + (throttle ? .18 : 0));
      const driveBlend = clamp((rpm - .18) / .45);
      const weights = twoSpeed
        ? [Math.cos(idleBlend * Math.PI / 2),
          Math.sin(idleBlend * Math.PI / 2) * Math.cos(driveBlend * Math.PI / 2),
          Math.sin(idleBlend * Math.PI / 2) * Math.sin(driveBlend * Math.PI / 2)]
        : [Math.cos(blend * Math.PI / 2), Math.sin(blend * Math.PI / 2)];
      smooth(this.power.gain, t.fuel > 0 ? 1 : 0, now, .04);
      this.profile.loops.forEach((id, i) => {
        const node = this.nodes.get(id);
        const volume = i === 0 ? (this.profile.mix?.idle ?? .14)
          : (twoSpeed && i === 1 ? this.profile.mix.low : (this.profile.mix?.drive ?? .16))
            + (throttle ? .02 + load * .02 : 0);
        smooth(node.gain.gain, weights[i] * volume * this.data.get(id).gain, now, .05);
        smooth(node.source.playbackRate, i === 0 ? .98 + rpm * .04
          : twoSpeed ? .94 + rpm * .14 + load * .02 : .9 + rpm * .24 + load * .02, now, .1);
      });
      // Digital gas/reverse is full throttle. Only a new press triggers an attack;
      // sustained input stays on the loops, and rapid tapping is cooldown-limited.
      if (throttle && !this.lastThrottle) {
        this.shot(this.profile.acceleration, this.profile.mix?.acceleration ?? .085, .96 + rpm * .12, 'engine', .9,
          { retrigger: true, fade: .03 });
      }
      const brake = !!t.brake && road > .06;
      const lift = !throttle && this.lastThrottle;
      const meaningfulLift = lift && t.grounded && road > .12 && this.throttleHeld >= .2;
      if (lift || t.fuel <= 0) this.fadeVoice(this.voices.get('engine'), .03);
      if (t.fuel > 0 && (brake && !this.lastBrake || meaningfulLift)) {
        this.shot(this.profile.release, this.profile.mix?.release ?? .075, .96 + rpm * .1, 'engine', .65,
          { retrigger: true, fade: .03 });
      }
      this.throttleHeld = throttle ? (this.throttleHeld || 0) + seconds : 0;
      this.lastThrottle = throttle;
      this.lastBrake = brake;
    }

    updateElectric(t) {
      if (!this.gate) return;
      const now = this.owner.context.currentTime;
      const throttle = t.fuel > 0 && (t.gas || t.reverse);
      const brake = !!t.brake;
      const speed = clamp(t.speed / t.maxRoadSpeed);
      const load = clamp(t.load);
      const rpm = clamp(speed * .78 + clamp(t.wheelSpeed / t.maxWheelSpeed) * .22);
      const blend = clamp(speed * 2.5 + (throttle ? .25 : 0));
      const weights = [Math.cos(blend * Math.PI / 2), Math.sin(blend * Math.PI / 2)];
      smooth(this.power.gain, t.fuel > 0 ? 1 : 0, now, .025);
      this.profile.loops.forEach((id, i) => {
        const node = this.nodes.get(id);
        const volume = i === 0 ? (this.profile.mix?.idle ?? .05)
          : (this.profile.mix?.drive ?? .12) + speed * (this.profile.mix?.speedLift ?? .035)
            + (throttle ? (this.profile.mix?.throttleLift ?? .02) : 0);
        smooth(node.gain.gain, weights[i] * volume * this.data.get(id).gain, now, .055);
        smooth(node.source.playbackRate, i === 0 ? 1 : .92 + rpm * .26 + load * .025, now, .1);
      });
      const rate = clamp(.9 + rpm * .30 + load * .05, .9, 1.25);
      const current = this.voices.get('engine');
      if (current?.id === this.profile.acceleration) smooth(current.source.playbackRate, rate, now, .035);
      if (t.fuel <= 0) this.fadeVoice(current);
      if (throttle && !this.lastThrottle) {
        this.shot(this.profile.acceleration, .075 + load * .015, rate, 'engine', .08,
          { retrigger: true, fade: .025, duration: .35, offset: .06 + rpm * .8 });
      }
      if ((!throttle && this.lastThrottle || brake && !this.lastBrake) && t.fuel > 0) {
        this.fadeVoice(this.voices.get('engine'));
        this.shot(this.profile.release, .085, .95 + rpm * .2, 'engine', .08,
          { retrigger: true, fade: .025 });
      }
      this.lastThrottle = throttle;
      this.lastBrake = brake;
      this.updateThruster(t.fuel > 0 && t.airborne ? clamp(t.thrustStrength || 0) : 0);
    }

    updateThruster(strength) {
      const id = this.profile.thruster, ctx = this.owner.context;
      let node = this.nodes.get(id);
      if (strength > 0) {
        clearTimeout(this.thrusterStopTimer);
        this.thrusterStopTimer = null;
        if (!node) {
          const asset = this.data.get(id);
          const source = ctx.createBufferSource(), gain = ctx.createGain();
          source.buffer = asset.buffer; source.loop = true; gain.gain.value = 0;
          source.connect(gain); gain.connect(this.power);
          node = { source, gain }; this.nodes.set(id, node);
          source.onended = () => {
            source.disconnect(); gain.disconnect();
            if (this.nodes.get(id) === node) this.nodes.delete(id);
          };
          source.start();
        }
        smooth(node.gain.gain, .16 * Math.sqrt(strength) * this.data.get(id).gain, ctx.currentTime, .025);
        smooth(node.source.playbackRate, .95 + strength * .12, ctx.currentTime, .05);
      } else if (node && !this.thrusterStopTimer) {
        smooth(node.gain.gain, 0, ctx.currentTime, .012);
        // Reuse the same voice if thrust returns during its short fade.
        this.thrusterStopTimer = setTimeout(() => {
          this.thrusterStopTimer = null;
          node.source.stop(); node.source.disconnect(); node.gain.disconnect();
          if (this.nodes.get(id) === node) this.nodes.delete(id);
        }, 80);
      }
    }

    stop() {
      if (!this.active) return;
      this.owner.stopTutorialStepSound();
      this.active = false;
      clearTimeout(this.thrusterStopTimer);
      clearTimeout(this.suspendTimer);
      const ctx = this.owner.context;
      if (this.gate) {
        const tail = ctx.state === 'running' ? .09 : 0;
        smooth(this.gate.gain, 0, ctx.currentTime, .012);
        for (const { source } of [...this.nodes.values(), ...this.voices.values(), ...this.retiringVoices]) source.stop(ctx.currentTime + tail);
        this.owner.nextStart = ctx.currentTime + tail;
        // Disconnect even if the browser suspends before the scheduled stops.
        setTimeout(() => {
          for (const { source, gain } of [...this.nodes.values(), ...this.voices.values(), ...this.retiringVoices]) {
            source.disconnect(); gain.disconnect();
          }
          this.nodes.clear(); this.voices.clear(); this.retiringVoices.clear();
          this.power.disconnect(); this.effects.disconnect(); this.gate.disconnect();
        }, 120);
      }
      if (this.owner.session === this) this.owner.session = null;
    }
  }

  const VehicleAudio = {
    version: AUDIO_VERSION, profiles, context: null, cache: new Map(), session: null, gamePaused: false,
    configureMix() {
      const ctx=this.context;
      this.master=ctx.createGain();this.master.gain.value=1;
      this.vehicleBus=ctx.createGain();this.vehicleBus.gain.value=1.8;
      this.cueBus=ctx.createGain();this.cueBus.gain.value=2.5;
      this.vehicleBus.connect(this.master);this.cueBus.connect(this.master);
      const compressor=this.compressor=ctx.createDynamicsCompressor();
      compressor.threshold.value=-14;compressor.knee.value=10;compressor.ratio.value=1.5;
      compressor.attack.value=.015;compressor.release.value=.15;
      const makeup=this.makeup=ctx.createGain();makeup.gain.value=1.1;
      const limiter=this.limiter=ctx.createDynamicsCompressor();
      limiter.threshold.value=-2;limiter.knee.value=0;limiter.ratio.value=20;
      limiter.attack.value=.001;limiter.release.value=.06;
      // Native compressors are not brick walls. A normally inactive soft safety
      // ceiling catches exceptional overlapping peaks below -1 dBFS, including
      // oversampling/reconstruction margin. Below .74 it is exactly linear.
      const ceiling=this.output=ctx.createWaveShaper(),curve=new Float32Array(65537);
      for(let i=0;i<curve.length;i++){
        const x=i*2/(curve.length-1)-1,a=Math.abs(x);
        curve[i]=a<=.74?x:Math.sign(x)*(.74+.12*Math.tanh((a-.74)/.12));
      }
      ceiling.curve=curve;ceiling.oversample='4x';
      this.master.connect(compressor);compressor.connect(makeup);
      makeup.connect(limiter);limiter.connect(ceiling);ceiling.connect(ctx.destination);
    },
    playTutorialStepSound() {
      const ctx=this.context;
      const eligible=()=>this.session?.active&&this.session.mode==='gameplay'&&!this.session.blocked;
      if(!ctx||!this.master||ctx.state==='closed'||!eligible())return false;
      this.stopTutorialStepSound();
      const request=this.tutorialCueRequest;
      const play=()=>{if(this.tutorialCueRequest===request&&this.context===ctx&&ctx.state==='running'&&eligible())this.tutorialCue=createTutorialStepCue(this);};
      // Pause/Resume can finish the last lesson before resume's promise settles.
      // Play then, but cancel pending sound if the scene pauses/stops meanwhile.
      if(ctx.state==='running')play();else ctx.resume().then(play).catch(()=>{});
      return true;
    },
    stopTutorialStepSound() {
      this.tutorialCueRequest=(this.tutorialCueRequest||0)+1;
      const cue=this.tutorialCue,ctx=this.context;this.tutorialCue=null;
      if(!cue||!ctx)return;
      const now=ctx.currentTime,tail=ctx.state==='running'?.008:0;
      const param=cue.gain.gain;
      if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(now);
      else{const value=param.value;param.cancelScheduledValues(now);param.setValueAtTime(value,now);}
      param.linearRampToValueAtTime(0,now+tail);
      for(const voice of cue.voices){
        voice.source.stop(now+tail);
        if(!tail){voice.source.disconnect();voice.gain.disconnect();}
      }
      if(!tail){cue.voices.clear();cue.gain.disconnect();}
    },
    unlock(vehicleId) {
      if (!profiles[vehicleId]) return;
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!this.context) {
        this.context = new AudioContext();
        this.configureMix();
      }
      // Called synchronously in Play/touch/key handlers, before any fetch awaits.
      this.resume();
      const source = this.context.createBufferSource();
      source.buffer = this.context.createBuffer(1, 1, this.context.sampleRate);
      source.connect(this.master); source.onended = () => source.disconnect(); source.start();
    },
    resume() {
      if (this.context && this.context.state !== 'running') this.context.resume().catch(() => {});
    },
    load(profile, mode = 'gameplay') {
      const cacheKey = `${profile.manifest}:${mode}`;
      if (!this.cache.has(cacheKey)) {
        const loading = (async () => {
          const response = await fetch(profile.manifest);
          if (!response.ok) throw new Error(`Missing manifest: ${profile.manifest}`);
          const manifest = await response.json(), base = new URL(profile.manifest, location.href);
          // Rebuild runtime mappings from the authoritative manifest's purposes.
          const find = (purpose, loop) => {
            const asset = manifest.assets.find(a => a.purpose === purpose && a.loop === loop);
            if (!asset) throw new Error(`Missing supplied audio role: ${purpose}`);
            return asset.id;
          };
          profile.loops = profile.roles.loops.map(purpose => find(purpose, true));
          for (const role of ['acceleration', 'release', 'preview']) {
            // Audition-only assets need not exist in a gameplay-only distribution.
            // The development preview still resolves its original role on demand.
            profile[role] = profile.roles[role] && (role !== 'preview' || mode === 'preview')
              ? find(profile.roles[role], false) : null;
          }
          profile.thruster = profile.roles.thruster ? find(profile.roles.thruster, true) : null;
          const ids = mode === 'preview' ? [profile.preview]
            : [...profile.loops, profile.acceleration, profile.release, profile.thruster].filter(Boolean);
          return new Map(await Promise.all(ids.map(async id => {
            const asset = manifest.assets.find(a => a.id === id);
            if (!asset) throw new Error(`Missing supplied asset: ${id}`);
            let buffer, failure;
            for (const format of ['ogg', 'wav']) {
              if (!asset[format]) continue;
              try {
                const url = new URL(asset[format], base);
                url.searchParams.set('v', profile.version || AUDIO_VERSION);
                const response = await fetch(url);
                if (!response.ok) throw new Error(`Missing audio: ${asset[format]}`);
                buffer = await this.context.decodeAudioData(await response.arrayBuffer());
                break;
              } catch (error) { failure = error; }
            }
            if (!buffer) throw failure || new Error(`No audio supplied: ${id}`);
            const role=id===profile.thruster?'thruster':asset.loop?'loop':
              id===profile.acceleration?'acceleration':id===profile.release?'release':'transition';
            const calibrated=calibratedAsset(asset,buffer,role);
            calibrated.gain*=profile.roleTrim?.[role]??1;
            return [id,calibrated];
          })));
        })();
        this.cache.set(cacheKey, loading);
        loading.catch(() => this.cache.delete(cacheKey));
      }
      return this.cache.get(cacheKey);
    },
    start(vehicleId, mode = 'gameplay') {
      this.session?.stop();
      if (!profiles[vehicleId] || !this.context) return null;
      this.session = new VehicleAudioSession(this, profiles[vehicleId], vehicleId, mode);
      return this.session;
    },
    preview(vehicleId) {
      this.stopPreview();
      if (!profiles[vehicleId]?.roles.preview) return null;
      this.unlock(vehicleId);
      return this.start(vehicleId, 'preview');
    },
    stopPreview() {
      if(this.session?.mode!=='preview')return;
      // Garage boundaries are silent immediately, including an already-playing
      // demo. Gameplay sessions keep their existing fade/stop behavior.
      this.session.gate?.disconnect();
      this.session.stop();
    },
    setGamePaused(paused) { this.gamePaused = paused;if(paused)this.stopTutorialStepSound();this.session?.syncPause(); }
  };
  // Gesture retries cover interrupted iOS audio and mobile Retry without loading
  // or playing any profile for an unconfigured vehicle.
  for (const event of ['pointerdown', 'touchend', 'keydown']) {
    document.addEventListener(event, () => {
      if (VehicleAudio.session?.active && !VehicleAudio.session.blocked) VehicleAudio.unlock(VehicleAudio.session.vehicleId);
    }, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', () => VehicleAudio.session?.syncPause());
  window.addEventListener('pagehide', () => VehicleAudio.session?.stop());
  window.VehicleAudio = VehicleAudio;
})();
