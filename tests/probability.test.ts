import { describe, expect, it } from 'vitest';
import { POLLS } from '../src/content/polls';
import * as C from '../src/math/continuous';
import * as P from '../src/math/probability';

const all = Array.from({ length: P.SHEET_COUNT }, (_, c) => P.sheetFromCode(c));

describe('şans sınavı', () => {
  it('örnek uzayda 1024 farklı kâğıt var', () => {
    expect(P.SHEET_COUNT).toBe(1024);
    expect(new Set(all.map((s) => s.join(''))).size).toBe(1024);
    all.forEach((s, c) => expect(P.codeFromSheet(s)).toBe(c));
  });

  it('formül, kâğıtların tek tek sayılmasıyla aynı sonucu verir', () => {
    for (const key of [[2, 0, 3, 1, 2], [0, 0, 0, 0, 0], [3, 1, 2, 0, 1]]) {
      expect(P.histogramOf(all.map((s) => P.scoreSheet(s, key)))).toEqual([243, 405, 270, 90, 15, 1]);
    }
    expect(P.SCORES.map(P.sheetsWithScore)).toEqual([243, 405, 270, 90, 15, 1]);
  });

  it('dağılım iki şartı sağlar (8.2, 8.3)', () => {
    P.scoreDistribution.forEach((p) => {
      expect(P.value(p)).toBeGreaterThanOrEqual(0);
      expect(P.value(p)).toBeLessThanOrEqual(1);
    });
    expect(P.sum(P.scoreDistribution)).toEqual({ n: 1024, d: 1024 });
  });

  it('geçme olasılığı 106/1024, yaklaşık %10', () => {
    expect(P.passProbability).toEqual({ n: 106, d: 1024 });
    expect(P.formatPercent(P.value(P.passProbability))).toBe('%10');
    expect(P.formatPercent(P.value(P.passProbability), 1)).toBe('%10,4');
  });

  it('beklenen değer 1,25 ve varyans 0,9375', () => {
    expect(P.expectedValue(P.SCORES, P.scoreDistribution)).toBeCloseTo(1.25, 12);
    expect(P.expectedVariance(P.SCORES, P.scoreDistribution)).toBeCloseTo(0.9375, 12);
  });
});

describe('hesaplama kuralları', () => {
  it('5 otomobil', () => {
    expect(P.factorial(5)).toBe(120);
    expect(P.permutations(5, 3)).toBe(60);
    expect(P.combinations(5, 3)).toBe(10);
  });
  it('kaynaktaki diğer örnekler', () => {
    expect(P.product(6, 6)).toBe(36);
    expect(P.combinations(7, 4)).toBe(35);
    expect(P.combinations(12, 5)).toBe(792);
    expect(P.combinations(10, 7)).toBe(120);
  });
});

describe('listeler formüllerle aynı sayıda', () => {
  const cars = ['I', 'II', 'III', 'IV', 'V'];
  const key = (x: string[]): string => x.map((n) => cars.indexOf(n)).sort().join();
  it('60 farklı sıralama, 10 farklı grup, her grupta 6 sıralama', () => {
    const orders = P.arrangements(cars, 3).map((x) => x.join('-'));
    const groups = P.selections(cars, 3).map(key);
    expect(new Set(orders).size).toBe(60);
    expect(new Set(groups).size).toBe(10);
    for (const g of groups) {
      expect(orders.filter((o) => key(o.split('-')) === g)).toHaveLength(P.factorial(3));
    }
  });
});

describe('bağımsız sorular', () => {
  it('bir örüntünün olasılığı × örüntü sayısı = dağılımdaki olasılık', () => {
    expect(P.pWrong).toEqual({ n: 3, d: 4 });
    expect(P.patternProbability([true, true, true, false, false])).toEqual({ n: 9, d: 1024 });
    for (const k of P.SCORES) {
      const one = P.patternProbability(Array.from({ length: 5 }, (_, i) => i < k));
      expect(P.multiply(P.ratio(P.combinations(5, k), 1), one)).toEqual(P.scoreDistribution[k]);
    }
  });
});

describe('olaylar', () => {
  it('ayrık olaylar ve tümleyen', () => {
    expect(P.intersection(P.DIE_ODD, P.DIE_ABOVE_FIVE).size).toBe(0);
    expect(P.add(P.probabilityOf(P.DIE_ODD, P.DIE), P.probabilityOf(P.DIE_ABOVE_FIVE, P.DIE))).toEqual({ n: 4, d: 6 });
    expect([...P.complement(P.DIE_ODD, P.DIE)]).toEqual([2, 4, 6]);
  });
  it('tek sayı veya 2’den büyük: 5/6', () => {
    const pA = P.probabilityOf(P.DIE_ODD, P.DIE);
    const pB = P.probabilityOf(P.DIE_ABOVE_TWO, P.DIE);
    const both = new Set([...P.DIE_ODD].filter((x) => P.DIE_ABOVE_TWO.has(x)));
    const union = new Set([...P.DIE_ODD, ...P.DIE_ABOVE_TWO]);
    expect(P.subtract(P.add(pA, pB), P.probabilityOf(both, P.DIE))).toEqual({ n: 5, d: 6 });
    expect(P.probabilityOf(union, P.DIE)).toEqual({ n: 5, d: 6 });
  });
  it('Tablo 7.2: 7/18 ve 7/9', () => {
    const t = P.tableProbabilities();
    expect(t.total).toBe(100);
    expect(t.pBgivenA).toEqual({ n: 7, d: 18 });
    expect(t.pAgivenB).toEqual({ n: 7, d: 9 });
    expect(P.reduce(P.multiply(t.pBgivenA, t.pA))).toEqual(P.reduce(t.pBoth));
  });
});

describe('beklenen değer ve varyansın sahnedeki ayrıntıları', () => {
  it('varyans terimleri 0,9375 eder', () => {
    const terms = P.varianceTerms(P.SCORES, P.scoreDistribution);
    expect(terms.reduce((a, b) => a + b, 0)).toBeCloseTo(0.9375, 12);
  });
  it('oylamadaki doğru seçenek hesapla aynı', () => {
    expect(POLLS.ortalama.options[POLLS.ortalama.answer]).toBe(P.formatNumber(P.expectedValue(P.SCORES, P.scoreDistribution)));
  });
  it('uzun sınav: 10 soruda en az 6 doğru yaklaşık %2', () => {
    expect(P.chanceToPass(5, 4, 3)).toEqual(P.passProbability);
    expect(P.longPassProbability).toEqual({ n: 20686, d: 4 ** 10 });
    expect(P.formatPercent(P.value(P.longPassProbability))).toBe('%2');
    expect(POLLS.uzun.options[POLLS.uzun.answer]).toBe('Zorlaşır');
  });
});

describe('Tablo 8.5 ve eğrisi', () => {
  it('eğri her sınıfta tablodaki oranı korur', () => {
    expect(C.GPA_TOTAL).toBe(50);
    expect(C.GPA_EDGES).toEqual([1.35, 1.65, 1.95, 2.25, 2.55, 2.85, 3.15, 3.45, 3.75, 4.05]);
    C.GPA.counts.forEach((n, i) => expect(P.formatNumber(C.gpaBetween(C.GPA_EDGES[i]!, C.GPA_EDGES[i + 1]!))).toBe(P.formatNumber(n / 50)));
    expect(C.gpaBetween(C.GPA.min, C.GPA_MAX)).toBeCloseTo(1, 10);
  });
  it('yoğunluk negatif olmaz, alanı 1, tek noktanın alanı 0', () => {
    let area = 0;
    for (let i = 0; i < 2700; i++) {
      const f = C.gpaDensity(C.GPA.min + (i + 0.5) * 0.001);
      expect(f).toBeGreaterThanOrEqual(0);
      area += f * 0.001;
    }
    expect(area).toBeCloseTo(1, 4);
    expect(C.gpaBetween(2.5, 2.5)).toBe(0);
  });
});

describe('kitaptaki düzeltmeler', () => {
  it('not defterindeki diğer sayılar', () => {
    expect(P.formatNumber((7 / 8) * (18 / 100), 2)).toBe('0,16'); // kitaptaki 7/8 ile 0,07 çıkmaz
    expect(P.formatNumber((7 / 18) * (18 / 100), 2)).toBe('0,07');
    expect(P.formatNumber((P.combinations(10, 7) * 3 ** 3) / 4 ** 10, 3)).toBe('0,003');
    expect(P.formatNumber(35 / 12, 2)).toBe('2,92');
  });
  it('zarın varyansı 35/12', () => {
    const die = [1, 2, 3, 4, 5, 6];
    const ps = die.map(() => P.ratio(1, 6));
    expect(P.expectedValue(die, ps)).toBeCloseTo(3.5, 12);
    expect(P.expectedVariance(die, ps)).toBeCloseTo(35 / 12, 12);
  });
  it('3 seçenekli 3 soru: 8, 12, 6, 1 bölü 27', () => {
    expect([0, 1, 2, 3].map((k) => P.combinations(3, k) * 2 ** (3 - k))).toEqual([8, 12, 6, 1]);
  });
});
