// Sahte telefonlar: yerel odaya N istemci bağlar; sınavı teslim eder, oylamalara katılır.
// Kullanım: npm run telefonlar -- [sayı] [adres]
import { randomUUID } from 'node:crypto';
import { choiceCount } from '../src/content/polls.ts';

const count = Number(process.argv[2] ?? 30);
const url = process.argv[3] ?? 'ws://127.0.0.1:8787/ws';
let sealed = 0;

for (let i = 0; i < count; i++) {
  setTimeout(() => {
    const ws = new WebSocket(url);
    let sent = false;
    ws.onopen = () => ws.send(JSON.stringify({ t: 'hello', id: randomUUID() }));
    ws.onmessage = ({ data }) => {
      const s = JSON.parse(data);
      if (s.answers && !ws.counted) {
        ws.counted = true;
        console.log(`teslim: ${++sealed}/${count}`);
      }
      if (s.activity.kind === 'poll' && s.activity.open && s.vote === null && ws.voted !== s.activity.id) {
        ws.voted = s.activity.id;
        const vote = { t: 'vote', poll: s.activity.id, choice: Math.floor(Math.random() * choiceCount(s.activity.id)) };
        setTimeout(() => ws.send(JSON.stringify(vote)), 500 + Math.random() * 5000);
      }
      if (!sent && s.activity.kind === 'test' && s.activity.open) {
        sent = true;
        const answers = Array.from({ length: 5 }, () => Math.floor(Math.random() * 4));
        setTimeout(() => ws.send(JSON.stringify({ t: 'submit', answers })), 1000 + Math.random() * 4000);
      }
    };
  }, Math.random() * 6000);
}
setInterval(() => {}, 1000); // bağlantılar açık kalsın; Ctrl+C ile kapanır
