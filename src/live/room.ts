import type { Activity, Person } from './protocol';

/** Gerçek ve simüle odanın ortak yüzü. Sahneler hangisiyle konuştuğunu bilmez. */
export interface RoomSource {
  readonly people: readonly Person[];
  setActivity(activity: Activity): void;
  reset(): void;
  onChange(listener: () => void): void;
  dispose(): void;
}
