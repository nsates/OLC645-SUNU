/**
 * Sunucunun özel notları. Yalnızca ayrı notlar penceresinde görünür, projeksiyona gitmez.
 * `steps` her sahnenin adımlarıyla bire bir eşleşir; testler bunu denetler.
 */
export interface StepNote {
  /** Söylenecekler */
  say: readonly string[];
  /** Yapılacak: tıklama, sürükleme, bekleme */
  act?: string;
}

export interface SceneNote {
  /** Planlanan süre, dakika */
  minutes: number;
  steps: readonly StepNote[];
  questions: readonly { q: string; a: string }[];
  /** Süre azaldığında ne yapılabilir? */
  ifLate?: string;
}

export const NOTES: Readonly<Record<number, SceneNote>> = {
  1: {
    minutes: 3,
    steps: [
      {
        say: ['Kendini tanıt, konuyu söyle: Olasılık.', 'Bugün bir sınav olacağız. Çalışmanız gerekmiyor, zaten çalışamazdınız.'],
      },
      {
        say: [
          'QR kodu okutun, kâğıdınız açılsın. Soru metni yok, bu bir hata değil.',
          'Herkesin cevap anahtarı ayrı ve rastgele. Kopya işe yaramaz.',
          'Geçme notu 3. Sizce kaç kişi geçer?',
        ],
        act: 'Teslim sayısı katılan sayısına yaklaşana kadar bekle. Az telefon varsa E ile simüle öğrenci ekle. Bağlantı koptuysa S ile simülasyona geç ve bunu sınıfa söyle.',
      },
      {
        say: [
          'Kâğıtlar mühürlendi. Puanları ben de bilmiyorum.',
          'Sorumuz şu: hiç çalışmadan bu sınavı geçebilir miyim? Her kavram cevabın bir parçasını verecek.',
        ],
        act: 'İki üç kişiden tahmin al, aklında tut. 11. sahnede hatırlatacaksın.',
      },
    ],
    questions: [
      {
        q: 'Neden herkesin anahtarı farklı?',
        a: 'Ortak anahtar olsaydı ve sınıf C’yi sevseydi puanlar hep birlikte yükselir ya da düşerdi. Ayrı rastgele anahtarla her işaretin doğru olma olasılığı, kişi neyi seçerse seçsin 1/4’tür ve kâğıtlar birbirini etkilemez.',
      },
      {
        q: 'İnsan gerçekten rastgele işaretleyebilir mi?',
        a: 'Genellikle hayır, ortadaki seçenekler kayırılır. Burada önemi yok: anahtar rastgele olduğu için alışkanlıklar sonucu değiştirmez.',
      },
      {
        q: 'Telefonumdan hangi bilgi alındı?',
        a: 'Ad ya da numara yok. Yalnızca rastgele bir kimlik ve verdiğin cevaplar. Sunumdan sonra sıfırlayınca hepsi silinir.',
      },
    ],
  },
  2: {
    minutes: 2.5,
    steps: [
      {
        say: [
          'Bir soruyu şansla işaretlemek bir deney. Sonucuna çıktı diyoruz.',
          'Sonucu önceden bilemiyorum, ama hangi sonuçların çıkabileceğini biliyorum.',
        ],
        act: 'Kâğıda üç dört kez tıkla, çıktılar sıralansın.',
      },
      {
        say: [
          'Çıkabilecek bütün sonuçların kümesi örnek uzay, her elemanı bir örnek nokta.',
          'Evren başka: deneyi defalarca tekrarlayınca elde ettiğimiz bütün çıktılar. Az önceki liste evrenin küçük bir örneklemi.',
        ],
      },
      { say: ['Doğru cevap C olsun. “Doğru yapmak” tek çıktıdan oluşuyor: basit olay.'] },
      {
        say: ['“Yanlış yapmak” üç çıktıdan oluşuyor: birleşik olay.', 'Doğru yapmanın neden zor olduğunu şimdiden görüyoruz.'],
        act: 'Sınıfa sor: A ya da B’yi işaretlemek ne tür olay? Harflere tıklayıp göster.',
      },
    ],
    questions: [
      {
        q: 'Örnek uzay ile evren aynı şey mi?',
        a: 'Hayır. Örnek uzay bir denemede çıkabilecek farklı sonuçlardır: A, B, C, D, yani 4 eleman. Evren deneyin çok sayıda tekrarından elde edilen çıktılardır ve sınırsız olabilir (7.1.3 ve 7.1.7).',
      },
      {
        q: 'Örnek uzay neden {doğru, yanlış} değil?',
        a: 'Öyle de kurulabilir, kitap 7.1.1’de bunu da örnek verir. Ama o iki sonuç eşit olasılıklı değildir: 1/4 ve 3/4. Klâsik tanımı kullanabilmek için dört eşit seçenekle kurduk.',
      },
      {
        q: 'Muhtemel olay ile basit olay arasındaki fark ne?',
        a: 'Kitaba göre bir deneyden çıkabilecek her basit olay bir muhtemel olaydır (7.1.6). Örnek uzay da muhtemel olayların kümesidir.',
      },
    ],
  },
  3: {
    minutes: 3,
    steps: [
      {
        say: ['Bir zarın 4 gelme olasılığı kaç? Herkes 1/6 diyecek. Bakalım.', 'Telefonunuzdaki zarı istediğiniz kadar atın, her atış sayılır.'],
        act: 'Yeterince zar birikene kadar bekle. Sınıf küçükse herkese birkaç kez attır.',
      },
      {
        say: ['Olasılık bir orandır: gözlenme sayısı bölü deney sayısı (7.1).', 'Kırmızı çizgi 1/6’nın olması gereken yer. Tutmadı. Zar mı hileli?'],
        act: 'Sınıftan açıklama iste: deney sayısı az.',
      },
      {
        say: ['Bilgisayar atmaya devam etsin. Grafiğin başındaki savrulmaya, sonundaki durulmaya bakın.', 'Bu yüzden tanım bir limittir (7.2).'],
        act: 'Dökülme yaklaşık 8 saniye sürer, konuşarak bekle.',
      },
      {
        say: [
          'Her seferinde binlerce kez atmıyoruz. Sonuçlar eşit olasılıklıysa saymak yeter: istenen bölü mümkün olan (7.3).',
          'İlk parçamız: bir soruyu şansla doğru yapma olasılığı 1/4.',
        ],
      },
      {
        say: ['İki kanun: hiçbir parça 0’dan küçük, 1’den büyük olamaz; parçaların toplamı 1’dir.', 'Birazdan bir oylamada bu işinize yarayacak.'],
      },
    ],
    questions: [
      {
        q: 'Kaç deney yeterli?',
        a: 'Kesin bir sayı yok, tanım bir limittir. 1920 atışta oran genellikle 1/6’dan 0,02’den az sapar. Az önceki grafik bunu gösteriyor.',
      },
      {
        q: 'Klâsik tanım her zaman kullanılır mı?',
        a: 'Hayır, sonuçların eşit olasılıklı olması gerekir. Hileli bir zarda 1/6 diyemeyiz; gözlenme oranına bakmak gerekir.',
      },
      {
        q: 'Olasılık ne zaman 0 ya da 1 olur?',
        a: 'Örnek uzayda karşılığı olmayan olay 0, örnek uzayın tamamı 1’dir. Sürekli değişkende tek bir değerin olasılığı da 0’dır, ona 12. sahnede geleceğiz.',
      },
    ],
  },
  4: {
    minutes: 3,
    steps: [
      {
        say: ['A tek sayı, B 2’den büyük. Zarları yerleştirelim.', 'İki çembere birden giren var mı?'],
        act: 'Sınıfın söylediği yere sürükle. Yanlış bırakırsan zar nedenini söyleyip geri döner.',
      },
      { say: ['3 ve 5 her iki olayda da var: kesişim, “hem A hem B”.', '2 hiçbirinde yok ama örnek uzayın içinde.'] },
      {
        say: ['Şimdi “A veya B”. P(A) 3/6, P(B) 4/6. Cevap telefonda.'],
        act: 'Oyların çoğu gelene kadar bekle, ipucu verme.',
      },
      {
        say: [
          '3/6 ile 4/6’yı toplayınca 7/6 çıkıyor. 1’den büyük olasılık olur mu? Az önceki kanunu hatırlayın.',
          '3 ve 5’i iki kez saydık. Bir kez çıkarınca 5/6 (7.11).',
        ],
      },
      { say: ['Ortak çıktı yoksa olaylar ayrıktır, doğrudan toplarız (7.12).', '10. sahnede puanları toplarken bunu kullanacağız.'] },
      {
        say: [
          'Tümleyen: A’nın dışında kalan her şey. Olasılığı 1 eksi P(A) (7.13).',
          'İkinci parçamız: bir soruyu yanlış yapma olasılığı 3/4.',
        ],
      },
    ],
    questions: [
      {
        q: 'Ayrık olaylar ile tümleyen olaylar arasındaki fark ne?',
        a: 'Tümleyenler ayrıktır ve birlikte örnek uzayı doldurur. Ayrık olayların doldurması gerekmez: tek gelmesi ile 6 gelmesi ayrıktır ama 2 ve 4 dışarıda kalır.',
      },
      {
        q: 'Üç olay olsaydı?',
        a: 'Kitapta iki olay var. Aynı mantıkla: üçünü topla, ikili kesişimleri çıkar, üçünün ortak kısmını geri ekle.',
      },
    ],
  },
  5: {
    minutes: 1.5,
    steps: [
      { say: ['Tek soruda 4 farklı kâğıt var. Bir soru daha eklersek?'] },
      { say: ['Her dal dörde ayrıldı: 4 çarpı 4, 16. Beş soruda kaç olur, tahmin?'] },
      { say: ['Üçüncü soru: her kâğıt yine dörde ayrılır, 64.'], act: 'Soldaki çubuklara dikkat çek: her adımda dört katı.' },
      { say: ['Dördüncü soru: 256. Kâğıtlar artık küçücük, sığmıyorlar.'] },
      { say: ['Beşinci soru: 1024. Tahminler tuttu mu?'], act: 'En alttaki çubuğu 16 ile karşılaştır.' },
      {
        say: ['1024 farklı cevap kâğıdı. Az önce her biriniz bunlardan birini doldurdunuz.', 'Üçüncü parçamız: örnek uzayımızın büyüklüğü 1024.'],
        act: 'Fareyi duvarda gezdir, kâğıtlar öne gelsin.',
      },
    ],
    questions: [
      {
        q: 'Doğru ve yanlış diye baksak kaç sonuç olur?',
        a: '2⁵ = 32 örüntü. Kitap 7.3.1’de aynısını 3 soruyla yapar ve 8 bulur. Ama bu 32 örüntü eşit olasılıklı değildir, o yüzden 1024 kâğıdı sayıyoruz.',
      },
      {
        q: 'Soruların seçenek sayısı farklı olsaydı?',
        a: 'Her sorunun seçenek sayısı ayrı ayrı çarpılır (7.7). Örneğin 4, 4 ve 5 seçenekli üç soruda 80 kâğıt olur.',
      },
    ],
  },
  6: {
    minutes: 2,
    steps: [
      {
        say: ['Kitaptaki örnek: 5 otomobilin 3’lü sıralanışı. Birinci yere hangisi girsin?'],
        act: 'Sınıfın seçtiği otomobile tıkla. Tıklayınca adım kendiliğinden ilerler.',
      },
      { say: ['İlk yer için 5 seçenek vardı.'], act: 'Sıradaki otomobili de sınıfa seçtir.' },
      { say: ['Giden otomobil geri gelmiyor, ikinci yer için 4 seçenek kaldı.'] },
      { say: ['Üçüncü yer için 3. Çarpma ilkesi: 5 · 4 · 3 = 60.'] },
      { say: ['60 sıralamanın hepsi burada. I·II·III ile I·III·II ayrı sayılıyor, çünkü yerler farklı (7.9).', 'Bu duvarı aklınızda tutun.'] },
    ],
    questions: [
      {
        q: '0! neden 1?',
        a: 'Beş otomobilin hepsini sıralarsak sonuç 5! = 120 olmalı. Formülde r = n konunca payda 0! olur; sonucun tutması için 0! = 1 alınır.',
      },
      {
        q: 'Aynı otomobil tekrar kullanılabilseydi?',
        a: 'Her yer için 5 seçenek olurdu: 5 · 5 · 5 = 125. Bu artık permütasyon değil, doğrudan çarpma ilkesidir.',
      },
    ],
    ifLate: 'Otomobilleri tıklamadan ileri tuşuyla hızlı geç.',
  },
  7: {
    minutes: 2.5,
    steps: [
      {
        say: ['Otomobilleri unutun. 5 sorudan 3’ünü doğru yaptınız. Hangi üçü olduğunu sayıyoruz.', 'Sıra önemli mi? Oylayın.'],
        act: 'Aydınlık altı etikete dikkat çek.',
      },
      { say: ['I, II ve III. soruları doğru yaptıysam hangisini önce yaptığım fark etmez.', 'Bu altı sıralama tek bir grup.'] },
      { say: ['Her grubu 3! = 6 kez saymıştık. 60 bölü 6, 10 grup (7.10).'] },
      { say: ['Dördüncü parçamız: tam 3 doğru, 10 farklı biçimde olabilir.', 'Bu 10’u iki sahne sonra kullanacağız.'] },
    ],
    questions: [
      {
        q: 'Permütasyon mu kombinasyon mu, nasıl anlarım?',
        a: 'İki elemanın yerini değiştir. Sonuç başka bir şey oluyorsa permütasyon, aynı kalıyorsa kombinasyon.',
      },
      {
        q: '5’in 3’lü ve 2’li kombinasyonları neden eşit?',
        a: 'Hangi 3 sorunun doğru olduğunu seçmek, hangi 2 sorunun yanlış olduğunu seçmekle aynı iştir. İkisi de 10.',
      },
    ],
  },
  8: {
    minutes: 3.5,
    steps: [
      {
        say: ['Kitaptaki tablo: 100 kişi, iki özellik. Sayılar hipotetik, gerçek bir araştırma değil.', 'Koyu olanlar sigara içiyor, kırmızı halkalılar kanser hastası.'],
        act: 'Tabloyu okumaları için birkaç saniye ver.',
      },
      {
        say: ['İki olasılık birbirine çok benziyor. Hangisi daha büyük?'],
        act: 'Seçenekleri yüksek sesle oku, cümleler kolay karışıyor.',
      },
      { say: ['Şart: sigara içiyor. Diğer 82 kişi artık yok. Örnek uzay 18’e indi.', '18 kişide 7: yaklaşık 0,39.'] },
      { say: ['Şart değişti: kanser hastası. Örnek uzay 9 kişi.', '9 kişide 7: yaklaşık 0,78. Aynı 7 kişi.'] },
      { say: ['Pay aynı, payda farklı. Şartın ne olduğunu sormadan olasılık söylenmez (7.14, 7.15).'] },
      {
        say: ['Formülü çevirince ikisinin birlikte olma olasılığı çıkar (7.16).', 'A, B’yi hiç etkilemeseydi P(B|A) yerine ne yazardık?'],
        act: 'Cevabı bekle: P(B). Sıradaki sahne tam bu.',
      },
    ],
    questions: [
      {
        q: 'Bu tablo sigaranın kansere yol açtığını gösterir mi?',
        a: 'Hayır. Tablo hipotetik ve şartlı olasılık yalnızca birlikte görülmeyi ölçer, nedeni göstermez.',
      },
      {
        q: 'Bu iki olay bağımsız mı?',
        a: 'Değil. P(B) = 0,09 iken P(B|A) yaklaşık 0,39. Sigara içmeyenlerde ise 2/82, yaklaşık 0,02. Bağımsız olsalardı hepsi eşit çıkardı (7.17).',
      },
      {
        q: 'Şartlı olasılık neden büyüyor ya da küçülüyor?',
        a: 'Pay ve payda birlikte değişiyor. Şart, ilgilendiğimiz olayın yoğun olduğu bir alt gruba indirirse olasılık büyür, tersi olursa küçülür.',
      },
    ],
  },
  9: {
    minutes: 2,
    steps: [
      { say: ['4 soruyu üst üste yanlış yaptınız. “Artık sıra doğruda” mı? Oylayın.'] },
      {
        say: ['Yine 1/4. Anahtar, önceki yanlışlarınızı bilmiyor.', 'Bir olayın sonucu diğerini etkilemiyorsa bağımsızdırlar (7.17).'],
      },
      {
        say: [
          'Bağımsızsa çarparız (7.18): 1/4 · 1/4 · 1/4 · 3/4 · 3/4 = 9/1024.',
          'Böyle 10 örüntü vardı, ayrık oldukları için toplarız: 90/1024.',
          'Bütün parçalar birleşti: doğru 1/4, yanlış 3/4, 10 örüntü.',
        ],
        act: 'Bir iki karta tıkla, çarpımın değiştiğini göster.',
      },
      {
        say: ['Sık karışan bir nokta: ayrık olmak bağımsız olmak değildir.', 'Tek geldiyse 6 gelemez. Biri diğerini tamamen belirliyor.'],
        act: 'Çift zarların kaybolmasını bekle.',
      },
    ],
    questions: [
      {
        q: 'Üst üste 4 yanlış zaten çok düşük olasılıklı değil mi?',
        a: 'Hayır, (3/4)⁴ = 81/256, yaklaşık 0,32. Üstelik o dört sonuç artık gerçekleşti; beşinci sorunun olasılığı değişmez.',
      },
      {
        q: 'Ayrık iki olay hiç bağımsız olamaz mı?',
        a: 'Yalnızca birinin olasılığı 0 ise olur. Çünkü P(A∩B) = 0 iken çarpımın da 0 olması gerekir.',
      },
      {
        q: 'Gerçek bir sınavda sorular bağımsız mı?',
        a: 'Şansla işaretleyen için evet. Konuyu bilen biri için çoğu zaman hayır: bir soruyu bilmek, benzer soruyu da bilme olasılığını artırır.',
      },
    ],
  },
  10: {
    minutes: 2.5,
    steps: [
      { say: ['1024 kâğıda geri döndük. Her birinin olasılığı 1/1024.'], act: 'Bir kâğıda tıkla ya da sınıfa seçtir.' },
      {
        say: ['Puanladık. Her kâğıda bir sayı eşledik: bu eşlemeye tesadüfî değişken diyoruz (8.1).', 'X, doğru sayısı. 0’dan başlar.'],
      },
      { say: ['Hepsini puanlayalım. Hangi yığın en yüksek olacak?'], act: 'Yaklaşık 7 saniye sürer. Tahminleri bu sırada al.' },
      {
        say: ['90 kâğıt nereden geldi? 10 örüntü, her birinde kalan 2 soruda 3 · 3 = 9 yanlış yol.', 'Aynı 90’ı az önce çarparak bulmuştuk.'],
        act: 'Vakit varsa 0 ya da 1 yığınına tıkla.',
      },
      { say: ['Değerler ve olasılıkları: olasılık dağılımı. İki şartı da sağlıyor (8.2, 8.3).'] },
      {
        say: ['En az 3 doğru: 90 + 15 + 1 = 106 kâğıt. 1024’te 106, yaklaşık yüzde 10.', 'Kuram konuştu. Şimdi sıra sizde.'],
      },
    ],
    questions: [
      {
        q: 'Bu dağılımın özel bir adı var mı?',
        a: 'Evet, binom dağılımı. Sonraki grubun konusu. Biz yalnızca sayarak ve çarparak bulduk.',
      },
      {
        q: 'Tesadüfî değişken neden bir fonksiyon?',
        a: 'Örnek uzayın her noktasını, yani her kâğıdı tek bir sayıya götürüyor. Rastgele olan fonksiyon değil, hangi kâğıdın geldiğidir.',
      },
      {
        q: 'En olası puan neden 1?',
        a: 'Beş soruda dörtte bir şansla ortalama 1,25 doğru beklenir. Buna en yakın puan 1’dir: 405/1024, yaklaşık yüzde 40.',
      },
    ],
  },
  11: {
    minutes: 2,
    steps: [
      { say: ['Zarf sahneye geri geldi. Kurama göre kaç kişi geçmiş olmalı?', 'Baştaki tahminlerinizi hatırlayın.'], act: 'Aldığın tahminleri söyle.' },
      {
        say: ['Boş çerçeveler kuramın beklediği, kâğıtlar sizsiniz.', 'Telefonunuza bakın, kendi puanınız orada.'],
        act: 'Kâğıtlar yaklaşık 8 saniyede düşer. Acele etme, sunumun doruk noktası burası.',
      },
      {
        say: [
          'Geçenleri kutla.',
          'Şekil benziyor ama tam tutmuyor. Zarda da ilk atışlarda öyleydi: sınıf küçük bir örneklem.',
          'Örneklemden evrene nasıl geçildiği ayrı bir grubun konusu.',
        ],
      },
    ],
    questions: [
      {
        q: 'Sınıf kuramdan çok farklı çıktı. Kuram yanlış mı?',
        a: 'Hayır. 25 kişilik bir sınıfta tek bir kişi yüzde 4 demektir, oran kolayca oynar. Deney sayısı arttıkça yaklaşır.',
      },
      {
        q: 'Kimse geçmeseydi?',
        a: 'O da mümkün. 25 kişilik sınıfta kimsenin geçmemesinin olasılığı (918/1024)²⁵, yaklaşık yüzde 6,5.',
      },
    ],
  },
  12: {
    minutes: 1.5,
    steps: [
      {
        say: ['Doğru sayısını sayabiliyoruz: kesikli. Not ortalamasını sayamayız, ölçeriz: sürekli.', 'Kitaptaki tablo: 50 öğrencinin akademik ortalaması.'],
      },
      {
        say: ['Sütunları eğriye çevirdik, alanlar korundu. Toplam alan 1.', 'Ortalaması tam 2,50 olan birini seçme olasılığı kaç?'],
        act: 'Cevabı söyleme, sonraki adımda göster.',
      },
      {
        say: ['Olasılık artık bir alan.', 'İki ucu aynı yere getirince alan kalmıyor: tek bir değerin olasılığı 0.'],
        act: 'Önce b’yi sağa sürükle, sonra a’yı b’nin üstüne getir.',
      },
    ],
    questions: [
      {
        q: 'Olasılığı 0 olan bir değer nasıl gözlenebiliyor?',
        a: 'Ölçtüğümüz aslında hep bir aralıktır. 2,50 yazan bir ortalama 2,495 ile 2,505 arasındaki her şeyi temsil eder ve o aralığın alanı 0 değildir.',
      },
      {
        q: 'Eğri neden düzgün bir çan değil?',
        a: 'Yalnızca 50 öğrencinin verisinden çıktı. Düzgün çan eğrisi bir modeldir; normal dağılımı anlatacak grup onu ele alacak.',
      },
      {
        q: 'Yoğunluk 1’den büyük olabilir mi?',
        a: 'Olabilir, çünkü yoğunluk olasılık değildir; olasılık alandır. Aralık darsa yükseklik 1’i geçebilir, toplam alan yine 1 kalır.',
      },
    ],
    ifLate: 'Bu sahne bütünüyle atlanabilir: Shift + → ile 13. sahneye geç. Tek cümle yeter: “Sürekli değişkende olasılık, eğrinin altındaki alandır.”',
  },
  13: {
    minutes: 2,
    steps: [
      {
        say: ['Puanların hepsini cetvele koyduk. 0 ile 5’in ortasına destek koyunca sola devrildi.', 'Ortalama kaç puan beklersiniz?'],
        act: 'Oylar gelene kadar cetvele dikkat çek.',
      },
      { say: ['Denge noktası 1,25. Her değeri olasılığıyla çarpıp topluyoruz (8.4).'] },
      {
        say: ['Beklenen değer evrenin ortalamasıdır. Sizin ortalamanız da yanında.', 'Kimse 1,25 alamaz ama çok sınavın ortalaması oraya gider.'],
        act: 'Desteği biraz sürükle, dengenin nasıl bozulduğunu göster.',
      },
      {
        say: ['Aynı ortalama çok farklı yayılmış puanlardan da çıkabilir. Yayılmayı varyans ölçer (8.5).', 'Toplam 0,9375.'],
        act: '0 satırını göster: en büyük katkı oradan, çünkü hem uzak hem kalabalık.',
      },
    ],
    questions: [
      {
        q: 'Neden farkların karesini alıyoruz?',
        a: 'Farkları olduğu gibi toplarsak sonuç hep 0 çıkar; denge noktası zaten budur. Kare, eksileri yok eder ve uzaktakilere daha çok ağırlık verir.',
      },
      {
        q: 'Standart sapma kaç?',
        a: 'Varyansın karekökü: √0,9375, yaklaşık 0,97 puan.',
      },
      {
        q: 'Beklenen değer hiç gözlenmeyen bir sayı olabilir mi?',
        a: 'Evet. Zarın beklenen değeri 3,5’tir, ama hiçbir yüzünde 3,5 yazmaz.',
      },
    ],
  },
  14: {
    minutes: 1,
    steps: [
      { say: ['Başa döndük: hiç çalışmadan geçebilir miyim?'] },
      {
        say: ['Kitaptaki beş adım (7.4), bizim soruya uygulanmış.', 'En çok üçüncü adımdaki kontrol atlanır: olasılıkların toplamı 1 mi?'],
        act: 'Yazım yaklaşık 7 saniye sürer, adımları sesli oku.',
      },
      { say: ['Cevap: geçebilirsin, ama onda bir olasılıkla.'] },
      {
        say: ['Son soru. Sınav iki kat uzasa, oran aynı kalsa?'],
        act: 'Süre bittiyse bu oylamayı atla, doğrudan son adıma geç.',
      },
      {
        say: ['Zorlaşır: yüzde 10’dan 2’ye. Uzun testte şansa az yer kalır.', 'Zarlarda gördüğümüz durulmanın aynısı.'],
      },
      { say: ['Teşekkür et, soruları al.'], act: 'Aşağıdaki olası soruların tümü “Hepsi” düğmesinde.' },
    ],
    questions: [
      {
        q: '5 seçenek olsaydı?',
        a: 'Doğru yapma olasılığı 1/5 olurdu. Geçme olasılığı 181/3125, yaklaşık yüzde 6’ya inerdi.',
      },
      {
        q: 'En az bir doğru yapma olasılığı kaç?',
        a: 'Tümleyenle: 1 − 243/1024 = 781/1024, yaklaşık 0,76.',
      },
      {
        q: 'Geçme notu kaç olmalı?',
        a: 'Bunu olasılık tek başına söylemez, ama her geçme notunda şansın payını hesaplamayı sağlar: 3 doğruda yüzde 10, 4 doğruda 16/1024, yani yüzde 2’den az.',
      },
    ],
    ifLate: 'Oylamayı (4. ve 5. adım) atla.',
  },
};

/** Verilen sahne ve adıma gelindiğinde planlanan süre, saniye. */
export function plannedSeconds(notes: Readonly<Record<number, SceneNote>>, no: number, step: number): number {
  let minutes = 0;
  for (const [key, note] of Object.entries(notes)) {
    if (Number(key) < no) minutes += note.minutes;
    else if (Number(key) === no) minutes += (note.minutes * step) / note.steps.length;
  }
  return Math.round(minutes * 60);
}
