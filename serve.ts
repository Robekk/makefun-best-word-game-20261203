// BLENDSMITH — a tiny static server for local play-testing only. It is not
// part of the submitted game; the game itself is plain files under game/.
// Run `node serve.ts` and open http://localhost:8080 (or ?shot=start to see
// the how-to screen, ?shot=play for a round in progress, ?shot=end for the
// game-over screen; add &seed=1 for a stable deal).
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('game/', import.meta.url));
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const port = Number(process.env.PORT || 8080);

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
  const file = join(root, path === '/' ? 'index.html' : path);
  if (!file.startsWith(root) || !existsSync(file)) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
}).listen(port, () => console.log(`BLENDSMITH at http://localhost:${port}`));
