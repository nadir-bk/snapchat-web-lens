/* Local, manifest-driven vehicle audio. Reads telemetry; never writes vehicle state. */
(() => {
  'use strict';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const profiles = {
    trail: {
      manifest: './assets/audio/trail-scout/reference-v2/manifest.json?v=reference-v2',
      roles: {
        loops: ['idle loop', 'torque drive loop', 'loaded climb loop'],
        acceleration: 'throttle acceleration', preview: 'driving demo'
      }
    }
  };
  const smooth = (param, value, time, seconds = .08) => {
    // Replace future automation, preserving the instantaneous interpolated value.
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(time);
    else { const current = param.value; param.cancelScheduledValues(time); param.setValueAtTime(current, time); }
    param.setTargetAtTime(value, time, seconds);
  };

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
        this.gate.connect(owner.master);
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
      const ctx = this.owner.context;
      if (!this.active || !ctx || !this.gate) return;
      smooth(this.gate.gain, this.blocked ? 0 : 1, ctx.currentTime, .012);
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

    shot(id, volume, rate = 1, group = 'effect', cooldown = .8) {
      if (!this.active || this.blocked || !this.data ||
          this.clock < (this.cooldowns.get(id) || 0)) return;
      const asset = this.data.get(id);
      if (!asset || asset.loop) return; // Never turn the supplied transients into loops.
      if (id === this.profile.preview && this.mode !== 'preview') return;
      const ctx = this.owner.context, now = ctx.currentTime;
      const previous = this.voices.get(group);
      if (previous) {
        // A throttle lift must remain audible even during the acceleration tail.
        if (id !== this.profile.release) return;
        smooth(previous.gain.gain, 0, now, .008);
        previous.source.stop(now + .05);
        this.voices.delete(group);
      }
      if (this.voices.size >= 3) return;
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      source.buffer = asset.buffer; source.loop = false;
      source.playbackRate.value = clamp(rate, .85, 1.25);
      const duration = source.buffer.duration / source.playbackRate.value;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(clamp(volume, 0, .25) * asset.gain, now + .008);
      gain.gain.setValueAtTime(clamp(volume, 0, .25) * asset.gain, now + Math.max(.009, duration - .045));
      gain.gain.linearRampToValueAtTime(0, now + duration);
      source.connect(gain); gain.connect(group === 'engine' ? this.power : this.effects);
      const voice = { source, gain };
      this.voices.set(group, voice);
      this.cooldowns.set(id, this.clock + cooldown);
      source.onended = () => {
        source.disconnect(); gain.disconnect();
        if (this.voices.get(group) === voice) this.voices.delete(group);
        if (this.mode === 'preview' && this.active) this.stop();
      };
      source.start();
    }

    update(t, seconds) {
      if (this.mode !== 'gameplay') return;
      this.telemetry = t;
      if (!this.active || this.blocked) return;
      this.clock += seconds;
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
        const duck = this.voices.has('engine') ? .7 : 1;
        const volume = (.13 + (throttle ? .045 + load * .025 : .005)) * duck;
        this.profile.loops.forEach((id, i) => {
          const node = this.nodes.get(id);
          if (!node) return;
          smooth(node.gain.gain, weights[i] * volume * this.data.get(id).gain, now, .065);
          smooth(node.source.playbackRate, clamp(.88 + rpm * .32 + load * .04, .85, 1.3), now, .1);
        });
        if (throttle && !this.lastThrottle) this.shot(this.profile.acceleration, .12, 1, 'engine', 1.2);
        if (this.profile.release && !throttle && this.lastThrottle && t.fuel > 0) this.shot(this.profile.release, .14, 1, 'engine', .8);
        this.lastThrottle = throttle;
      }
    }

    stop() {
      if (!this.active) return;
      this.active = false;
      clearTimeout(this.suspendTimer);
      const ctx = this.owner.context;
      if (this.gate) {
        const tail = ctx.state === 'running' ? .09 : 0;
        smooth(this.gate.gain, 0, ctx.currentTime, .012);
        for (const { source } of [...this.nodes.values(), ...this.voices.values()]) source.stop(ctx.currentTime + tail);
        this.owner.nextStart = ctx.currentTime + tail;
        // Disconnect even if the browser suspends before the scheduled stops.
        setTimeout(() => {
          for (const { source, gain } of [...this.nodes.values(), ...this.voices.values()]) {
            source.disconnect(); gain.disconnect();
          }
          this.nodes.clear(); this.voices.clear();
          this.power.disconnect(); this.effects.disconnect(); this.gate.disconnect();
        }, 120);
      }
      if (this.owner.session === this) this.owner.session = null;
    }
  }

  const VehicleAudio = {
    profiles, context: null, cache: new Map(), session: null, gamePaused: false,
    unlock(vehicleId) {
      if (!profiles[vehicleId]) return;
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!this.context) {
        this.context = new AudioContext();
        this.master = this.context.createGain(); this.master.gain.value = .65;
        const limiter = this.context.createDynamicsCompressor();
        limiter.threshold.value = -8; limiter.knee.value = 6; limiter.ratio.value = 8;
        limiter.attack.value = .005; limiter.release.value = .12;
        this.master.connect(limiter); limiter.connect(this.context.destination);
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
            profile[role] = profile.roles[role] ? find(profile.roles[role], false) : null;
          }
          const ids = mode === 'preview' ? [profile.preview]
            : [...profile.loops, profile.acceleration, profile.release].filter(Boolean);
          return new Map(await Promise.all(ids.map(async id => {
            const asset = manifest.assets.find(a => a.id === id);
            if (!asset) throw new Error(`Missing supplied asset: ${id}`);
            let buffer, failure;
            for (const format of ['ogg', 'wav']) {
              if (!asset[format]) continue;
              try {
                const url = new URL(asset[format], base);
                url.searchParams.set('v', 'reference-v2');
                const response = await fetch(url);
                if (!response.ok) throw new Error(`Missing audio: ${asset[format]}`);
                buffer = await this.context.decodeAudioData(await response.arrayBuffer());
                break;
              } catch (error) { failure = error; }
            }
            if (!buffer) throw failure || new Error(`No audio supplied: ${id}`);
            return [id, { ...asset, gain: asset.gain ?? 1, buffer }];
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
      if (!profiles[vehicleId]) return null;
      this.unlock(vehicleId);
      return this.start(vehicleId, 'preview');
    },
    stopPreview() { if (this.session?.mode === 'preview') this.session.stop(); },
    setGamePaused(paused) { this.gamePaused = paused; this.session?.syncPause(); }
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
