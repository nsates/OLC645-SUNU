/**
 * Telefon oylamaları. Ağ üzerinden yalnızca kimlik gider; metinler hem telefonda hem
 * sunumda buradan okunur. Tarayıcıya özgü bir şey içermez, worker da kullanır.
 */
export interface ChoicePoll {
  kind: 'choice';
  question: string;
  options: readonly string[];
  /** Doğru seçeneğin sırası. Oylama kapanınca gösterilir. */
  answer: number;
  /** Simüle sınıfın eğilimi; gerçekçi yanılgılar içerir. */
  habit: readonly number[];
}

export interface DiePoll {
  kind: 'die';
  question: string;
}

export type Poll = ChoicePoll | DiePoll;

export const POLLS = {
  zar: { kind: 'die', question: 'Zarını at.' },
  birlesim: {
    kind: 'choice',
    question: 'Zarın tek sayı veya 2’den büyük gelme olasılığı kaçtır?',
    options: ['2/6', '3/6', '5/6', '7/6'],
    answer: 2,
    habit: [0.12, 0.13, 0.4, 0.35],
  },
  sira: {
    kind: 'choice',
    question: '5 sorudan 3’ünü doğru yaptın. Hangi üçü olduğunu sayarken sıra önemli mi?',
    options: ['Evet, sıra önemli', 'Hayır, sıra önemli değil'],
    answer: 1,
    habit: [0.35, 0.65],
  },
  sart: {
    kind: 'choice',
    question: 'Tabloya göre hangisi daha büyük?',
    options: [
      'Sigara içen birinin kanser olma olasılığı',
      'Kanser olan birinin sigara içiyor olma olasılığı',
      'İkisi eşit',
    ],
    answer: 1,
    habit: [0.4, 0.35, 0.25],
  },
  bagimsiz: {
    kind: 'choice',
    question: 'İlk 4 soruyu yanlış yaptın. 5. soruyu şansla doğru yapma olasılığın nedir?',
    options: ['1/4’ten büyük', 'Yine 1/4', '1/4’ten küçük'],
    answer: 1,
    habit: [0.3, 0.6, 0.1],
  },
  ortalama: {
    kind: 'choice',
    question: 'Bu sınava yalnızca şansla girenlerin puan ortalaması kaç olur?',
    options: ['0,5', '1,25', '2,5', '3'],
    answer: 1,
    habit: [0.1, 0.35, 0.45, 0.1],
  },
  uzun: {
    kind: 'choice',
    question: 'Sınav 10 soru olsa ve geçmek için 6 doğru gerekse, şansla geçmek nasıl değişir?',
    options: ['Kolaylaşır', 'Aynı kalır', 'Zorlaşır'],
    answer: 2,
    habit: [0.2, 0.4, 0.4],
  },
} as const satisfies Record<string, Poll>;

/** Sınıfın birlikte atabileceği zar sayısı; 3. sahnenin çizebildiği kadar. */
export const MAX_ROLLS = 1920;

export type PollId = keyof typeof POLLS;

export const isPollId = (x: unknown): x is PollId => typeof x === 'string' && Object.hasOwn(POLLS, x);

/** Oylar ve zarlar 0'dan başlayan sıra numarasıdır; zarda 0, bir gelmesi demektir. */
export function choiceCount(id: PollId): number {
  const poll: Poll = POLLS[id];
  return poll.kind === 'die' ? 6 : poll.options.length;
}
