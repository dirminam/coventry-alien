import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const mount = '/coventry-alien/';
const mime = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml',
  '.webp':'image/webp', '.png':'image/png', '.xml':'application/xml', '.txt':'text/plain; charset=utf-8',
  '.webmanifest':'application/manifest+json', '.woff2':'font/woff2'
};
const port = Number(process.env.C26_PORT || 8026);
export const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (pathname === '/' || pathname === mount.slice(0,-1)) {
      response.writeHead(302, {Location:mount}).end();
      return;
    }
    if (!pathname.startsWith(mount)) throw new Error('Invalid site path');
    const filename = path.resolve(root, pathname.slice(mount.length) + (pathname.endsWith('/') ? 'index.html' : ''));
    const type = mime[path.extname(filename)];
    if (!pathname.startsWith(mount) || path.relative(root,filename).startsWith('..') || !type) throw new Error('Invalid site path');
    const payload = await readFile(filename);
    response.writeHead(200, {'Content-Type':type}).end(request.method === 'HEAD' ? undefined : payload);
  } catch {
    const payload = await readFile(path.join(root,'404.html'));
    response.writeHead(404, {'Content-Type':mime['.html']}).end(request.method === 'HEAD' ? undefined : payload);
  }
}).listen(port,'127.0.0.1',() => console.log('Local preview at http://127.0.0.1:' + port + mount));
