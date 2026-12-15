/**
 * Kaynaktaki yanlışlar. Slaytlar doğru değeri gösterir; bu liste yalnızca notlar
 * penceresinde görünür. Kaynakta sayfa numarası olmadığı için kesim, eşitlik ve tablo
 * numarasıyla anılır.
 */
export interface Correction {
  where: string;
  book: string;
  right: string;
  why: string;
  /** Konunun geçtiği sahneler */
  scenes: readonly number[];
}

export const CORRECTIONS: readonly Correction[] = [
  {
    where: '7.2, örnek 2',
    book: 'P(beyaz) = 4/9',
    right: 'P(beyaz) = 5/9',
    why: 'Torbada 4 kırmızı, 5 beyaz bilye var. 4/9 kırmızı çekme olasılığıdır.',
    scenes: [3],
  },
  {
    where: '7.1.7, örnek 3c (Şekil 7.5)',
    book: '“En çok iki tura”: A = {YT, TY, TT}',
    right: 'Bu küme “en az bir tura” olayıdır.',
    why: 'İki parada “en çok iki tura” her zaman gerçekleşir, yani örnek uzayın tamamıdır.',
    scenes: [2],
  },
  {
    where: '7.5.1, ayrık olaylar, örnek 2',
    book: '“En çok 2 tura”: B = {TT}',
    right: 'B = {TT}, “iki tura gelmesi” olayıdır.',
    why: 'Sonuç (3/4 + 1/4 = 1) doğru, yalnızca olayın adı yanlış yazılmış.',
    scenes: [4],
  },
  {
    where: '7.3.3, örnek 2b',
    book: '10 soruda 7 doğru yapma olasılığı 120/1024 = 0,12',
    right: 'Yalnızca doğru ve yanlış eşit olasılıklıysa geçerlidir. 4 seçenekli soruda şansla yaklaşık 0,003’tür.',
    why: '2¹⁰ örüntü eşit olasılıklı değildir: doğru 1/4, yanlış 3/4. Doğrusu 120 · (1/4)⁷ · (3/4)³.',
    scenes: [7, 10],
  },
  {
    where: '7.6.3, örnek',
    book: 'P(B|A) = 7/8, P(B) = 18/100; ardından P(A) = 9/100',
    right: 'P(B|A) = 7/18, P(A) = 18/100, P(B) = 9/100',
    why: '7/8 ile çarpım 0,16 eder, 0,07 çıkmaz. P(A) ile P(B) de yer değiştirmiş.',
    scenes: [8],
  },
  {
    where: '7.6.4, örnek 3',
    book: 'P(A) = 4/8',
    right: 'P(A) = 3/8',
    why: 'Tam iki yazı üç sonuçta gelir: YYT, YTY, TYY. P(A|B) = 3/4, 3/8 ile karşılaştırılmalı. “Bağımsız değildir” sonucu değişmez.',
    scenes: [9],
  },
  {
    where: '8.1, örnek 3',
    book: '60 soruluk testte X: 1, 2, …, 60',
    right: 'X: 0, 1, 2, …, 60',
    why: 'Hiç doğru yapamamak da mümkündür. Bizim sınavda X = 0 olasılığı 243/1024.',
    scenes: [10],
  },
  {
    where: 'Tablo 8.3 ve Şekil 8.4',
    book: '3 seçenekli 3 soruda 1/8, 3/8, 3/8, 1/8',
    right: '8/27, 12/27, 6/27, 1/27',
    why: 'Tablodaki değerler üç para atışına aittir. 3 seçenekte doğru yapma olasılığı 1/2 değil 1/3’tür.',
    scenes: [10, 13],
  },
  {
    where: 'Tablo 8.4',
    book: 'Toplam: 1/2 + (1/2)² + … + (1/2)ⁿ = 1',
    right: 'n terimin toplamı 1 − (1/2)ⁿ. Toplam ancak sonsuz terimle 1 olur.',
    why: 'İlk yazının kaçıncı atışta geleceğinin üst sınırı yoktur.',
    scenes: [10],
  },
  {
    where: '8.3.2, örnek 3',
    book: 'Zarın varyansı 2,88',
    right: '35/12 ≈ 2,92',
    why: 'Farkların kareleri 6,25 + 2,25 + 0,25 + 0,25 + 2,25 + 6,25 = 17,5. Bunun 1/6’sı 2,9167 eder.',
    scenes: [13],
  },
  {
    where: '8. Bölüm, Alıştırma 4',
    book: '“5 soruyu … bu dört sorudan alacağı puan”',
    right: '“bu beş sorudan”',
    why: 'Sınavımızın çıkış noktası bu alıştırma. Beş soruyla beklenen değer 1,25, varyans 0,9375.',
    scenes: [1, 13],
  },
];
