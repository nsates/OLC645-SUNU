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

/** Sunumun tamamı. Henüz yapılmamış sahneler haritada soluk görünür, gezinmede atlanır. */
export const PROGRAMME: readonly { no: number; title: string }[] = [
  { no: 1, title: kapak.title },
  { no: 2, title: uzay.title },
  { no: 3, title: olasilik.title },
  { no: 4, title: venn.title },
  { no: 5, title: carpma.title },
  { no: 6, title: permutasyon.title },
  { no: 7, title: kombinasyon.title },
  { no: 8, title: sartli.title },
  { no: 9, title: bagimsiz.title },
  { no: 10, title: dagilim.title },
  { no: 11, title: muhur.title },
  { no: 12, title: 'Sürekli dağılım' },
  { no: 13, title: 'Beklenen değer ve varyans' },
  { no: 14, title: 'Cevap ve çözüm yolu' },
];

export const SCENES: readonly SceneDefinition[] = [kapak, uzay, olasilik, venn, carpma, permutasyon, kombinasyon, sartli, bagimsiz, dagilim, muhur];
