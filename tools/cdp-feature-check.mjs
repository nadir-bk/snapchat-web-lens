const targets = await fetch('http://127.0.0.1:9222/json').then((response) => response.json());
const target = targets.find((item) => item.type === 'page' && item.url.startsWith('http://127.0.0.1:4173'));
if (!target) throw new Error('Game page not found');

const socket = new WebSocket(target.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
socket.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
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
await call('Page.bringToFront');
await call('Emulation.setFocusEmulationEnabled', { enabled: true });

const result = await evaluate(`(() => {
  const scene = window.__SUMMIT_GAME__.scene.getScene('drive');
  scene.bonusPoints = 0;
  scene.flipCount = 0;
  scene.wasGrounded = false;
  scene.airTime = 700;
  scene.airRotation = Math.PI * 2.1;
  scene.updateAirState(16, true);

  const MatterBody = Phaser.Physics.Matter.Matter.Body;
  for (const body of scene.vehicle.bodies) {
    MatterBody.setVelocity(body, { x: 0, y: 0 });
    MatterBody.setAngularVelocity(body, 0);
    MatterBody.setStatic(body, true);
  }
  scene.hasDriven = true;
  scene.stationaryTime = 5001;
  scene.updateStationaryPrompt(16, true);
  scene.updateStationaryPrompt = () => {};

  return JSON.stringify({
    flipCount: scene.flipCount,
    bonusPoints: scene.bonusPoints,
    giveUpVisible: scene.giveUpPrompt.visible,
    giveUpPosition: { x: scene.giveUpPrompt.x, y: scene.giveUpPrompt.y },
    giveUpBounds: scene.giveUpPrompt.list[0].getBounds(),
    reverseAllowance: scene.startX - scene.reverseBarrierX,
    barrierExists: scene.reverseBarrier?.label === 'reverseBarrier',
    engineSpeed: scene.vehicle.spec.engineSpeed,
    gravity: scene.matter.world.engine.gravity.y
  });
})()`);

console.log(result);
await new Promise((resolve) => setTimeout(resolve, 250));
console.log(`beforeClick=${await evaluate(`JSON.stringify({visible: window.__SUMMIT_GAME__.scene.getScene('drive').giveUpPrompt.visible, gameOver: window.__SUMMIT_GAME__.scene.getScene('drive').gameOver})`)}`);
await evaluate(`window.__SUMMIT_GAME__.scene.getScene('drive').input.once('pointerdown', p => window.__featurePointer = { x: p.x, y: p.y })`);
await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: 252, y: 506, button: 'left', buttons: 1, clickCount: 1 });
await new Promise((resolve) => setTimeout(resolve, 80));
await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 252, y: 506, button: 'left', buttons: 0, clickCount: 1 });
await new Promise((resolve) => setTimeout(resolve, 120));
console.log(`pointer=${await evaluate(`JSON.stringify(window.__featurePointer || null)`)}`);
console.log(`giveUpEndsRun=${await evaluate(`window.__SUMMIT_GAME__.scene.getScene('drive').gameOver`)}`);
console.log(`listenerCount=${await evaluate(`window.__SUMMIT_GAME__.scene.getScene('drive').input.listenerCount('pointerdown')`)}`);
console.log(`hitMath=${await evaluate(`(() => { const s=window.__SUMMIT_GAME__.scene.getScene('drive'); return JSON.stringify({v:s.giveUpPrompt.visible,g:s.gameOver,dx:Math.abs(252-s.giveUpPrompt.x),dy:Math.abs(506-s.giveUpPrompt.y)}); })()`)}`);
console.log(`directHandler=${await evaluate(`(() => { const s = window.__SUMMIT_GAME__.scene.getScene('drive'); s.onScenePointerDown({x:252,y:506}); return s.gameOver; })()`)}`);
socket.close();
