// Oda sınaması: kendi wrangler örneğini geçici bir klasörle açar, 60 telefonla dener, kapatır.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MAX_ROLLS } from '../src/content/polls.ts';

const PORT = 8799;
const KEY = randomUUID();
const N = 60;
const state = mkdtempSync(join(tmpdir(), 'oda-'));
const server = spawn(
  process.execPath,
  ['node_modules/wrangler/bin/wrangler.js', 'dev', '--ip', '127.0.0.1', '--port', String(PORT), '--inspector-port', '9239', '--persist-to', state, '--var', `PRESENTER_KEY:${KEY}`],
  { stdio: ['pipe', 'ignore', 'ignore'] },
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(check, what, ms = 8000) {
  for (const end = Date.now() + ms; Date.now() < end; await sleep(20)) if (check()) return;
  assert.fail(`Beklenen olmadı: ${what}`);
}

class Client {
  messages = [];
  code = null;
  constructor() {
    this.ws = new WebSocket(`ws://127.0.0.1:${PORT}/ws`);
    this.ws.onmessage = (e) => e.data !== 'pong' && this.messages.push(JSON.parse(e.data));
    this.ws.onclose = (e) => (this.code = e.code);
    this.ready = new Promise((ok, no) => ((this.ws.onopen = ok), (this.ws.onerror = no)));
  }
  get last() {
    return this.messages.at(-1);
  }
  async say(m) {
    await this.ready;
    this.ws.send(typeof m === 'string' ? m : JSON.stringify(m));
  }
}
async function phone(id = randomUUID()) {
  const c = new Client();
  c.id = id;
  await c.say({ t: 'hello', id });
  return c;
}
const guess = () => Array.from({ length: 5 }, () => Math.floor(Math.random() * 4));
const done = (p) => p.last.people.filter((x) => x.done).length;
const ok = (text) => console.log(`  ✓ ${text}`);

try {
  for (let i = 0; ; i++) {
    if (await fetch(`http://127.0.0.1:${PORT}/ws`).then((r) => r.status === 426, () => false)) break;
    assert(i < 100, 'wrangler açılmadı');
    await sleep(300);
  }

  const boss = new Client();
  await boss.say({ t: 'auth', key: KEY });
  await until(() => boss.last?.t === 'room', 'sunucu kabul edildi');

  // Anahtarsız denemeler
  const thief = new Client();
  await thief.say({ t: 'auth', key: 'tahmin' });
  await until(() => thief.code !== null, 'yanlış anahtar kapatıldı');
  assert.equal(thief.messages[0].t, 'denied');
  assert.equal(thief.code, 4001);
  ok('yanlış anahtar reddedildi');

  const notes = (headers) => fetch(`http://127.0.0.1:${PORT}/notlar`, { headers });
  for (const headers of [{}, { authorization: 'Bearer tahmin' }]) assert.equal((await notes(headers)).status, 403);
  const script = await notes({ authorization: `Bearer ${KEY}` }).then((r) => r.json());
  assert.equal(Object.keys(script.notes).length, 14);
  assert(script.corrections.length > 0);
  ok('notlar yalnızca anahtarla geldi');

  const phones = await Promise.all(Array.from({ length: N }, () => phone()));
  await until(() => boss.last.people.length === N, '60 kişi katıldı');
  assert.equal(new Set(boss.last.people.map((p) => p.seat)).size, N);
  ok('60 telefon ayrı ayrı kaydedildi');

  await phones[0].say({ t: 'activity', activity: { kind: 'reveal' } });
  await phones[0].say({ t: 'reset' });
  await phones[0].say({ t: 'submit', answers: guess() });
  await sleep(300);
  assert.equal(phones[0].last.activity.kind, 'idle');
  assert.equal(boss.last.people.length, N);
  assert.equal(done(boss), 0);
  ok('telefon sahne değiştiremez, odayı sıfırlayamaz, sınav açılmadan teslim edemez');

  await boss.say({ t: 'activity', activity: { kind: 'test', open: true } });
  await until(() => phones.every((p) => p.last.activity.open), 'sınav bütün telefonlarda açıldı');
  const papers = phones.map(guess);
  await Promise.all(phones.map((p, i) => p.say({ t: 'submit', answers: papers[i] })));
  await Promise.all(phones.map((p) => p.say({ t: 'submit', answers: guess() })));
  for (const bad of [[0, 1, 2, 3], [0, 1, 2, 3, 4], 'AAAAA', null]) await phones[1].say({ t: 'submit', answers: bad });
  await phones[1].say('{bozuk');
  await until(() => done(boss) === N, '60 kâğıt teslim edildi');
  await sleep(300);
  assert.equal(boss.last.people.length, N);
  phones.forEach((p, i) => assert.deepEqual(p.last.answers, papers[i]));
  ok('60 kâğıt birer kez sayıldı, ikinci teslim ve bozuk mesaj yok sayıldı');

  assert(phones.every((p) => p.messages.every((m) => m.key === null)));
  assert(boss.messages.every((m) => m.people.every((x) => !x.paper)));
  ok('mühür açılmadan anahtar da puan da kimseye gitmedi');

  phones[2].ws.close();
  const back = await phone(phones[2].id);
  await until(() => back.last, 'telefon geri döndü');
  assert.deepEqual(back.last.answers, papers[2]);
  assert.equal(boss.last.people.length, N);
  ok('kopup dönen telefon aynı kâğıda döndü, iki kez sayılmadı');

  await boss.say({ t: 'activity', activity: { kind: 'test', open: false } });
  const late = await phone();
  await late.say({ t: 'submit', answers: guess() });
  await until(() => boss.last.people.length === N + 1, 'geç kalan katıldı');
  await sleep(200);
  assert.equal(done(boss), N);
  ok('kapanan sınava geç kalan teslim edemedi');

  await boss.say({ t: 'activity', activity: { kind: 'reveal' } });
  await until(() => phones.slice(3).every((p) => p.last.key?.length === 5), 'anahtarlar telefonlara gitti');
  await until(() => boss.last.people.filter((x) => x.paper).length === N, 'kâğıtlar sunucuya gitti');
  assert(new Set(phones.slice(3).map((p) => p.last.key.join(''))).size > 40);
  ok('mühür açılınca herkes kendi anahtarını aldı');

  // Oylamalar
  const voters = phones.slice(3);
  const votes = () => boss.last.people.map((p) => p.vote).filter((v) => v !== undefined);
  const open = async (id, isOpen = true) => {
    await boss.say({ t: 'activity', activity: { kind: 'poll', id, open: isOpen } });
    await until(() => voters.every((p) => p.last.activity.id === id && p.last.activity.open === isOpen), `${id} oylaması`);
  };
  await open('sira');
  assert(voters.every((p) => p.last.vote === null));
  await Promise.all(voters.map((p) => p.say({ t: 'vote', poll: 'sira', choice: 0 })));
  await Promise.all(voters.map((p) => p.say({ t: 'vote', poll: 'sira', choice: 1 })));
  for (const choice of [2, -1, 0.5, '0', undefined]) await voters[0].say({ t: 'vote', poll: 'sira', choice });
  await voters[0].say({ t: 'vote', poll: 'sart', choice: 2 });
  await until(() => votes().length === voters.length && votes().every((v) => v === 1), 'oylar geldi');
  await sleep(200);
  assert.equal(votes().length, voters.length);
  assert(votes().every((v) => v === 1));
  ok('oy değiştirildi ama bir kez sayıldı, geçersiz oylar yok sayıldı');

  await open('sira', false);
  await voters[0].say({ t: 'vote', poll: 'sira', choice: 0 });
  await sleep(200);
  assert.equal(voters[0].last.vote, 1);
  ok('kapanan oylamada oy değişmedi');

  await open('zar');
  assert.deepEqual(boss.last.activity, { kind: 'poll', id: 'zar', open: true });
  const rolls = () => boss.last.people.flatMap((p) => p.rolls ?? []);
  assert.equal(votes().length + rolls().length, 0);
  const THROWS = 4;
  for (let nth = 0; nth < THROWS; nth++) {
    // Her atış iki kez gönderilir: bağlantısı kopan telefonun yeniden denemesi gibi.
    await Promise.all(voters.flatMap((p) => [0, 1].map(() => p.say({ t: 'roll', poll: 'zar', nth }))));
    await until(() => voters.every((p) => p.last.rolls.length === nth + 1), `${nth + 1}. atış`);
  }
  for (const nth of [0, 99, -1, '4', null]) await voters[0].say({ t: 'roll', poll: 'zar', nth });
  await voters[0].say({ t: 'roll', poll: 'sira', nth: THROWS });
  await voters[0].say({ t: 'vote', poll: 'zar', choice: 5 });
  await sleep(200);
  assert.equal(rolls().length, voters.length * THROWS);
  assert.equal(votes().length, 0);
  assert(rolls().every((v) => Number.isInteger(v) && v >= 0 && v < 6) && new Set(rolls()).size === 6);
  ok('herkes dört zar attı, hepsi eklendi; yinelenen ve geçersiz atışlar sayılmadı');

  voters[0].ws.close();
  voters[0] = await phone(voters[0].id);
  await until(() => voters[0].last, 'zar atan telefon geri döndü');
  assert.equal(voters[0].last.rolls.length, THROWS);
  await open('zar', false);
  await voters[0].say({ t: 'roll', poll: 'zar', nth: THROWS });
  await sleep(200);
  assert.equal(voters[0].last.rolls.length, THROWS);
  ok('kopup dönen telefonun zarları yerinde, kapanan oylamada zar atılamadı');

  await open('zar');
  const left = MAX_ROLLS - rolls().length;
  for (let i = 0; i < left + 5; i++) await voters[1].say({ t: 'roll', poll: 'zar', nth: THROWS + i });
  await until(() => voters.every((p) => p.last.full), 'masa doldu', 30000);
  await sleep(200);
  assert.equal(rolls().length, MAX_ROLLS);
  ok(`masa ${MAX_ROLLS} zarda doldu, fazlası alınmadı`);
  await open('sira', false);
  assert.equal(voters[0].last.vote, 1);
  ok('önceki oylamaya dönünce oylar yerinde');

  const round = voters[1].last.round;
  await boss.say({ t: 'reset' });
  await until(() => voters[1].last.round !== round && voters[1].last.answers === null, 'sıfırlandı');
  await until(() => done(boss) === 0, 'cevaplar silindi');
  // phones[2] kapandı, yerine back geldi; ayrıca geç kalan var.
  await until(() => boss.last.people.length === N + 1, 'bağlı telefonlar yeni tura alındı');
  ok('sıfırlama cevapları sildi, bağlı telefonlar sınıfta kaldı');
  console.log('\nOda sınaması geçti.');
} finally {
  server.kill();
  await sleep(800);
  rmSync(state, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
process.exit(process.exitCode ?? 0);
