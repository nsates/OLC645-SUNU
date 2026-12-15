import { DurableObject } from 'cloudflare:workers';
import {
  CLOSE_DENIED,
  PING,
  PONG,
  isActivity,
  isAnswers,
  isPhoneId,
  randomKey,
  rollDie,
  type Activity,
  type Person,
  type PhoneState,
  type PresenterState,
} from '../src/live/protocol';
import { choiceCount, MAX_ROLLS, POLLS, type PollId } from '../src/content/polls';
import type { Env } from './index';

interface Participant {
  seat: number;
  key: number[];
  answers: number[] | null;
  votes: Partial<Record<PollId, number>>;
  rolls: number[];
}

type Socket = { role: 'guest' } | { role: 'phone'; id: string } | { role: 'presenter' };

const MAX_PARTICIPANTS = 300;
const MAX_MESSAGE = 1024;
const PREFIX = 'p:';

/**
 * Sınıfın tek odası. Bağlantılar uykuya dayanıklıdır (hibernation): bellek silinse de
 * katılanlar, cevaplar ve etkinlik depodan geri yüklenir.
 */
export class Room extends DurableObject<Env> {
  private participants = new Map<string, Participant>();
  private activity: Activity = { kind: 'idle' };
  private round = '';

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(PING, PONG));
    void ctx.blockConcurrencyWhile(async () => {
      const stored = await ctx.storage.list<Participant>({ prefix: PREFIX });
      for (const [k, p] of stored) this.participants.set(k.slice(PREFIX.length), { ...p, votes: p.votes ?? {}, rolls: p.rolls ?? [] });
      this.activity = (await ctx.storage.get<Activity>('activity')) ?? { kind: 'idle' };
      this.round = (await ctx.storage.get<string>('round')) ?? this.newRound();
    });
  }

  override async fetch(): Promise<Response> {
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server);
    this.tag(server, { role: 'guest' });
    return new Response(null, { status: 101, webSocket: client });
  }

  override async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    if (typeof raw !== 'string' || raw.length > MAX_MESSAGE) return;
    let msg: Record<string, unknown>;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null) return;
      msg = parsed as Record<string, unknown>;
    } catch {
      return;
    }

    const who = this.who(ws);
    if (msg.t === 'auth') return this.authenticate(ws, msg.key);
    if (msg.t === 'hello' && who.role !== 'presenter') return this.join(ws, msg.id);
    if (msg.t === 'submit' && who.role === 'phone') return this.submit(ws, who.id, msg.answers);
    if (msg.t === 'vote' && who.role === 'phone') return this.vote(ws, who.id, msg.poll, msg.choice);
    if (msg.t === 'roll' && who.role === 'phone') return this.roll(ws, who.id, msg.poll, msg.nth);

    // Bundan sonrası yalnızca anahtarı doğrulanmış sunucu içindir.
    if (who.role !== 'presenter') return;
    if (msg.t === 'activity' && isActivity(msg.activity)) return this.setActivity(msg.activity);
    if (msg.t === 'reset') return this.reset();
  }

  override async webSocketClose(ws: WebSocket, code: number): Promise<void> {
    // 1005 ve 1006 ağdan gelen kodlardır, geri gönderilemez.
    ws.close(code === 1005 || code === 1006 ? 1000 : code);
  }

  /* ---------- Telefonlar ---------- */

  private join(ws: WebSocket, id: unknown): void {
    if (!isPhoneId(id)) return;
    if (!this.participants.has(id)) {
      if (this.participants.size >= MAX_PARTICIPANTS) return;
      this.enrol(id);
      this.tellPresenters();
    }
    this.tag(ws, { role: 'phone', id });
    this.tellPhone(ws, id);
  }

  private enrol(id: string): void {
    this.save(id, { seat: this.participants.size + 1, key: randomKey(), answers: null, votes: {}, rolls: [] });
  }

  /** Aynı kâğıt iki kez gelirse ilki geçerlidir; telefon koptuktan sonra yeniden gönderebilir. */
  private submit(ws: WebSocket, id: string, answers: unknown): void {
    const p = this.participants.get(id);
    if (!p || !isAnswers(answers)) return;
    if (p.answers === null && this.activity.kind === 'test' && this.activity.open) {
      this.save(id, { ...p, answers });
      this.tellPresenters();
    }
    this.tellPhone(ws, id);
  }

  /** Oylama açıkken oy değiştirilebilir, son oy geçerlidir. */
  private vote(ws: WebSocket, id: string, poll: unknown, choice: unknown): void {
    const p = this.participants.get(id);
    const { activity } = this;
    // Oylama kimliği mesajda da gelir: geç kalan bir oy sonraki soruya yazılmasın.
    if (p && activity.kind === 'poll' && activity.open && activity.id === poll && POLLS[activity.id].kind === 'choice') {
      const before = p.votes[activity.id];
      if (typeof choice === 'number' && Number.isInteger(choice) && choice >= 0 && choice < choiceCount(activity.id) && choice !== before) {
        this.save(id, { ...p, votes: { ...p.votes, [activity.id]: choice } });
        this.tellPresenters();
      }
    }
    this.tellPhone(ws, id);
  }

  /** Herkes istediği kadar atar. Sırası tutmayan atış, yolda iki kez gelmiş bir mesajdır. */
  private roll(ws: WebSocket, id: string, poll: unknown, nth: unknown): void {
    const p = this.participants.get(id);
    if (p && this.rolling && this.activity.kind === 'poll' && this.activity.open && this.activity.id === poll && nth === p.rolls.length && !this.full) {
      this.save(id, { ...p, rolls: [...p.rolls, rollDie()] });
      this.tellPresenters();
      if (this.full) return this.tellPhones();
    }
    this.tellPhone(ws, id);
  }

  private get rolling(): boolean {
    return this.activity.kind === 'poll' && POLLS[this.activity.id].kind === 'die';
  }

  private get full(): boolean {
    let total = 0;
    for (const p of this.participants.values()) total += p.rolls.length;
    return total >= MAX_ROLLS;
  }

  private voteOf(p: Participant | undefined): number | undefined {
    return this.activity.kind === 'poll' ? p?.votes[this.activity.id] : undefined;
  }

  private tellPhone(ws: WebSocket, id: string): void {
    const p = this.participants.get(id);
    const state: PhoneState = {
      t: 'state',
      round: this.round,
      activity: this.activity,
      answers: p?.answers ?? null,
      // Anahtar, mühür açılmadan telefona hiç gitmez.
      key: this.activity.kind === 'reveal' && p?.answers ? p.key : null,
      vote: this.voteOf(p) ?? null,
      rolls: this.rolling ? (p?.rolls ?? []) : [],
      full: this.rolling && this.full,
    };
    this.send(ws, state);
  }

  private tellPhones(): void {
    for (const ws of this.ctx.getWebSockets()) {
      const who = this.who(ws);
      if (who.role === 'phone') this.tellPhone(ws, who.id);
    }
  }

  /* ---------- Sunucu ekranı ---------- */

  private async authenticate(ws: WebSocket, key: unknown): Promise<void> {
    const expected = this.env.PRESENTER_KEY;
    if (!expected || typeof key !== 'string' || !(await sameSecret(key, expected))) {
      this.send(ws, { t: 'denied' });
      ws.close(CLOSE_DENIED, 'anahtar geçersiz');
      return;
    }
    this.tag(ws, { role: 'presenter' });
    this.send(ws, this.roomState());
  }

  private setActivity(activity: Activity): void {
    this.activity = activity;
    void this.ctx.storage.put('activity', activity);
    this.tellPhones();
    this.tellPresenters();
  }

  private async reset(): Promise<void> {
    await this.ctx.storage.deleteAll();
    void this.ctx.storage.put('activity', this.activity);
    this.participants.clear();
    this.newRound();
    // Bağlı telefonlar yeni turda da sınıftadır; cevapsız olarak yeniden kaydedilir.
    for (const ws of this.ctx.getWebSockets()) {
      const who = this.who(ws);
      if (who.role === 'phone' && !this.participants.has(who.id)) this.enrol(who.id);
    }
    this.tellPhones();
    this.tellPresenters();
  }

  private roomState(): PresenterState {
    const open = this.activity.kind === 'reveal';
    const people: Person[] = [...this.participants.values()]
      .sort((a, b) => a.seat - b.seat)
      .map((p) => ({
        seat: p.seat,
        done: p.answers !== null,
        ...(this.voteOf(p) !== undefined ? { vote: this.voteOf(p) } : {}),
        ...(this.rolling ? { rolls: p.rolls } : {}),
        ...(open && p.answers ? { paper: { answers: p.answers, key: p.key } } : {}),
      }));
    return { t: 'room', activity: this.activity, people, joinUrl: this.env.JOIN_URL ?? null };
  }

  private tellPresenters(): void {
    const state = this.roomState();
    for (const ws of this.ctx.getWebSockets()) {
      if (this.who(ws).role === 'presenter') this.send(ws, state);
    }
  }

  /* ---------- Yardımcılar ---------- */

  private save(id: string, p: Participant): void {
    this.participants.set(id, p);
    void this.ctx.storage.put(PREFIX + id, p);
  }

  private newRound(): string {
    this.round = crypto.randomUUID();
    void this.ctx.storage.put('round', this.round);
    return this.round;
  }

  private tag = (ws: WebSocket, s: Socket): void => ws.serializeAttachment(s);
  private who = (ws: WebSocket): Socket => (ws.deserializeAttachment() as Socket | null) ?? { role: 'guest' };

  private send(ws: WebSocket, msg: PhoneState | PresenterState): void {
    try {
      ws.send(JSON.stringify(msg));
    } catch {
      // Kapanmakta olan bağlantı; telefon geri gelince durumu yeniden ister.
    }
  }
}

export async function sameSecret(a: string, b: string): Promise<boolean> {
  const digest = (s: string) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  return crypto.subtle.timingSafeEqual(x, y);
}
