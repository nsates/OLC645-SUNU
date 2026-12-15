import { CLOSE_DENIED, sameTopic, type Activity, type Person, type PresenterMessage, type PresenterState } from './protocol';
import type { RoomSource } from './room';
import { Link, socketUrl } from './socket';

export type CloudStatus = 'connecting' | 'online' | 'offline' | 'denied';

const withoutVote = ({ vote: _, rolls: __, ...person }: Person): Person => person;

/** Sunucu ekranının gerçek telefonlara bağlantısı. */
export class CloudflareRoom implements RoomSource {
  people: Person[] = [];
  status: CloudStatus = 'connecting';
  joinUrl = location.origin;
  private activity: Activity | null = null;
  private listener: () => void = () => {};
  private readonly link: Link;

  constructor(key: string) {
    this.link = new Link(socketUrl(), {
      open: () => {
        this.say({ t: 'auth', key });
        if (this.activity) this.say({ t: 'activity', activity: this.activity });
      },
      message: (data) => this.receive(data as PresenterState),
      status: (s) => {
        if (this.status === 'denied') return;
        // "online" ancak anahtar kabul edilip oda durumu geldiğinde geçerlidir.
        if (s !== 'online') this.update(s);
      },
      closed: (code) => code === CLOSE_DENIED,
    });
  }

  setActivity(activity: Activity): void {
    if (this.activity && !sameTopic(this.activity, activity)) this.people = this.people.map(withoutVote);
    this.activity = activity;
    this.say({ t: 'activity', activity });
  }

  reset(): void {
    this.say({ t: 'reset' });
  }

  onChange(listener: () => void): void {
    this.listener = listener;
  }

  dispose(): void {
    this.link.stop();
  }

  private receive(msg: PresenterState): void {
    if (msg.t === 'denied') return this.update('denied');
    // Etkinlik yeni değiştiyse odadan hâlâ önceki oylamanın oyları gelebilir; onları sayma.
    const current = this.activity === null || sameTopic(this.activity, msg.activity);
    this.people = current ? msg.people : msg.people.map(withoutVote);
    if (msg.joinUrl) this.joinUrl = msg.joinUrl;
    this.update('online');
  }

  private update(status: CloudStatus): void {
    this.status = status;
    this.listener();
  }

  private say(msg: PresenterMessage): void {
    this.link.send(msg);
  }
}
