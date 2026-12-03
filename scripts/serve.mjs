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
  '.webmanifest':'application/manifest+json', '.woff2':'font/woff2', '.wav':'audio/wav', '.mp3':'audio/mpeg'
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
    const headers = {'Content-Type':type,'Content-Length':payload.length};
    if (type.startsWith('audio/')) {
      headers['Accept-Ranges']='bytes';
      if (request.headers.range && request.method === 'GET') {
        const match=/^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
        const suffix=match && match[1]==='' ? Number(match[2]) : 0;
        const start=suffix ? Math.max(0,payload.length-suffix) : Number(match?.[1]);
        const end=suffix || !match?.[2] ? payload.length-1 : Math.min(payload.length-1,Number(match[2]));
        if (!match || (!match[1]&&!suffix) || start>end || start>=payload.length) {
          response.writeHead(416,{'Content-Range':'bytes */'+payload.length}).end();
          return;
        }
        headers['Content-Range']='bytes '+start+'-'+end+'/'+payload.length;
        headers['Content-Length']=end-start+1;
        response.writeHead(206,headers).end(payload.subarray(start,end+1));
        return;
      }
    }
    response.writeHead(200,headers).end(request.method === 'HEAD' ? undefined : payload);
  } catch {
    const payload = await readFile(path.join(root,'404.html'));
    response.writeHead(404, {'Content-Type':mime['.html']}).end(request.method === 'HEAD' ? undefined : payload);
  }
}).listen(port,'127.0.0.1',() => console.log('Local preview at http://127.0.0.1:' + port + mount));
