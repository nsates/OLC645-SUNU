import { Quaternion, Vector3 } from 'three';
import type { View } from '../core/rig';
import { SCORES, SHEET_COUNT, sheetsWithScore } from '../math/probability';

/**
 * 0-5 doğru için altı yığın. Sahne 10 ve 11 aynı yerleşimi ve aynı düşey ölçeği kullanır:
 * bütün sınıfın yığını da 1024 kâğıdın yığını da toplamda TOTAL_HEIGHT kadar yüksektir,
 * yani yükseklik her iki sahnede de orandır.
 */
export const SPACING = 1.85;
export const TOTAL_HEIGHT = 16;
/** Yazı sütununu boş bırakıp yığınların tamamını gösteren bakış. */
export const PILES_VIEW: View = { from: [0, 8, 22], look: [0, 2.9, 0], shift: [0.215, 0] };

export const pileX = (k: number): number => (k - (SCORES.length - 1) / 2) * SPACING;
export const theoryHeight = (k: number): number => (sheetsWithScore(k) / SHEET_COUNT) * TOTAL_HEIGHT;

const UP = new Vector3(0, 1, 0);

/** Yığındaki i. kâğıdın elle konmuş gibi hafif dağınık duruşu. */
export function restingPose(k: number, level: number, thickness: number, mess = 1) {
  const a = Math.sin(level * 12.9898 + k * 78.233) * 43758.5453;
  const b = Math.sin(level * 39.346 + k * 11.135) * 24634.6345;
  const ja = a - Math.floor(a) - 0.5;
  const jb = b - Math.floor(b) - 0.5;
  return {
    at: new Vector3(pileX(k) + ja * 0.08 * mess, (level + 0.5) * thickness, jb * 0.08 * mess),
    turn: new Quaternion().setFromAxisAngle(UP, (ja + jb) * 0.07 * mess),
  };
}
