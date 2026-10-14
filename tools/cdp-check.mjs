const targets = await fetch('http://127.0.0.1:9222/json').then((r) => r.json());
const target = targets.find((item) => item.type === 'page' && item.url.startsWith('http://127.0.0.1:4173'));
if (!target) throw new Error('Game page not found');

const socket = new WebSocket(target.webSocketDebuggerUrl);
const events = [];
let id = 0;
const pending = new Map();
socket.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
  } else if (message.method === 'Runtime.exceptionThrown' || message.method === 'Log.entryAdded') {
    events.push(message);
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

await call('Runtime.enable');
await call('Log.enable');
await call('Page.enable');
await call('Page.reload', { ignoreCache: true });
events.length = 0;
await new Promise((resolve) => setTimeout(resolve, 2500));
const result = await call('Runtime.evaluate', {
  expression: `JSON.stringify({
    title: document.title,
    canvasCount: document.querySelectorAll('canvas').length,
    canvas: document.querySelector('canvas') && {
      width: document.querySelector('canvas').width,
      height: document.querySelector('canvas').height
    },
    phaser: typeof Phaser,
    game: typeof game
  })`,
  returnByValue: true
});

console.log(result.result?.result?.value || JSON.stringify(result));
for (const event of events) {
  if (event.method === 'Runtime.exceptionThrown') {
    const detail = event.params.exceptionDetails;
    console.error(`EXCEPTION: ${detail.text}`);
    console.error(detail.exception?.description || detail.url || 'Unknown exception');
  } else {
    console.error(`LOG: ${event.params.entry.level}: ${event.params.entry.text}`);
  }
}
socket.close();
if (events.some((event) => event.method === 'Runtime.exceptionThrown' || event.params?.entry?.level === 'error')) process.exitCode = 1;
