import { PING, PONG } from './protocol';

export type LinkStatus = 'connecting' | 'online' | 'offline';

/**
 * Kopunca kendiliğinden yeniden bağlanan WebSocket. Telefon ekranı kilitlenip açıldığında
 * beklemeden dener; yanıt vermeyen ama kapanmamış bağlantıları da fark eder.
 */
export class Link {
  status: LinkStatus = 'connecting';
  private ws: WebSocket | null = null;
  private attempts = 0;
  private retry = 0;
  private heartbeat = 0;
  private lastSeen = 0;
  private stopped = false;

  constructor(
    private readonly url: string,
    private readonly on: {
      open: () => void;
      message: (data: unknown) => void;
      status: (s: LinkStatus) => void;
      /** true dönerse yeniden denenmez. */
      closed?: (code: number) => boolean;
    },
  ) {
    document.addEventListener('visibilitychange', this.wake);
    window.addEventListener('online', this.wake);
    this.connect();
  }

  send(msg: object): void {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(msg));
  }

  stop(): void {
    this.stopped = true;
    clearTimeout(this.retry);
    clearInterval(this.heartbeat);
    document.removeEventListener('visibilitychange', this.wake);
    window.removeEventListener('online', this.wake);
    this.ws?.close();
  }

  private connect(): void {
    if (this.stopped) return;
    const ws = new WebSocket(this.url);
    this.ws = ws;
    const timeout = setTimeout(() => ws.close(), 8000);

    ws.onopen = () => {
      clearTimeout(timeout);
      this.attempts = 0;
      this.lastSeen = Date.now();
      this.set('online');
      this.on.open();
      clearInterval(this.heartbeat);
      this.heartbeat = window.setInterval(() => this.beat(ws), 10_000);
    };
    ws.onmessage = (e) => {
      this.lastSeen = Date.now();
      if (typeof e.data !== 'string' || e.data === PONG) return;
      this.on.message(JSON.parse(e.data));
    };
    ws.onclose = (e) => {
      clearTimeout(timeout);
      if (this.ws !== ws) return;
      clearInterval(this.heartbeat);
      this.ws = null;
      this.set('offline');
      if (this.on.closed?.(e.code)) return this.stop();
      const wait = Math.min(500 * 2 ** this.attempts++, 8000) * (0.7 + Math.random() * 0.6);
      this.retry = window.setTimeout(() => this.connect(), wait);
    };
  }

  private beat(ws: WebSocket): void {
    if (Date.now() - this.lastSeen > 25_000) return this.drop(ws);
    if (ws.readyState === WebSocket.OPEN) ws.send(PING);
  }

  /** Ağ sessizce gittiğinde close olayı dakikalarca gelmeyebilir; beklemeden bırak. */
  private drop(ws: WebSocket): void {
    const onclose = ws.onclose;
    ws.onclose = null;
    ws.close();
    onclose?.call(ws, new CloseEvent('close', { code: 1006 }));
  }

  private wake = (): void => {
    if (document.visibilityState !== 'visible' || this.stopped) return;
    const ws = this.ws;
    if (ws?.readyState === WebSocket.OPEN) {
      const before = this.lastSeen;
      ws.send(PING);
      setTimeout(() => {
        if (this.ws === ws && this.lastSeen === before) this.drop(ws);
      }, 3000);
    } else if (!ws) {
      clearTimeout(this.retry);
      this.attempts = 0;
      this.connect();
    }
  };

  private set(s: LinkStatus): void {
    if (s === this.status) return;
    this.status = s;
    this.on.status(s);
  }
}

export const socketUrl = (): string =>
  `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`;
