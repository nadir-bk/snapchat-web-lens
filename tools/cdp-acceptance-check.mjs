const targets = await fetch('http://127.0.0.1:9222/json').then((response) => response.json());
const target = targets.find((item) => item.type === 'page' && item.url.startsWith('http://127.0.0.1:4173'));
if (!target) throw new Error('Game page not found');

const socket = new WebSocket(target.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
const runtimeErrors = [];
socket.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
  } else if (message.method === 'Runtime.exceptionThrown') {
    runtimeErrors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
  }
};
await new Promise((resolve, reject) => {
  socket.onopen = resolve;
  socket.onerror = reject;
});

function call(method, params = {}) {
  const requestId = ++id;
  socket.send(JSON.stringify({ id: requestId, method, params }));
  return new Promise((resolve) => pending.set(requestId, resolve));
}

async function evaluate(expression) {
  const response = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  const details = response.result?.exceptionDetails;
  if (details) throw new Error(details.exception?.description || details.text);
  return response.result?.result?.value;
}

await call('Runtime.enable');
await call('Page.enable');
await call('Page.reload', { ignoreCache: true });
await new Promise((resolve) => setTimeout(resolve, 1800));

const results = JSON.parse(await evaluate(`(() => {
  const scene = window.__SUMMIT_GAME__.scene.getScene('drive');
  const chassis = scene.vehicle.chassis;
  const [rearWheel, frontWheel] = scene.vehicle.wheels;
  const MatterBody = Phaser.Physics.Matter.Matter.Body;
  MatterBody.setAngularVelocity(rearWheel, 0);
  MatterBody.setAngularVelocity(frontWheel, 0);
  scene.drive({ left: false, right: true }, true);
  const rearWheelDrive = rearWheel.angularVelocity > 0 && frontWheel.angularVelocity === 0;
  MatterBody.setAngularVelocity(rearWheel, 0);
  const originalAngle = chassis.angle;
  const originalGroundCheck = scene.chassisTouchesGround;
  scene.chassisTouchesGround = () => true;

  chassis.angle = Math.PI;
  const briefTouchFailed = scene.updateFlipRecovery(400);
  chassis.angle = 0;
  scene.updateFlipRecovery(16);
  const briefTouchReset = scene.flipRecoveryTime === 0 && !scene.flipWarning.visible;

  chassis.angle = Math.PI;
  const almostExpired = scene.updateFlipRecovery(2750);
  chassis.angle = 0;
  scene.updateFlipRecovery(16);
  const lastMomentRecovery = !almostExpired && scene.flipRecoveryTime === 0;

  chassis.angle = Math.PI;
  const fullDelayFailed = scene.updateFlipRecovery(2800);
  chassis.angle = originalAngle;
  scene.chassisTouchesGround = originalGroundCheck;
  scene.updateFlipRecovery(0);

  const originalEndGame = scene.endGame;
  const originalFuel = scene.fuel;
  let immediateFailureReason = null;
  scene.endGame = (reason) => { immediateFailureReason = reason; };
  scene.fuel = 0;
  scene.checkFailStates(16);
  scene.fuel = originalFuel;
  scene.endGame = originalEndGame;

  const spacings = Array.from({ length: 16 }, (_, index) => scene.fuelSpacingForIndex(index) / 10);
  scene.spawnFuelAhead(6000);
  const fuelClearances = [...scene.fuels.values()].slice(0, 12).map(({ body }) =>
    Number((scene.terrainY(body.position.x) - body.position.y).toFixed(1))
  );
  const layoutA = Array.from({ length: 12 }, (_, index) => scene.fuelSpacingForIndex(index));
  const layoutB = Array.from({ length: 12 }, (_, index) => scene.fuelSpacingForIndex(index));

  const sampleRange = (start, end, step) => {
    const values = [];
    let maxSlope = 0;
    for (let x = start; x <= end; x += step) {
      values.push(scene.terrainY(x));
      maxSlope = Math.max(maxSlope, Math.abs(scene.terrainY(x + 8) - scene.terrainY(x - 8)) / 16);
    }
    return { range: Math.max(...values) - Math.min(...values), maxSlope };
  };
  const earlyTerrain = sampleRange(scene.startX, scene.startX + 1000, 40);
  const lateTerrain = sampleRange(scene.startX + 9500, scene.startX + 18000, 40);

  const beforePrune = scene.fuels.size;
  scene.pruneFuel(6000);
  const cutoff = 6000 - 1500;
  const pruneValid = [...scene.fuels.values()].every(({ body }) => body.position.x >= cutoff);

  return JSON.stringify({
    booted: !!scene.vehicle && document.querySelectorAll('canvas').length === 1,
    rearWheelDrive,
    briefTouchFailed,
    briefTouchReset,
    lastMomentRecovery,
    fullDelayFailed,
    immediateFailureReason,
    spacings,
    fuelClearances,
    deterministicLayout: JSON.stringify(layoutA) === JSON.stringify(layoutB),
    earlyTerrain,
    lateTerrain,
    fuelCountBeforePrune: beforePrune,
    fuelCountAfterPrune: scene.fuels.size,
    pruneValid
  });
})()`));

console.log(JSON.stringify(results, null, 2));
if (runtimeErrors.length) throw new Error(runtimeErrors.join('\n'));
const checks = [
  results.booted,
  results.rearWheelDrive,
  !results.briefTouchFailed,
  results.briefTouchReset,
  results.lastMomentRecovery,
  results.fullDelayFailed,
  results.immediateFailureReason === 'OUT OF FUEL',
  results.deterministicLayout,
  results.spacings.slice(0, 4).every((gap) => gap >= 85 && gap <= 95),
  results.spacings.slice(4, 8).every((gap) => gap >= 100 && gap <= 115),
  results.spacings.slice(8, 12).every((gap) => gap >= 120 && gap <= 140),
  results.fuelClearances.every((height) => height >= 45 && height <= 70),
  results.earlyTerrain.range < 20,
  results.lateTerrain.range > 300,
  results.lateTerrain.maxSlope > results.earlyTerrain.maxSlope,
  results.fuelCountAfterPrune < results.fuelCountBeforePrune,
  results.pruneValid
];
if (checks.some((check) => !check)) process.exitCode = 1;
socket.close();
