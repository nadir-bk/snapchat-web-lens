// Run against tools/serve.mjs. Uses the bundled Playwright runtime if supplied.
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const require = createRequire(process.env.CODEX_NODE_MODULES
  ? `${process.env.CODEX_NODE_MODULES}/package.json` : import.meta.url);
const { chromium } = require('playwright');
const browser = await chromium.launch({ channel: 'msedge', headless: true,
  args: ['--autoplay-policy=document-user-activation-required', '--disable-audio-output'] });
const context = await browser.newContext({ viewport: { width: 844, height: 390 },
  isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const page = await context.newPage();
const errors = [], checks = [], audioRequests = [];
const audioRoot = 'assets/audio/trail-scout/reference-v2';
page.on('request', request => {
  if (request.url().includes('/assets/audio/')) audioRequests.push(new URL(request.url()).pathname);
});
page.on('pageerror', e => errors.push(e.message));
page.on('console', e => { if (e.type() === 'error') errors.push(e.text()); });
const check = (name, condition, details) => {
  checks.push({ name, pass: !!condition, details });
  assert.ok(condition, `${name}: ${JSON.stringify(details)}`);
};
const evaluate = fn => page.evaluate(fn);
async function tapButton(scene, key) {
  const point = await page.evaluate(({ scene, key }) => {
    const s = __SUMMIT_GAME__.scene.getScene(scene), b = s.menuButtons[key];
    return { x: b.x, y: b.y };
  }, { scene, key });
  await page.touchscreen.tap(point.x, point.y);
}
async function settled() {
  await page.waitForFunction(() => {
    const s = __SUMMIT_GAME__.scene.getScene('drive');
    return s.sys.isActive() && s.vehicle && (!s.vehicleAudio || s.vehicleAudio.data);
  });
}
try {
  await context.addInitScript(() => localStorage.setItem('summitSprint.selectedVehicle.v1', 'trail'));
  await page.goto('http://127.0.0.1:4178/index.html?audio=reference-v2');
  await page.waitForFunction(() => __SUMMIT_GAME__.scene.getScene('welcome').menuReady);
  check('Menu is silent before Play', await evaluate(() => VehicleAudio.context === null));
  await tapButton('welcome', 'play'); await settled();
  await page.waitForTimeout(350);
  const idle = await evaluate(() => {
    const a = VehicleAudio.session;
    window.trailInitialSources = [...a.nodes.values()].map(n => n.source);
    return { state: VehicleAudio.context.state, count: a.nodes.size,
      gains: [...a.nodes.values()].map(n => n.gain.gain.value), assets: a.data.size,
      telemetry: a.telemetry, blocked: a.blocked, paused: a.paused, hidden: document.hidden,
      gamePaused: a.owner.gamePaused, gate: a.gate.gain.value, audioTime: a.owner.context.currentTime,
      game: { active: __SUMMIT_GAME__.isRunning, paused: __SUMMIT_GAME__.isPaused,
        scenePaused: __SUMMIT_GAME__.scene.getScene('drive').userPaused,
        orientation: __SUMMIT_GAME__.scene.getScene('drive').orientationBlocked } };
  });
  check('Trusted touch Play unlocks real audio, loads only four engine sounds and three loops',
    idle.state === 'running' && idle.count === 3 && idle.assets === 4 && idle.gains[0] > .1, idle);
  check('Browser requests only the versioned reference profile',
    audioRequests.length === 5 && audioRequests.every(path => path.startsWith(`/${audioRoot}/`)) &&
    !audioRequests.some(path => /driving_demo|throttle_release/.test(path)), [...audioRequests]);
  const sourceMatch = await evaluate(async () => {
    const manifest = await fetch('./vehicle-audio-preview/trail-scout-reference/manifest.json').then(r => r.json());
    const results = [];
    for (const asset of manifest.assets.filter(a => !['driving_demo', 'throttle_release'].includes(a.id))) {
      const bytes = await fetch(`./vehicle-audio-preview/trail-scout-reference/${asset.ogg}`).then(r => r.arrayBuffer());
      const expected = (await VehicleAudio.context.decodeAudioData(bytes)).getChannelData(0);
      const actual = VehicleAudio.session.data.get(asset.id).buffer.getChannelData(0);
      results.push({ id: asset.id, exact: actual.length === expected.length && actual.every((x, i) => x === expected[i]) });
    }
    return results;
  });
  check('Actual playback buffers exactly match the authoritative reference exports',
    sourceMatch.every(r => r.exact), sourceMatch);
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(1600);
  const accelerating = await evaluate(() => {
    const s = __SUMMIT_GAME__.scene.getScene('drive'), a = s.vehicleAudio;
    return { speed: a.telemetry.speed, load: a.telemetry.load, throttle: a.telemetry.gas,
      wheel: a.telemetry.wheelSpeed, gains: [...a.nodes.values()].map(n => n.gain.gain.value) };
  });
  check('Live Matter acceleration feeds road speed, wheel speed, throttle and load',
    accelerating.speed > 1 && accelerating.wheel > .1 && accelerating.throttle && accelerating.load > 0 &&
    accelerating.gains[1] > idle.gains[1], accelerating);
  await page.keyboard.up('ArrowRight'); await page.waitForTimeout(100);
  check('Coasting never loads or triggers throttle release', await evaluate(() =>
    !VehicleAudio.session.data.has('throttle_release') &&
    !VehicleAudio.session.cooldowns.has('throttle_release') && !VehicleAudio.session.profile.release));

  // Freeze the game runner, then exercise reproducible telemetry states on the
  // real decoded AudioBuffers/AudioParams. This does not alter production physics.
  await evaluate(() => {
    __SUMMIT_GAME__.loop.sleep();
    const a = VehicleAudio.session;
    window.sample = { ...a.telemetry, fuel: 10, speed: 0, wheelSpeed: 0, load: 0,
      gas: false, reverse: false, grounded: true, downSpeed: 0, slip: 0 };
  });
  const mix = async patch => {
    await page.evaluate(patch => { Object.assign(sample, patch); VehicleAudio.session.update(sample, .2); }, patch);
    await page.waitForTimeout(350);
    return evaluate(() => ({ gains: [...VehicleAudio.session.nodes.values()].map(n => n.gain.gain.value),
      rates: [...VehicleAudio.session.nodes.values()].map(n => n.source.playbackRate.value) }));
  };
  const low = await mix({ speed: 5, wheelSpeed: .6, gas: true, load: .5 });
  const high = await mix({ speed: 23, wheelSpeed: 2.5, gas: true, load: .8 });
  check('Steady low/high speed crossfade and bounded smooth pitch', low.gains[1] > low.gains[2] &&
    high.gains[2] > high.gains[1] && high.rates.every(r => r >= .85 && r <= 1.3), { low, high });
  await mix({ gas: false, load: 0, speed: 12, wheelSpeed: .8 });
  await mix({ speed: 8, wheelSpeed: .3, slip: 8 });
  await mix({ grounded: false, downSpeed: 8, slip: 0 });
  await mix({ grounded: true, downSpeed: 0 });
  await mix({ grounded: false, downSpeed: 3 });
  await mix({ grounded: true, downSpeed: 0 });
  check('Braking/jump/landing never add any non-engine sounds', await evaluate(() =>
    [...VehicleAudio.session.cooldowns.keys()].every(id => id === 'throttle_acceleration')));
  await mix({ fuel: 0, speed: 10, wheelSpeed: .7, slip: 8 });
  const empty = await evaluate(() => ({ power: VehicleAudio.session.power.gain.value,
    effects: VehicleAudio.session.effects.gain.value, loops: VehicleAudio.session.nodes.size }));
  check('Zero fuel fades powered audio without restarting loops',
    empty.power < .005 && empty.effects === 1 && empty.loops === 3, empty);
  await mix({ grounded: false, downSpeed: 9, slip: 0 });
  await mix({ grounded: true, downSpeed: 0 });
  check('No landing or skid voices are present at zero fuel', await evaluate(() =>
    [...VehicleAudio.session.voices.keys()].every(group => group === 'engine')));
  check('No loops restarted across all frame updates', await evaluate(() =>
    [...VehicleAudio.session.nodes.values()].every((n, i) => n.source === trailInitialSources[i])));

  const rendered = await evaluate(async () => {
    const session = VehicleAudio.session, rate = 48000;
    const offline = new OfflineAudioContext(1, rate * 8, rate), master = offline.createGain();
    master.gain.value = .65; master.connect(offline.destination);
    let seam = 0;
    for (const id of session.profile.loops) {
      const buffer = session.data.get(id).buffer, samples = buffer.getChannelData(0);
      seam = Math.max(seam, Math.abs(samples[0] - samples[samples.length - 1]));
      const source = offline.createBufferSource(), gain = offline.createGain();
      source.buffer = buffer; source.loop = true; gain.gain.value = .2;
      source.connect(gain); gain.connect(master); source.start();
    }
    const samples = (await offline.startRendering()).getChannelData(0);
    let peak = 0, longestSilence = 0, silence = 0;
    for (const sample of samples) {
      peak = Math.max(peak, Math.abs(sample));
      silence = Math.abs(sample) < 1e-7 ? silence + 1 : 0;
      longestSilence = Math.max(longestSilence, silence);
    }
    return { peak, seam, longestSilenceSeconds: longestSilence / rate };
  });
  check('Decoded loops render across seams without clipping or silent gaps',
    rendered.peak > .001 && rendered.peak < .8 && rendered.seam < .03 &&
    rendered.longestSilenceSeconds < .005, rendered);

  await evaluate(() => __SUMMIT_GAME__.scene.getScene('drive').setUserPaused(true));
  await page.waitForTimeout(180);
  check('Pause fades and freezes audio', await evaluate(() => VehicleAudio.context.state === 'suspended'));
  await evaluate(() => __SUMMIT_GAME__.scene.getScene('drive').setUserPaused(false));
  await page.waitForTimeout(150);
  check('Resume retains the same three source nodes', await evaluate(() => VehicleAudio.context.state === 'running' &&
    [...VehicleAudio.session.nodes.values()].every((n, i) => n.source === trailInitialSources[i])));
  await evaluate(() => VehicleAudio.setGamePaused(true)); await page.waitForTimeout(150);
  check('Browser/game pause also suspends audio', await evaluate(() => VehicleAudio.context.state === 'suspended'));
  await evaluate(() => VehicleAudio.setGamePaused(false)); await page.waitForTimeout(120);
  check('Browser/game resume recovers audio', await evaluate(() => VehicleAudio.context.state === 'running'));
  await evaluate(() => __SUMMIT_GAME__.scene.getScene('drive').setOrientationBlocked(true));
  await page.waitForTimeout(150);
  check('Portrait rotation pauses audio', await evaluate(() => VehicleAudio.context.state === 'suspended'));
  await evaluate(() => __SUMMIT_GAME__.scene.getScene('drive').setOrientationBlocked(false));
  await page.waitForTimeout(120);
  await evaluate(() => {
    window.oldAudio = VehicleAudio.session;
    __SUMMIT_GAME__.scene.getScene('drive').endGame('TEST');
  });
  await page.waitForTimeout(160);
  check('Game Over stops every source and detaches session', await evaluate(() =>
    VehicleAudio.session === null && oldAudio.nodes.size === 0 && oldAudio.voices.size === 0));
  await evaluate(() => __SUMMIT_GAME__.loop.wake());
  // Actual touch on Retry, then repeated scene restarts using the same mobile context.
  const retry = await evaluate(() => {
    const s = __SUMMIT_GAME__.scene.getScene('drive');
    const hit = s.resultRoot.list.find(n => n.type === 'Rectangle' && n.input && n.width > 200);
    return hit ? { x: s.resultRoot.x + hit.x, y: s.resultRoot.y + hit.y } : null;
  });
  // Result buttons are tagged in the Phaser object tree; use the existing SPACE
  // Retry binding if a layout change prevents locating the touch target.
  if (retry) await page.touchscreen.tap(retry.x, retry.y);
  else await page.keyboard.press('Space');
  await settled();
  check('Retry recreates one set of loops for Trail Scout', await evaluate(() => VehicleAudio.session?.nodes.size === 3));
  for (let i = 0; i < 3; i++) {
    await evaluate(() => {
      window.retiredAudio = VehicleAudio.session;
      __SUMMIT_GAME__.scene.getScene('drive').scene.restart({ vehicleId: 'trail' });
    });
    await settled(); await page.waitForTimeout(160);
    check(`Mobile restart ${i + 1} has one active loop set`, await evaluate(() =>
      VehicleAudio.session.nodes.size === 3 && retiredAudio.nodes.size === 0 && !retiredAudio.active));
  }
  await evaluate(() => {
    window.retiredAudio = VehicleAudio.session;
    __SUMMIT_GAME__.scene.getScene('drive').scene.start('welcome', { view: 'garage' });
  });
  await page.waitForTimeout(250);
  await page.waitForFunction(() => VehicleAudio.session?.data);
  check('Garage stops gameplay loops and plays only the one-shot demo', await evaluate(() =>
    retiredAudio.nodes.size === 0 && VehicleAudio.session.mode === 'preview' && VehicleAudio.session.nodes.size === 0 &&
    VehicleAudio.session.data.size === 1 && VehicleAudio.session.voices.get('engine')?.source.loop === false &&
    VehicleAudio.session.voices.get('engine')?.source.buffer === VehicleAudio.session.data.get('driving_demo').buffer));
  await tapButton('welcome', 'pink'); await page.waitForTimeout(160);
  check('Changing vehicles in Garage stops the demo', await evaluate(() => VehicleAudio.session === null));
  await tapButton('welcome', 'trail');
  await page.waitForFunction(() => VehicleAudio.session?.voices.size === 1);
  const demoMatch = await evaluate(async () => {
    const bytes = await fetch('./vehicle-audio-preview/trail-scout-reference/audio/driving_demo.ogg').then(r => r.arrayBuffer());
    const expected = (await VehicleAudio.context.decodeAudioData(bytes)).getChannelData(0);
    const actual = VehicleAudio.session.data.get('driving_demo').buffer.getChannelData(0);
    return actual.length === expected.length && actual.every((x, i) => x === expected[i]);
  });
  check('Garage demo exactly matches the authoritative export', demoMatch);
  await tapButton('welcome', 'play'); await settled(); await page.waitForTimeout(160);
  check('Play stops the Garage demo and gameplay cannot load or play it', await evaluate(() => {
    const a = VehicleAudio.session;
    a.shot(a.profile.preview, .2, 1, 'engine');
    return a.mode === 'gameplay' && a.data.size === 4 && !a.data.has('driving_demo') && a.nodes.size === 3 && !a.voices.size;
  }));
  await evaluate(() => __SUMMIT_GAME__.scene.getScene('drive').scene.start('welcome', { view: 'garage' }));
  await page.waitForFunction(() => VehicleAudio.session?.voices.size === 1);
  await tapButton('welcome', 'back'); await page.waitForTimeout(160);
  check('Home stops the Garage demo', await evaluate(() => VehicleAudio.session === null));
  for (const vehicleId of ['orange', 'electric', 'pink', 'hotrod']) {
    await page.evaluate(vehicleId => __SUMMIT_GAME__.scene.getScene('welcome').scene.start('drive', { vehicleId }), vehicleId);
    await settled(); await page.waitForTimeout(160);
    check(`${vehicleId} never receives Trail Scout audio`, await evaluate(() =>
      VehicleAudio.session === null && __SUMMIT_GAME__.scene.getScene('drive').vehicleAudio === null));
    await evaluate(() => __SUMMIT_GAME__.scene.getScene('drive').scene.start('welcome'));
    await page.waitForTimeout(100);
  }
  check('No browser/runtime/audio errors', errors.length === 0, errors);

  await import('./trail-audio-audit.mjs');
  check('Installed manifest and 12 exports match source/ZIP SHA-256; source and other audio preserved', true);
} catch (error) {
  errors.push(error.stack); process.exitCode = 1;
} finally {
  const report = { checks, errors, note: 'Real Edge Web Audio, touch/mobile emulation; physical iOS/Snapchat listening remains manual.' };
  await writeFile('tools/trail-audio-results.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
}
