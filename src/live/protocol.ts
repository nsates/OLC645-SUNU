/**
 * Telefonlar, sunucu ekranı ve Cloudflare odası arasındaki mesajlar.
 * Bu dosya hem tarayıcıda hem worker içinde kullanılır; tarayıcıya özgü bir şey içermez.
 */

import type { Correction } from '../content/corrections';
import type { SceneNote } from '../content/notes';
import { isPollId, type PollId } from '../content/polls';

/** Sınıfın o anda ne yaptığı. Her sahne adımı bir etkinlik bildirir. */
export type Activity =
  | { kind: 'idle' }
  | { kind: 'test'; open: boolean }
  | { kind: 'poll'; id: PollId; open: boolean }
  | { kind: 'reveal' };

/** Sunucu ekranının gördüğü kişi: ad yok, yalnızca katılma sırası. */
export interface Person {
  seat: number;
  done: boolean;
  simulated?: boolean;
  /** Etkin oylamadaki oyu. */
  vote?: number;
  /** Etkin zar oylamasında attığı bütün zarlar, atış sırasıyla. */
  rolls?: number[];
  /** Yalnızca mühür açıldığında dolu gelir. */
  paper?: Paper;
}

export interface Paper {
  answers: number[];
  key: number[];
}

/** Telefondan odaya */
export type PhoneMessage =
  | { t: 'hello'; id: string }
  | { t: 'submit'; answers: number[] }
  | { t: 'vote'; poll: PollId; choice: number }
  /** Sonucu oda belirler. `nth` kaçıncı atış olduğudur (0'dan); yeniden gönderilen atış iki kez sayılmaz. */
  | { t: 'roll'; poll: PollId; nth: number };

/** Sunucu ekranından odaya */
export type PresenterMessage =
  | { t: 'auth'; key: string }
  | { t: 'activity'; activity: Activity }
  | { t: 'reset' };

/** Odadan telefona */
export interface PhoneState {
  t: 'state';
  /** Her sıfırlamada değişir; telefon eski taslağını buna bakarak siler. */
  round: string;
  activity: Activity;
  answers: number[] | null;
  key: number[] | null;
  /** Etkin oylamadaki oyu. */
  vote: number | null;
  /** Zar oylamasında şimdiye kadar attıkları. */
  rolls: number[];
  /** Sınıf birlikte MAX_ROLLS zar attı; yeni zar alınmaz. */
  full: boolean;
}

/** Odadan sunucu ekranına */
export type PresenterState =
  | { t: 'room'; activity: Activity; people: Person[]; joinUrl: string | null }
  | { t: 'denied' };

export const PING = 'ping';
export const PONG = 'pong';
export const CLOSE_DENIED = 4001;

const QUESTIONS = 5;
const OPTIONS = 4;

export function isAnswers(x: unknown): x is number[] {
  return (
    Array.isArray(x) &&
    x.length === QUESTIONS &&
    x.every((a) => Number.isInteger(a) && a >= 0 && a < OPTIONS)
  );
}

export function isActivity(x: unknown): x is Activity {
  if (typeof x !== 'object' || x === null) return false;
  const a = x as { kind?: unknown; open?: unknown; id?: unknown };
  if (a.kind === 'idle' || a.kind === 'reveal') return true;
  if (typeof a.open !== 'boolean') return false;
  return a.kind === 'test' || (a.kind === 'poll' && isPollId(a.id));
}

export const isPhoneId = (x: unknown): x is string =>
  typeof x === 'string' && /^[0-9a-f-]{16,40}$/i.test(x);

/**
 * Her telefonun kendi rastgele anahtarı vardır. Ortak anahtar olsaydı herkesin "C"yi
 * sevdiği bir sınıfta puanlar birbirine bağlanır, histogram kuramdan sapardı.
 */
export function randomKey(): number[] {
  return Array.from(crypto.getRandomValues(new Uint8Array(QUESTIONS)), (b) => b % OPTIONS);
}

/** Aynı oylama mı? Açık ya da kapalı olması fark etmez. */
export const sameTopic = (a: Activity, b: Activity): boolean =>
  a.kind === b.kind && (a.kind !== 'poll' || b.kind !== 'poll' || a.id === b.id);

/** Düzgün zar, 0-5. */
export const rollDie = (): number => crypto.getRandomValues(new Uint32Array(1))[0]! % 6;

/** Sunucunun özel notları. Yayında yalnızca anahtarla, `/notlar` adresinden gelir. */
export interface Script {
  notes: Readonly<Record<number, SceneNote>>;
  corrections: readonly Correction[];
}
