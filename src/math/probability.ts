/**
 * Sunudaki bütün sayıların tek kaynağı.
 * Ekranda görünen hiçbir olasılık elle yazılmaz; hepsi buradan gelir ve
 * tests/probability.test.ts içinde sınanır.
 */

/** Sadeleştirilmemiş oran. Ekranda 106/1024 gibi sayımlar olduğu gibi görünsün diye. */
export interface Ratio {
  readonly n: number;
  readonly d: number;
}

export const ratio = (n: number, d: number): Ratio => ({ n, d });
export const value = (r: Ratio): number => r.n / r.d;

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

export function reduce(r: Ratio): Ratio {
  const g = gcd(r.n, r.d) || 1;
  return { n: r.n / g, d: r.d / g };
}

export const add = (a: Ratio, b: Ratio): Ratio =>
  a.d === b.d ? ratio(a.n + b.n, a.d) : ratio(a.n * b.d + b.n * a.d, a.d * b.d);
export const subtract = (a: Ratio, b: Ratio): Ratio => add(a, ratio(-b.n, b.d));
export const multiply = (a: Ratio, b: Ratio): Ratio => ratio(a.n * b.n, a.d * b.d);
export const sum = (rs: readonly Ratio[]): Ratio => rs.reduce(add);

/* ---------- Hesaplama kuralları (7.3) ---------- */

export function factorial(n: number): number {
  let out = 1;
  for (let i = 2; i <= n; i++) out *= i;
  return out;
}

/** Eşitlik 7.7: her kümeden birer eleman alınarak kurulan r'lilerin sayısı. */
export const product = (...sizes: number[]): number => sizes.reduce((a, b) => a * b, 1);

/** Eşitlik 7.9 */
export const permutations = (n: number, r: number): number => factorial(n) / factorial(n - r);

/** Eşitlik 7.10 */
export const combinations = (n: number, r: number): number =>
  permutations(n, r) / factorial(r);

/** n elemandan r'li sıralamaların kendisi; sayısı `permutations(n, r)`. */
export function arrangements<T>(items: readonly T[], r: number): T[][] {
  if (r === 0) return [[]];
  return items.flatMap((x, i) => arrangements([...items.slice(0, i), ...items.slice(i + 1)], r - 1).map((rest) => [x, ...rest]));
}

/** n elemandan sıra gözetmeden seçilen r'li grupların kendisi; sayısı `combinations(n, r)`. */
export function selections<T>(items: readonly T[], r: number): T[][] {
  if (r === 0) return [[]];
  return items.flatMap((x, i) => selections(items.slice(i + 1), r - 1).map((rest) => [x, ...rest]));
}

/* ---------- Olaylar (7.2 - 7.6) ---------- */

export const union = <T>(a: ReadonlySet<T>, b: ReadonlySet<T>): Set<T> => new Set([...a, ...b]);
export const intersection = <T>(a: ReadonlySet<T>, b: ReadonlySet<T>): Set<T> => new Set([...a].filter((x) => b.has(x)));
export const complement = <T>(a: ReadonlySet<T>, space: ReadonlySet<T>): Set<T> => new Set([...space].filter((x) => !a.has(x)));

export const probabilityOf = <T>(event: ReadonlySet<T>, space: ReadonlySet<T>): Ratio =>
  ratio(event.size, space.size);

export const DIE: ReadonlySet<number> = new Set([1, 2, 3, 4, 5, 6]);
export const DIE_ODD: ReadonlySet<number> = new Set([1, 3, 5]);
export const DIE_ABOVE_TWO: ReadonlySet<number> = new Set([3, 4, 5, 6]);
export const DIE_ABOVE_FIVE: ReadonlySet<number> = new Set([6]);

/** Tablo 7.2: A sigara içer, B kanser var. */
export const TABLE_7_2 = { both: 7, onlyB: 2, onlyA: 11, neither: 80 } as const;

export function tableProbabilities(t: typeof TABLE_7_2 = TABLE_7_2) {
  const total = t.both + t.onlyA + t.onlyB + t.neither;
  const a = t.both + t.onlyA;
  const b = t.both + t.onlyB;
  return {
    total,
    pA: ratio(a, total),
    pB: ratio(b, total),
    pBoth: ratio(t.both, total),
    pBgivenA: ratio(t.both, a),
    pAgivenB: ratio(t.both, b),
  };
}

/* ---------- Şans sınavı ---------- */

export const EXAM = { questions: 5, options: 4, passMark: 3 } as const;

/** Beş sorunun her birinde işaretlenen seçenek, 0 (A) - 3 (D). */
export type Answers = readonly number[];

/** Örnek uzayın büyüklüğü: 4^5 = 1024 cevap kâğıdı. */
export const SHEET_COUNT = product(...Array<number>(EXAM.questions).fill(EXAM.options));

export function sheetFromCode(code: number): number[] {
  return Array.from({ length: EXAM.questions }, (_, q) =>
    Math.floor(code / EXAM.options ** q) % EXAM.options,
  );
}

export const codeFromSheet = (answers: Answers): number =>
  answers.reduce((code, a, q) => code + a * EXAM.options ** q, 0);

export const scoreSheet = (answers: Answers, key: Answers): number =>
  answers.reduce((s, a, q) => s + (a === key[q] ? 1 : 0), 0);

/** Şansla işaretlenen tek soru */
export const pRight: Ratio = ratio(1, EXAM.options);
export const pWrong: Ratio = subtract(ratio(1, 1), pRight);

/** Belirli bir doğru/yanlış örüntüsünün olasılığı; sorular bağımsız olduğu için çarpılır (7.18). */
export const patternProbability = (pattern: readonly boolean[]): Ratio =>
  pattern.map((right) => (right ? pRight : pWrong)).reduce(multiply);

/** Tam k doğru içeren kâğıtların sayısı: hangi k soru doğru × kalanlarda yanlış seçenekler. */
export const sheetsWithScore = (k: number): number =>
  combinations(EXAM.questions, k) * (EXAM.options - 1) ** (EXAM.questions - k);

export const SCORES: readonly number[] = Array.from({ length: EXAM.questions + 1 }, (_, k) => k);

/** X = doğru sayısı değişkeninin olasılık dağılımı, 1024 üzerinden. */
export const scoreDistribution: readonly Ratio[] = SCORES.map((k) =>
  ratio(sheetsWithScore(k), SHEET_COUNT),
);

/** P(X ≥ 3) */
export const passProbability: Ratio = sum(scoreDistribution.slice(EXAM.passMark));

/** Eşitlik 8.4. İlk değer xs[0]. */
export const expectedValue = (xs: readonly number[], ps: readonly Ratio[]): number =>
  xs.reduce((s, x, i) => s + x * value(ps[i]!), 0);

/** Eşitlik 8.5 */
export function expectedVariance(xs: readonly number[], ps: readonly Ratio[]): number {
  const mu = expectedValue(xs, ps);
  return xs.reduce((s, x, i) => s + (x - mu) ** 2 * value(ps[i]!), 0);
}

/** Varyansın terimleri: (X - μ)² · P(X) */
export function varianceTerms(xs: readonly number[], ps: readonly Ratio[]): number[] {
  const mu = expectedValue(xs, ps);
  return xs.map((x, i) => (x - mu) ** 2 * value(ps[i]!));
}

/** Şansla işaretleyen birinin, verilen sınavda en az `passMark` doğru yapma olasılığı. */
export function chanceToPass(questions: number, options: number, passMark: number): Ratio {
  let passing = 0;
  for (let k = passMark; k <= questions; k++) passing += combinations(questions, k) * (options - 1) ** (questions - k);
  return ratio(passing, options ** questions);
}

/** Aynı geçme oranıyla iki kat uzun sınav: 10 soru, en az 6 doğru. */
export const LONG_EXAM = { questions: EXAM.questions * 2, passMark: EXAM.passMark * 2 } as const;
export const longPassProbability = chanceToPass(LONG_EXAM.questions, EXAM.options, LONG_EXAM.passMark);

export const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;

export const histogramOf = (scores: readonly number[]): number[] =>
  SCORES.map((k) => scores.filter((s) => s === k).length);

/* ---------- Türkçe sayı yazımı ---------- */

export function formatNumber(x: number, digits = 2): string {
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(x);
}

/** Türkçede yüzde işareti sayının önündedir: %10,4 */
export const formatPercent = (p: number, digits = 0): string => `%${formatNumber(p * 100, digits)}`;
