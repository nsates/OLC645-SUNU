import type { SceneDefinition } from '../core/scene';
import { kapak } from './01-kapak';
import { uzay } from './02-uzay';
import { olasilik } from './03-olasilik';
import { venn } from './04-venn';
import { carpma } from './05-carpma';
import { permutasyon } from './06-permutasyon';
import { kombinasyon } from './07-kombinasyon';
import { sartli } from './08-sartli';
import { bagimsiz } from './09-bagimsiz';
import { dagilim } from './10-dagilim';
import { muhur } from './11-muhur';
import { surekli } from './12-surekli';
import { beklenen } from './13-beklenen';
import { cevap } from './14-cevap';

export const SCENES: readonly SceneDefinition[] = [
  kapak,
  uzay,
  olasilik,
  venn,
  carpma,
  permutasyon,
  kombinasyon,
  sartli,
  bagimsiz,
  dagilim,
  muhur,
  surekli,
  beklenen,
  cevap,
];
