import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
// Do not accidentally serve a Desktop clone when launched from that directory.
const root = fileURLToPath(new URL('../', import.meta.url)).replace(/[\\/]$/, '');
const port = Number(process.argv[2] || 4178);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid server port');
createServer(async (req, res) => {
  try {
    const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (name === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    const path = resolve(root, '.' + (name === '/' ? '/index.html' : name));
    if (!path.startsWith(root + sep)) throw new Error();
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', ({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.json':'application/json','.ogg':'audio/ogg','.wav':'audio/wav','.svg':'image/svg+xml'})[extname(path)] || 'application/octet-stream');
    res.end(await readFile(path));
  } catch { res.writeHead(404); res.end(); }
}).listen(port, '127.0.0.1', () => console.log(`Serving ${root}\nhttp://127.0.0.1:${port}`));
