// Prova: sunumu derler ve yerel ağda açar; aynı Wi-Fi'daki gerçek telefonlar QR ile katılabilir.
// Yalnızca bu bilgisayarda denemek için: npm run prova -- 127.0.0.1
import { execFileSync, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { networkInterfaces } from 'node:os';

const PORT = 8787;

/** Sanal ağ kartları (WSL, VirtualBox…) yerine gerçek Wi-Fi/Ethernet adresini seç. */
function localAddress() {
  const found = Object.entries(networkInterfaces())
    .flatMap(([name, list]) => list.map((a) => ({ name, ...a })))
    .filter((a) => a.family === 'IPv4' && !a.internal && !/virtual|vethernet|wsl|vmware|docker|tailscale/i.test(a.name));
  return (found.find((a) => /wi-?fi|wlan|wireless/i.test(a.name)) ?? found[0])?.address;
}

const given = process.argv[2];
const address = given ?? localAddress();
if (!address) {
  console.error('Yerel ağ bulunamadı. Wi-Fi bağlıyken yeniden dene.');
  process.exit(1);
}
const key = randomBytes(12).toString('base64url');
const join = `http://${address}:${PORT}`;

execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--logLevel', 'warn'], { stdio: 'inherit' });
const server = spawn(
  process.execPath,
  ['node_modules/wrangler/bin/wrangler.js', 'dev', '--ip', given ?? '0.0.0.0', '--port', String(PORT), '--log-level', 'warn', '--var', `PRESENTER_KEY:${key}`, '--var', `JOIN_URL:${join}`],
  { stdio: 'inherit' },
);
console.log(`
  Sunum (bu bilgisayarda):  http://127.0.0.1:${PORT}/sunum#k=${key}
  Telefonlar (aynı Wi-Fi):  ${join}

  Telefon açamazsa Windows Güvenlik Duvarı'nın sorduğu izni "Özel ağlar" için ver.
  Kapatmak için Ctrl+C
`);
const stop = () => server.kill();
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
server.on('exit', (code) => process.exit(code ?? 0));
