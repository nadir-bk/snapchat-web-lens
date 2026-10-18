export async function connect() {
  const tabs = await fetch('http://127.0.0.1:9228/json').then(r => r.json());
  const tab = tabs.find(t => t.type === 'page' && t.url.startsWith('http://127.0.0.1:4178'));
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  const pending = new Map(), errors = [];
  let id = 0;
  socket.onmessage = ({data}) => {
    const msg = JSON.parse(data);
    if (msg.id) { pending.get(msg.id)?.(msg); pending.delete(msg.id); }
    else if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails);
    else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push({consoleError:msg.params.args.map(a=>a.value||a.description)});
  };
  await new Promise((resolve, reject) => {socket.onopen = resolve; socket.onerror = reject;});
  const call = (method, params = {}) => new Promise(resolve => {
    const key = ++id; pending.set(key, resolve); socket.send(JSON.stringify({id:key,method,params}));
  });
  const evaluate = async expression => {
    const r = await call('Runtime.evaluate', {expression, returnByValue:true, awaitPromise:true});
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };
  await call('Runtime.enable');
  await call('Page.enable');
  return {call,evaluate,errors,close:()=>socket.close()};
}
if (process.argv[1]?.endsWith('cdp.mjs') && process.argv[2]) {
  const c = await connect();
  try { console.log(JSON.stringify(await c.evaluate(process.argv[2]),null,2)); }
  finally { c.close(); }
}
