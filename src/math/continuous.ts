/**
 * Tablo 8.5: 50 öğrencinin akademik başarı ortalaması ve histogramın sürekli hâli.
 *
 * Her sınıfta, alanı o sınıfın bağıl frekansına eşit bir parabol vardır; paraboller sınıf
 * sınırlarında birleşir ve birleşme yerleri yumuşatılır. Yumuşatma 14 örnekten geniş olursa
 * ilk sınıfın alanı tablodaki iki basamağı tutmaz; testler bunu denetler.
 */
export const GPA = {
  min: 1.35,
  width: 0.3,
  counts: [3, 4, 6, 7, 10, 8, 7, 4, 1],
} as const;

const round = (x: number): number => Math.round(x * 1e6) / 1e6;

export const GPA_TOTAL = GPA.counts.reduce<number>((a, b) => a + b, 0);
export const GPA_MAX = round(GPA.min + GPA.width * GPA.counts.length);
/** Gerçek grup sınırları: 1,35; 1,65; …; 4,05 */
export const GPA_EDGES: readonly number[] = Array.from({ length: GPA.counts.length + 1 }, (_, i) => round(GPA.min + i * GPA.width));

/** Alanı bağıl frekansa eşit olan histogramın yüksekliği */
export function gpaHistogram(x: number): number {
  if (x < GPA.min || x > GPA_MAX) return 0;
  const i = Math.min(GPA.counts.length - 1, Math.floor((x - GPA.min) / GPA.width + 1e-9));
  return GPA.counts[i]! / GPA_TOTAL / GPA.width;
}

/** Eğri bu sıklıkta örneklenir; sınıf genişliği tam 60 örnektir. */
const CELL = 0.005;
const CELLS = Math.round((GPA_MAX - GPA.min) / CELL);
const SOFTEN = 14;

const density = ((): number[] => {
  const height = GPA.counts.map((n) => n / GPA_TOTAL / GPA.width);
  // Sınırlardaki yükseklik iki komşu sınıfın ortasıdır; iki uçta eğri sıfıra iner.
  const edge = [0, ...height.slice(1).map((h, i) => (h + height[i]!) / 2), 0];
  let f = Array.from({ length: CELLS }, (_, c) => {
    const u = ((c + 0.5) * CELL) / GPA.width;
    const i = Math.floor(u);
    const t = u - i;
    const [a, b] = [edge[i]!, edge[i + 1]!];
    return a + (b - a) * t + 6 * (height[i]! - (a + b) / 2) * t * (1 - t);
  });
  // İki kez hareketli ortalama. Uçların dışı ters işaretli yansıma sayılır ki uçlar sıfırda kalsın.
  for (let pass = 0; pass < 2; pass++) {
    const at = (i: number): number => (i < 0 ? -f[-i - 1]! : i >= CELLS ? -f[2 * CELLS - 1 - i]! : f[i]!);
    f = f.map((_, i) => {
      let s = 0;
      for (let k = -SOFTEN; k <= SOFTEN; k++) s += at(i + k);
      return s / (2 * SOFTEN + 1);
    });
  }
  const area = f.reduce((s, y) => s + y * CELL, 0);
  return f.map((y) => y / area);
})();

const below = density.reduce<number[]>((acc, y) => [...acc, acc.at(-1)! + y * CELL], [0]);

/** Olasılık yoğunluk fonksiyonu f(X) */
export function gpaDensity(x: number): number {
  if (x <= GPA.min || x >= GPA_MAX) return 0;
  const u = (x - GPA.min) / CELL - 0.5;
  const i = Math.floor(u);
  const at = (c: number): number => density[c] ?? 0;
  return Math.max(0, at(i) + (at(i + 1) - at(i)) * (u - i));
}

/** P(X ≤ x) */
export function gpaBelow(x: number): number {
  const u = Math.min(CELLS, Math.max(0, (x - GPA.min) / CELL));
  const i = Math.min(CELLS - 1, Math.floor(u));
  return below[i]! + (below[i + 1]! - below[i]!) * (u - i);
}

/** P(a ≤ X ≤ b): eğrinin altında a ile b arasında kalan alan */
export const gpaBetween = (a: number, b: number): number => Math.max(0, gpaBelow(b) - gpaBelow(a));
