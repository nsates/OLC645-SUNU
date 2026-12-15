import { Euler, Quaternion, Vector3 } from 'three';
import type { View } from '../core/rig';
import { SHEET_COUNT } from '../math/probability';

/**
 * Örnek uzayın tamamı: 1024 kâğıttan, izleyiciyi hafifçe saran duvar. Sahne 5 bu duvarı
 * kurar, sahne 10 aynı duvardan başlar.
 */
const COLUMNS = 41;
const ROWS = Math.ceil(SHEET_COUNT / COLUMNS);
const RADIUS = 24;

export const WALL_SCALE = 0.172;
export const WALL_VIEW: View = { from: [0, 5.2, 24], look: [0, 4.6, 0], shift: [0.208, 0] };

export function wallPose(code: number): { wall: Vector3; wallTurn: Quaternion } {
  const column = (code % COLUMNS) - (COLUMNS - 1) / 2;
  const line = Math.floor(code / COLUMNS) - (ROWS - 1) / 2;
  const angle = column * 0.0134;
  return {
    wall: new Vector3(Math.sin(angle) * RADIUS * 0.92, 4.8 - line * 0.385, RADIUS - Math.cos(angle) * RADIUS),
    wallTurn: new Quaternion().setFromEuler(new Euler(Math.PI / 2, -angle, 0, 'YXZ')),
  };
}
