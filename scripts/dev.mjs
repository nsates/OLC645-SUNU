// Geliştirme: Vite (5173) + yerel Cloudflare odası (8787). Yalnızca bu bilgisayardan açılır.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

mkdirSync('dist', { recursive: true }); // wrangler, klasör yoksa başlamaz
const KEY = 'yerel-gelistirme';
const run = (args) => spawn(process.execPath, args, { stdio: 'inherit' });
const children = [
  run(['node_modules/wrangler/bin/wrangler.js', 'dev', '--ip', '127.0.0.1', '--port', '8787', '--var', `PRESENTER_KEY:${KEY}`]),
  run(['node_modules/vite/bin/vite.js', '--host', '127.0.0.1']),
];
console.log(`\n  Sunum:   http://127.0.0.1:5173/sunum.html#k=${KEY}\n  Telefon: http://127.0.0.1:5173/\n`);

const stop = () => children.forEach((c) => c.kill());
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
children.forEach((c) => c.on('exit', stop));
