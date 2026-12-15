import { describe, expect, it } from 'vitest';
import { CORRECTIONS } from '../src/content/corrections';
import { NOTES, plannedSeconds } from '../src/content/notes';
import * as P from '../src/math/probability';
import { SCENES } from '../src/scenes';

describe('notlar', () => {
  it('her sahnenin her adımı için not var', () => {
    expect(SCENES.map((s) => s.no)).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
    for (const s of SCENES) {
      expect(NOTES[s.no]?.steps.length, `sahne ${s.no}`).toBe(s.steps);
      expect(NOTES[s.no]!.questions.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('plan 32 dakika ve sırayla ilerliyor', () => {
    expect(plannedSeconds(NOTES, Infinity, 0)).toBe(32 * 60);
    expect(plannedSeconds(NOTES, 1, 0)).toBe(0);
    expect(plannedSeconds(NOTES, 2, 0)).toBe(180);
    const all = SCENES.flatMap((s) => Array.from({ length: s.steps }, (_, i) => plannedSeconds(NOTES, s.no, i)));
    expect(all).toEqual([...all].sort((a, b) => a - b));
  });

  it('düzeltmeler var olan sahnelere bağlı', () => {
    for (const c of CORRECTIONS) for (const no of c.scenes) expect(NOTES[no]).toBeDefined();
  });
});

describe('cevaplarda geçen sayılar', () => {
  const round = (x: number, d: number): number => Number(x.toFixed(d));
  it('olasılıklar', () => {
    expect(P.chanceToPass(5, 5, 3)).toEqual({ n: 181, d: 3125 });
    expect(round(181 / 3125, 2)).toBe(0.06);
    expect(P.chanceToPass(5, 4, 4)).toEqual({ n: 16, d: 1024 });
    expect(P.chanceToPass(5, 4, 1)).toEqual({ n: 781, d: 1024 });
    expect(round(781 / 1024, 2)).toBe(0.76);
    expect(round((3 / 4) ** 4, 2)).toBe(0.32);
    expect(round((1 - P.value(P.passProbability)) ** 25, 3)).toBe(0.065);
    expect(1024 - P.passProbability.n).toBe(918);
    expect(round(2 / 82, 2)).toBe(0.02);
    expect(round(Math.sqrt(0.9375), 2)).toBe(0.97);
  });
  it('düzeltme listesi', () => {
    expect([1, 2, 3, 4, 5, 6].map((x) => (x - 3.5) ** 2).reduce((a, b) => a + b)).toBe(17.5);
    expect(round(17.5 / 6, 4)).toBe(2.9167);
    // 1920 atışta oranın standart sapmasının iki katı 0,02’den küçük
    expect(2 * Math.sqrt((1 / 6) * (5 / 6) / 1920)).toBeLessThan(0.02);
  });
});
