/* Local preview of the built site, behaving like a static host: real files are 200, everything else is a 404. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};

function find(url) {
  let pathname;
  try {
    pathname = decodeURIComponent(url.split(/[?#]/)[0]);
  } catch {
    return null;
  }
  let file = path.join(ROOT, pathname);
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return null;
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (fs.existsSync(file) && fs.statSync(file).isFile()) return file;
  // SPA behaviour: the app's own routes are served with index.html; anything
  // that looks like a real file request falls through to the 404 shell.
  const APP_ROUTES = ['/', '/schedule/', '/about/'];
  if (fs.existsSync(path.join(ROOT, 'index.html')) && !path.extname(pathname) &&
      APP_ROUTES.includes(pathname.replace(/(.)\/?$/, '$1/'))) return path.join(ROOT, 'index.html');
  return null;
}

const server = http.createServer((request, response) => {
  const found = find(request.url);
  const file = found || path.join(ROOT, '404.html');
  response.writeHead(found ? 200 : 404, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  if (request.method === 'HEAD') return response.end();
  fs.createReadStream(file).pipe(response);
});

const port = process.env.PORT || 4040;
server.listen(port, () => console.log(`Radio Vayu on http://localhost:${port}  (try /schedual)`));
