// Sahte telefonlar: yerel odaya N istemci bağlar; sınavı teslim eder, oylamalara katılır.
// Bağlantı koparsa gerçek telefonlar gibi aynı kimlikle geri döner.
// Kullanım: npm run telefonlar -- [sayı] [adres]
import { randomUUID } from 'node:crypto';
import { choiceCount, POLLS } from '../src/content/polls.ts';

const count = Number(process.argv[2] ?? 30);
const url = process.argv[3] ?? 'ws://127.0.0.1:8787/ws';
let sealed = 0;

function phone() {
  const id = randomUUID();
  let counted = false;
  let sent = false;
  let voted = null;
  const throws = 1 + Math.floor(Math.random() * 8);

  const connect = () => {
    const ws = new WebSocket(url);
    const later = (msg, ms) => setTimeout(() => ws.readyState === WebSocket.OPEN && ws.send(JSON.stringify(msg)), ms);
    ws.onopen = () => ws.send(JSON.stringify({ t: 'hello', id }));
    ws.onerror = () => {}; // ardından close gelir
    ws.onclose = () => setTimeout(connect, 1000 + Math.random() * 2000);
    ws.onmessage = ({ data }) => {
      const s = JSON.parse(data);
      if (s.answers && !counted) {
        counted = true;
        console.log(`teslim: ${++sealed}/${count}`);
      }
      const die = s.activity.kind === 'poll' && POLLS[s.activity.id].kind === 'die';
      if (die && s.activity.open && !s.full && s.rolls.length < throws) {
        later({ t: 'roll', poll: s.activity.id, nth: s.rolls.length }, 500 + Math.random() * 2000);
      }
      if (s.activity.kind === 'poll' && !die && s.activity.open && s.vote === null && voted !== s.activity.id) {
        voted = s.activity.id;
        later({ t: 'vote', poll: voted, choice: Math.floor(Math.random() * choiceCount(voted)) }, 500 + Math.random() * 5000);
      }
      if (!sent && s.activity.kind === 'test' && s.activity.open) {
        sent = true;
        later({ t: 'submit', answers: Array.from({ length: 5 }, () => Math.floor(Math.random() * 4)) }, 1000 + Math.random() * 4000);
      }
    };
  };
  connect();
}

for (let i = 0; i < count; i++) setTimeout(phone, Math.random() * 6000);
setInterval(() => {}, 1000); // bağlantılar açık kalsın; Ctrl+C ile kapanır
