import { POLLS, type Poll, type PollId } from '../content/polls';
import { randomKey, rollDie, type Activity, type Person } from './protocol';
import type { RoomSource } from './room';

interface SimStudent {
  seat: number;
  key: number[];
  answers: number[];
  joined: boolean;
  done: boolean;
  votes: Partial<Record<PollId, number>>;
  rolls: number[];
  /** Kaç zar atacağı */
  eager: number;
}

/** İnsanlar rastgele işaretlerken ortadaki seçenekleri kayırır; simülasyon da öyle yapar. */
const HABIT = [0.18, 0.27, 0.34, 0.21];

function pick(weights: readonly number[]): number {
  let r = Math.random();
  for (let i = 0; i < weights.length; i++) if ((r -= weights[i]!) < 0) return i;
  return weights.length - 1;
}

/** İnternetsiz çalışan oda: öğrenciler zamanla katılır, işaretler ve teslim eder. */
export class SimulatedRoom implements RoomSource {
  private students: SimStudent[] = [];
  private activity: Activity = { kind: 'idle' };
  private timers = new Set<number>();
  private listener: () => void = () => {};

  constructor(initial = 0) {
    if (initial > 0) this.add(initial);
  }

  get people(): Person[] {
    const { activity } = this;
    const open = activity.kind === 'reveal';
    const voteOf = (s: SimStudent): number | undefined => (activity.kind === 'poll' ? s.votes[activity.id] : undefined);
    return this.students
      .filter((s) => s.joined)
      .map((s) => ({
        seat: s.seat,
        done: s.done,
        simulated: true,
        ...(voteOf(s) !== undefined ? { vote: voteOf(s) } : {}),
        ...(activity.kind === 'poll' && POLLS[activity.id].kind === 'die' ? { rolls: [...s.rolls] } : {}),
        ...(open && s.done ? { paper: { answers: s.answers, key: s.key } } : {}),
      }));
  }

  add(count: number): void {
    const fresh = Array.from({ length: count }, (_, i): SimStudent => ({
      seat: this.students.length + i + 1,
      key: randomKey(),
      answers: Array.from({ length: 5 }, () => pick(HABIT)),
      joined: false,
      done: false,
      votes: {},
      rolls: [],
      eager: 1 + Math.floor(Math.random() * 5),
    }));
    this.students.push(...fresh);
    this.schedule();
  }

  setActivity(activity: Activity): void {
    this.activity = activity;
    this.schedule();
    this.listener();
  }

  reset(): void {
    const n = this.students.length;
    this.clearTimers();
    this.students = [];
    if (n > 0) this.add(n);
    this.listener();
  }

  onChange(listener: () => void): void {
    this.listener = listener;
  }

  dispose(): void {
    this.clearTimers();
  }

  private schedule(): void {
    this.clearTimers();
    const { activity } = this;
    if (activity.kind === 'idle') return;
    if (activity.kind === 'poll') return this.schedulePoll(activity.id, activity.open);
    if (activity.kind === 'reveal' || !activity.open) {
      // Sınav kapandı ya da sahne atlandı: geride kalan kâğıt bırakma.
      for (const s of this.students) s.joined = s.done = true;
      this.listener();
      return;
    }
    const pending = this.students.filter((s) => !s.done);
    for (const s of pending) {
      const arrive = s.joined ? 0 : 200 + Math.random() * Math.min(9000, pending.length * 420);
      if (!s.joined) this.later(arrive, () => (s.joined = true));
      this.later(arrive + 2500 + Math.random() * 6000, () => (s.done = true));
    }
  }

  private schedulePoll(id: PollId, open: boolean): void {
    const poll: Poll = POLLS[id];
    for (const s of this.students) {
      s.joined = true;
      const start = 600 + Math.random() * 6000;
      if (poll.kind === 'die') {
        for (let i = s.rolls.length, wait = start; i < s.eager; i++, wait += 900 + Math.random() * 900) {
          if (open) this.later(wait, () => s.rolls.push(rollDie()));
          else s.rolls.push(rollDie());
        }
      } else if (s.votes[id] === undefined) {
        if (open) this.later(start, () => (s.votes[id] = pick(poll.habit)));
        else s.votes[id] = pick(poll.habit);
      }
    }
    this.listener();
  }

  private later(ms: number, change: () => void): void {
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      change();
      this.listener();
    }, ms);
    this.timers.add(id);
  }

  private clearTimers(): void {
    this.timers.forEach((id) => clearTimeout(id));
    this.timers.clear();
  }
}
