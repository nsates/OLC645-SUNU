import { CloudflareRoom } from './cloudflare';
import type { Activity, Person } from './protocol';
import { SimulatedRoom } from './simulated';

export type LiveStatus = 'connecting' | 'online' | 'offline' | 'denied' | 'simulated';

const FALLBACK_CLASS_SIZE = 24;

/**
 * Sahnelerin konuştuğu tek nokta. Normalde gerçek telefonları gösterir; tek tuşla
 * simülasyona geçer. Az telefon varsa gerçeklerin yanına simüle öğrenci eklenebilir.
 */
export class LiveHub {
  private readonly cloud: CloudflareRoom | null;
  /** Bağlantı yerine geçen sınıf. İlk kez gerektiğinde kurulur. */
  private fallback: SimulatedRoom | null = null;
  /** Gerçek telefonların yanına elle eklenenler. */
  private readonly extras = new SimulatedRoom();
  /** Sayfa yenilendiğinde oda eski etkinlikte kalmış olabilir; ilk bildirim hep gönderilir. */
  private activity: Activity | null = null;
  private listeners = new Set<() => void>();
  simulated: boolean;

  constructor(presenterKey: string | null) {
    this.cloud = presenterKey ? new CloudflareRoom(presenterKey) : null;
    this.cloud?.onChange(this.emit);
    this.extras.onChange(this.emit);
    this.simulated = this.cloud === null;
    if (this.simulated) this.ensureFallback();
  }

  get status(): LiveStatus {
    return this.simulated || !this.cloud ? 'simulated' : this.cloud.status;
  }

  /** Katılım sırasına göre; gerçekler önce. */
  get people(): readonly Person[] {
    const base = this.simulated ? (this.fallback?.people ?? []) : (this.cloud?.people ?? []);
    return [...base, ...this.extras.people];
  }

  get joinUrl(): string | null {
    return this.cloud?.joinUrl ?? null;
  }

  /** Sunucu yetkisi: anahtarla açılmış ve reddedilmemiş, ya da çevrimdışı kopya. */
  get canPresent(): boolean {
    return this.cloud ? this.cloud.status !== 'denied' : location.protocol === 'file:';
  }

  get canGoLive(): boolean {
    return this.cloud !== null;
  }

  toggleSimulation(): void {
    if (this.simulated && !this.cloud) return;
    this.simulated = !this.simulated;
    if (this.simulated) this.ensureFallback();
    this.emit();
  }

  addSimulated(count: number): void {
    this.extras.add(count);
  }

  setActivity(activity: Activity): void {
    if (JSON.stringify(activity) === JSON.stringify(this.activity)) return;
    this.activity = activity;
    this.cloud?.setActivity(activity);
    this.fallback?.setActivity(activity);
    this.extras.setActivity(activity);
  }

  reset(): void {
    this.cloud?.reset();
    this.fallback?.reset();
    this.extras.reset();
    this.emit();
  }

  onChange(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private ensureFallback(): void {
    if (this.fallback) return;
    this.fallback = new SimulatedRoom(FALLBACK_CLASS_SIZE);
    this.fallback.onChange(this.emit);
    if (this.activity) this.fallback.setActivity(this.activity);
  }

  private emit = (): void => this.listeners.forEach((l) => l());
}
