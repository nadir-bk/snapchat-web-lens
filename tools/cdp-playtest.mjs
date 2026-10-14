import { writeFile } from 'node:fs/promises';

const targets = await fetch('http://127.0.0.1:9222/json').then((r) => r.json());
const target = targets.find((item) => item.type === 'page' && item.url.startsWith('http://127.0.0.1:4173'));
if (!target) throw new Error('Game page not found');

const socket = new WebSocket(target.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
const errors = [];
socket.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
  } else if (message.method === 'Runtime.exceptionThrown') {
    errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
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
  if (response.result?.exceptionDetails) {
    const detail = response.result.exceptionDetails;
    throw new Error(detail.exception?.description || detail.text);
  }
  return response.result?.result?.value;
}

async function screenshot(path) {
  const response = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(path, Buffer.from(response.result.data, 'base64'));
}

const stateExpression = `(() => {
  const scene = window.__SUMMIT_GAME__.scene.getScene('drive');
  return JSON.stringify({
    active: scene.scene.isActive(),
    gameOver: scene.gameOver,
    distance: Math.floor(scene.distance || 0),
    fuel: Math.round(scene.fuel || 0),
    carX: Math.round(scene.vehicle?.chassis?.position?.x || 0),
    carY: Math.round(scene.vehicle?.chassis?.position?.y || 0),
    angle: Number((scene.vehicle?.chassis?.angle || 0).toFixed(2)),
    wheelY: scene.vehicle?.wheels?.map((wheel) => Math.round(wheel.position.y))
  });
})()`;

await call('Runtime.enable');
await call('Page.enable');
await call('Page.bringToFront');
await call('Emulation.setFocusEmulationEnabled', { enabled: true });
await call('Page.reload', { ignoreCache: true });
errors.length = 0;
await new Promise((resolve) => setTimeout(resolve, 1800));
console.log(`BOOT ${await evaluate(stateExpression)}`);
await screenshot('game-boot.png');

await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: 395, y: 650, button: 'left', buttons: 1, clickCount: 1 });
await new Promise((resolve) => setTimeout(resolve, 3500));
await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 395, y: 650, button: 'left', buttons: 0, clickCount: 1 });
await new Promise((resolve) => setTimeout(resolve, 300));
console.log(`DRIVE ${await evaluate(stateExpression)}`);
await screenshot('game-test.png');

await evaluate(`window.__SUMMIT_GAME__.scene.getScene('drive').fuel = 0`);
await new Promise((resolve) => setTimeout(resolve, 250));
console.log(`GAME_OVER ${await evaluate(stateExpression)}`);
await screenshot('gameover-test.png');

await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: 250, y: 475, button: 'left', buttons: 1, clickCount: 1 });
await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 250, y: 475, button: 'left', buttons: 0, clickCount: 1 });
await new Promise((resolve) => setTimeout(resolve, 900));
console.log(`RESTART ${await evaluate(stateExpression)}`);

socket.close();
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
}
