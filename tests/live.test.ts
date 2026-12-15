// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Activity, PresenterMessage, PresenterState } from '../src/live/protocol';

/** Link yerine geçen sahte bağlantı: gönderilenleri tutar, odadan mesaj gelmiş gibi yapar. */
const sent: PresenterMessage[] = [];
let fromRoom: (m: PresenterState) => void;
let connect: () => void;
vi.mock('../src/live/socket', () => ({
  socketUrl: () => 'ws://test/ws',
  Link: class {
    constructor(_: string, on: { open: () => void; message: (d: unknown) => void }) {
      fromRoom = on.message;
      connect = on.open;
    }
    send(m: PresenterMessage) {
      sent.push(m);
    }
    stop() {}
  },
}));

const { LiveHub } = await import('../src/live/hub');
const poll = (id: 'zar' | 'sira', open = false): Activity => ({ kind: 'poll', id, open });
const room = (activity: Activity, votes: number[]): PresenterState => ({
  t: 'room',
  activity,
  joinUrl: null,
  people: votes.map((vote, i) => ({ seat: i + 1, done: false, vote })),
});

beforeEach(() => {
  sent.length = 0;
  vi.stubGlobal('location', { origin: 'http://test' });
});
afterEach(() => vi.unstubAllGlobals());

it('ilk etkinlik "idle" olsa da odaya bildirilir', () => {
  const hub = new LiveHub('anahtar');
  hub.setActivity({ kind: 'idle' });
  connect();
  expect(sent.filter((m) => m.t === 'activity').at(-1)).toEqual({ t: 'activity', activity: { kind: 'idle' } });
});

it('önceki oylamanın oyları yeni oylamaya sayılmaz', () => {
  const hub = new LiveHub('anahtar');
  hub.setActivity(poll('sira'));
  fromRoom(room(poll('sira'), [0, 1, 1]));
  expect(hub.people.map((p) => p.vote)).toEqual([0, 1, 1]);

  hub.setActivity(poll('zar', true));
  expect(hub.people.every((p) => p.vote === undefined)).toBe(true);
  fromRoom(room(poll('sira'), [0, 1, 1])); // yolda kalmış eski durum
  expect(hub.people.every((p) => p.vote === undefined)).toBe(true);
  const rolls = [[5, 2, 3], [], [0]];
  fromRoom({ t: 'room', activity: poll('zar', true), joinUrl: null, people: rolls.map((r, i) => ({ seat: i + 1, done: false, rolls: r })) });
  expect(hub.people.map((p) => p.rolls)).toEqual(rolls);

  hub.setActivity(poll('sira', true));
  expect(hub.people.every((p) => p.rolls === undefined)).toBe(true);
});
