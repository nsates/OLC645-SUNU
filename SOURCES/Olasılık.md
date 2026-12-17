---
title: Olasılık, Tesadüfî Değişken, Olasılık Dağılımı ve Beklenen Değer
tags:
  - istatistik
  - olasilik
  - olasilik-dagilimi
  - tesadufi-degisken
  - beklenen-deger
---

Baykul, Y. ve Güzeller, C. O. (2020). Sosyal bilimler için istatistik: SPSS uygulamalı (6. bs.). Pegem Akademi. https://doi.org/10.14527/9786053644644

# 7. Bölüm: Olasılık

> [!abstract] Bu Bölümde Kazanılması Beklenen Bilgi ve Beceriler
> 1. Olasılık ve ilgili bazı temel kavramlar (deney, çıktı, evren, örneklem, teorik evren, olay, basit olay ve birleşik olay, muhtemel olay, örnek uzay, olasılık)
> 2. Olasılık ve olasılık kanunları
> 3. Hesaplama kuralları (iki kümenin elemanlarından yapılabilecek ikililerin sayısı, permütasyon ve kombinasyon)
> 4. Bir olayın olasılığının hesaplanmasında izlenecek yol
> 5. Basit olaylar
> 6. Birleşik olaylar (iki olayın birleşimi, kesişimi, ayrık olaylar ve olasılıklarının hesaplanması)
> 7. Olaylar arasındaki bağıntılar
> 8. Şartlı olaylar ve şartlı olasılık
> 9. Birlikte olan iki olayın olasılığı
> 10. Bağımsız olaylar

İstatistiğin amacı küçük gruplardan toplanan bilgilerden yararlanarak bu grubun çekildiği büyük gruplar hakkında bilgi elde etmektir. Diğer bir deyişle, istatistik problemlerinde çoğu zaman üzerinde çalıştığımız grubun tamamına (evrene) ulaşılamaz, ekonomik sebeplerle veya fazla zaman alacağından ulaşılmak istenmez; hattâ, bazen bu grubun elemanlarının tamamı bilinemez. Bu durumda, üzerinde çalışılacak gruptan belli yöntemlerle daha az sayıda elemandan oluşturulan temsilci bir grup (**örneklem**) seçilir. Örneklemden gözlemler yoluyla elde edilen bilgi evrene genellenir. Bu genellemelerle örneklemden elde edilen bilgiye göre evren hakkında kararlar verilir. Karar verme işinde **olasılık teorisi**nden yararlanılır.

Olasılık teorisi, örneklem bilgilerini evrene genellemede (evren parametreleri hakkında karar vermede) istatistikçiye yol gösteren bir araçtır. Bu bakımdan istatistik ile olasılık teorisi arasında yakın bir ilişki vardır. Aşağıdaki örnek bu ilişkiyi açıklamaktadır.

> [!example] Örnek
> Bir düzgün dörtyüzlünün gerçekten düzgün olup olmadığını anlamak istiyoruz (Şekil 7.1). Bu dörtyüzlünün yüzlerini 1, 2, 3 ve 4 ile numaralayalım. Dörtyüzlünün düzgün olduğu varsayımı altında, yüzlerden her birinin üste gelme olasılığı birbirine eşittir ve $\frac{1}{4}$'tür. Diğer bir deyişle 1, 2, 3 ve 4'ten birinin gelme olasılığı $\frac{1}{4}$'tür. Böyle olup olmadığını anlamak amacıyla bu dörtyüzlü sınırsız sayıda atılabilir. Atışlardan her biri birer **deney** olarak adlandırılırsa her deneyin bir **sonucu** vardır; bu sonuçlara **çıktı** adı verilir. Bu deneyin çıktıları 1, 2, 3 ve 4'tür. Deneyin her tekrarından elde edilen sonuçların da bir kümesi vardır. Bu küme sonuçların **evreni**dir. Deney sınırsız olarak tekrarlanabileceğinden evrendeki eleman sayısı sınırsızdır ve tüm elemanlar bilinememektedir; gerçekte belli bir evren yoktur, fakat teorik olarak bir evrenden söz edilmektedir. Bu evreni temsil etmek amacıyla düzgün olduğu söylenen (iddia edilen) dörtyüzlüyü 12 defa gelişigüzel atalım. Bu atışlara ait sonuçlar 2, 2, 1, 4, 2, 3, 3, 4, 1, 1, 1 ve 2 olsun. Bu çıktıların kümesi **örneklemi** oluşturur. Bu kümedeki çıktılardan yararlanılarak dörtyüzlünün düzgün olup olmadığına belli sınırlar içinde karar verilebilir. Bu karar verme sürecinde olasılık teorisinden yararlanılır.

<svg viewBox="0 0 220 180" width="220" height="180" style="max-width: 100%; height: auto; display: block; margin: 0.75rem auto;" role="img" aria-label="Şekil 7.1: Düzgün dörtyüzlü"><polygon points="105,18 28,136 122,158" fill="rgba(100, 149, 237, 0.12)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><polygon points="105,18 122,158 192,116" fill="rgba(100, 149, 237, 0.22)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><line x1="28" y1="136" x2="192" y2="116" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5,4"/><text x="110" y="175" text-anchor="middle" fill="currentColor" font-size="13" font-family="sans-serif">Şekil 7.1</text></svg>

Bu bölümde olasılıkla ilgili bazı temel kavramlar, olasılık kanunları ve şartlı olasılık üzerinde durulmaktadır.

## 7.1 Bazı Temel Kavramlar

Bu kesimde deney, çıktı, olay, örnek nokta, evren ve örneklem kavramları açıklanmaktadır.

### 7.1.1 Deney

Gözlem veya ölçme sonucu elde etme sürecine **deney** denir.

> [!example] Örnekler
> 1. Bir tavla zarı atma ve üste gelen sayıyı gözleme
> 2. Bir öğrencinin çoktan seçmeli bir teste ait cevap kâğıdını puanlama
> 3. Belli bir yerde, belli bir andaki hava sıcaklığını ölçme
> 4. Bir öğrencinin, çoktan seçmeli bir test sorusunu şansla cevaplamasında sonucun "doğru" veya "yanlış" olması
> 5. Bir araştırmada bir cevaplayıcının belli bir konudaki tercihini "daima", "genellikle", "bazen", "arasıra" ve "hiç" seçeneklerinden biri yoluyla alma

Deney sonucu **nicel** veya **nitel** olabilir. Yukarıdakilerden 1., 2. ve 3.'deki deneylerin sonuçları nicel, 4. ve 5.'dekilerin sonuçları da niteldir.

### 7.1.2 Çıktı

Deneyin sonucuna **çıktı** adı verilir.

> [!example] Örnekler
> Yukarıdaki örneklerde belirtilen deneylerin çıktıları şunlardır:
> 1. Tavla zarı atma deneyinin çıktıları, 1, 2, 3, 4, 5 ve 6 sayılarıdır.
> 2. Bir sınıfın bir teste ait cevap kâğıtlarını puanlama deneyinin çıktıları, 25, 37, 35 ... gibi doğal sayılardır.
> 3. Hava sıcaklığını ölçme deneyinin çıktıları, $20^\circ$, $30^\circ$ gibi sayılardır.
> 4. Çoktan seçmeli bir test maddesine verilen cevabın kontrol edilip sonucun doğru veya yanlış olduğunu söyleme deneyinin çıktıları, "doğru" ve "yanlış" ifadeleridir.
> 5. Bir araştırmada belli bir konudaki tercihleri "daima", "genellikle", "bazen", "arasıra", "hiç" seçeneklerinden biriyle belirleme deneyindeki çıktılar, "daima", "genellikle", "bazen", "arasıra" ve "hiç" kelimeleridir.

### 7.1.3 Evren

Bir deneyin çok sayıda tekrarından elde edilen çıktıların kümesine **evren** denir.

> [!example] Örnekler
> Yukarıdaki örneklerde göz önüne alınan durumlara ait bazı evrenler aşağıdaki gibi belirlenebilir:
> 1. Bir tavla zarının yüzlerce defa (sınırsız sayıda) atılması (zar atma deneyinin 100 defa tekrarlanması) sonucunda üste gelen sayıların kümesi
> 2. Bir okuldaki öğrencilerin tümünün bir sınava ait cevap kâğıtlarının puanlanmasından elde edilen puanların kümesi
> 3. Belli bir yerde, belli bir zaman süresi içinde yapılan hava sıcaklığı ölçümlerinin kümesi veya belli bir yerde aynı anda farklı kimselerin yaptığı ölçmelerden elde edilen ölçümlerin kümesi
> 4. 60 maddelik çoktan seçmeli bir testin maddelerine ait "doğru" ve "yanlış" kelimeleriyle veya "1" ve "0" sayılarıyla ifade edilen sonuçların kümesi
> 5. Belli bir insan topluluğunun belli bir konuya ait "daima", "genellikle", "bazen", "arasıra" ve "hiç" şeklindeki tercihlerinin oluşturduğu küme

Evrenin oluşturulmasında tekrar, tavla zarı örneğindekine benzer şekilde, aynı deneyin ard arda yapılması şeklinde olabileceği gibi, farklı objeler üzerinde aynı deneyin yapılması şeklinde de olabilir.

### 7.1.4 Örneklem

Yukarıdaki birinci örnekte, tavla zarının atılması sınırsız olarak tekrarlanabileceğinden çıktıların sayısı sınırsızdır. Bu halde evren, **teorik evren** olarak vardır. Fakat ulaşılabilir değildir. Bazen beşinci örnekte olduğu gibi, evren ulaşılabilir görünmesine rağmen pratik olarak ulaşılabilir değildir veya evrenin tamamına ulaşılması çok zaman alabilir ve ekonomik olmayabilir. Böyle hallerde evrenin tamamı yerine onun temsilcisi olan çıktılar kümesi alınır. Evrenden, onu temsil edecek şekilde seçilen ve evrenden az sayıda çıktıdan oluşturulan kümeye **örneklem** denir.

> [!example] Örnekler
> Yukarıdaki örneklerde sözü edilen evrenlere ait bazı örneklemler şunlar olabilir:
> 1. Tavla zarının 20 defa atılmasından elde edilen sonuçların kümesi
> 2. Bir okulda bir sınava katılan öğrencilerden tesadüfî olarak seçilen 50'sine ait puanların kümesi
> 3. Belli bir yerde ve belli bir günde yapılan 5 hava sıcaklığı ölçümünün kümesi
> 4. 60 maddelik bir testten tesadüfî olarak seçilen 10 maddeye verilen cevaplara ait "doğru" ve "yanlış" veya "1", "0"lardan oluşan küme
> 5. Bir yerleşme yerinden seçilen 2000 kişinin belli bir konuya ait "daima", "genellikle", "bazen", "arasıra", "hiç" şeklindeki tercihlerinin kümesi

İstatistikte evrene ait sonuçlara varılmak istenir. Ancak yukarıdaki açıklamalardan da anlaşılacağı gibi, evrene ulaşmak bazen çok pahalı, zaman alıcı veya imkânsızdır. Hatta bazı hallerde evrene ait tüm çıktılar sağlanıncaya kadar çalışma önemini kaybedebilir. Örneğin seçimden üç gün önce yapılacak bir kamuoyu yoklamasında bütün seçmenlerin hangi partiye oy verecekleri hakkındaki bilgiyi toplamak ve bilgiyi işlemek üç güne sığdırılamayıp sonuçlar seçimden önce alınamayabilir. Böyle bir durumda da kamuoyu yoklaması önemini kaybeder.

Uygun şekilde oluşturulan bir örneklemden alınan bilgiler yardımıyla evrenle ilgili sonuçlar kestirilebilir. Burada olasılık teorisinden yararlanılır. Olasılık teorisi, örneklem bilgilerini evrene genellemede başvurulan metot ve teknikleri içerir.

### 7.1.5 Olay

Deneyin sonucu bir **olay**dır. Her çıktı bir olay olabileceği gibi, birden fazla çıktı da bir olayı oluşturabilir. Olaylar deneylerin çıktıları olduğundan kümelerle gösterilebilir. Olaylar genellikle alfabenin büyük harfleriyle adlandırılır.

> [!example] Örnekler
> 1. Tavla zarı atma deneyinde:
>    - $O_1$: 1 sayısının gözlenmesi, $O_1 = \{1\}$
>    - $O_2$: 2 sayısının gözlenmesi, $O_2 = \{2\}$
>    - $\vdots$
>    - $O_6$: 6 sayısının gözlenmesi, $O_6 = \{6\}$
>    - $A$: Bir çift sayının gözlenmesi, $A = \{2, 4, 6\}$
>    - $B$: 4'ten büyük bir sayı gözlenmesi, $B = \{5, 6\}$
> 2. İnsanların belli bir konudaki tercihlerini alma deneyinde:
>    - $O_1$: Tercihin "daima" olması, $O_1 = \{\text{daima}\}$
>    - $O_2$: Tercihin "genellikle" olması, $O_2 = \{\text{genellikle}\}$
>    - $O_3$: Tercihin "bazen" olması, $O_3 = \{\text{bazen}\}$
>    - $O_4$: Tercihin "arasıra" olması, $O_4 = \{\text{arasıra}\}$
>    - $O_5$: Tercihin "hiç" olması, $O_5 = \{\text{hiç}\}$
>    - $C$: Tercihin "en az" veya "bazen" olması, $C = \{\text{en az, bazen}\}$
>    - $D$: Tercihin "arasıra" veya "hiç" olması, $D = \{\text{arasıra, hiç}\}$

Yukarıdaki örneklerde de görüldüğü gibi, bazı olayların bir tek çıktısı vardır ve başka olaylara ayrıştırılamazlar; bazıları da birden çok çıktının bir araya gelmesiyle oluşmuştur.

**Basit ve Birleşik Olaylar:** Bir tek çıktısı olan ve kendisinden başka olaylara ayrıştırılamayan olaylara **basit olay**; birden fazla basit olaydan oluşan olaylara da **birleşik olay** denir. Yukarıdaki örneklerden birincisinde $O_1, O_2, \dots, O_6$ olayları basit, $A$ ve $B$ olayları birleşiktir. İkinci örnekteki $O_1, O_2, \dots, O_5$ basit; $C$ ve $D$ olayları da birleşiktir.

### 7.1.6 Muhtemel Olay

Bir deneyden çıkabilecek her basit olaya **muhtemel olay** denir.

> [!example] Örnekler
> 1. Zar atma deneyinde $O_1, O_2, \dots, O_6$'dan her biri bir muhtemel olaydır.
> 2. İnsanların belli bir konudaki tercihlerini alma deneyinde $O_1, O_2, \dots, O_5$ olaylarının her biri birer muhtemel olaydır.
> 3. Sonraki günün yağışlı olması bir muhtemel olaydır.

### 7.1.7 Örnek Uzay

Bir deneydeki tüm muhtemel olayların kümesine **örnek uzay** denir. Bir örnek uzayı oluşturan muhtemel olaylar birer nokta ile gösterilirse bu noktalara **örnek noktalar** adı verilir. Örnek uzay örnek noktaların kümesidir. Örnek noktalar yardımıyla olaylar ve örnek uzay Venn şemasıyla gösterilebilir. Venn şeması olayların ve olaylar arasındaki bazı ilişkilerin görülmesinde kolaylık sağlar.

> [!example] Örnekler
> 1. Zar atma deneyinde $1, 2, 3, 4, 5$ ve $6$ sayılarının gözlenmesi olayları $O_1, O_2, \dots, O_6$ olduğuna göre, örnek uzay ($S$),
>    $$S = \{1, 2, 3, 4, 5, 6\}$$
>    kümesidir. Bu kümenin elemanları olan $1, 2, 3, 4, 5, 6$ da örnek noktalardır. $S$ örnek uzayı Venn şeması ile Şekil 7.2'deki gibi gösterilebilir.
>
> <svg viewBox="0 0 220 110" width="220" height="110" style="max-width: 100%; height: auto; display: block; margin: 0.5rem auto;" role="img" aria-label="Şekil 7.2: Zar atma örnek uzayı Venn şeması"><ellipse cx="110" cy="46" rx="92" ry="34" fill="rgba(100, 149, 237, 0.10)" stroke="currentColor" stroke-width="1.6"/><circle cx="52" cy="48" r="2" fill="currentColor"/><text x="60" y="52" fill="currentColor" font-size="13">1</text><circle cx="102" cy="30" r="2" fill="currentColor"/><text x="110" y="34" fill="currentColor" font-size="13">3</text><circle cx="148" cy="34" r="2" fill="currentColor"/><text x="156" y="38" fill="currentColor" font-size="13">2</text><circle cx="80" cy="64" r="2" fill="currentColor"/><text x="88" y="68" fill="currentColor" font-size="13">4</text><circle cx="122" cy="54" r="2" fill="currentColor"/><text x="130" y="58" fill="currentColor" font-size="13">5</text><circle cx="158" cy="58" r="2" fill="currentColor"/><text x="166" y="62" fill="currentColor" font-size="13">6</text><text x="110" y="100" text-anchor="middle" fill="currentColor" font-size="13">Şekil 7.2</text></svg>
>
> 2. Tek zar atma deneyinde bir çift sayının gözlenmesi olayı
>    $$S = \{2, 4, 6\}$$
>    kümesidir ve bu uzaya ait Venn şeması Şekil 7.3'teki gibidir.
>
> <svg viewBox="0 0 200 105" width="200" height="105" style="max-width: 100%; height: auto; display: block; margin: 0.5rem auto;" role="img" aria-label="Şekil 7.3: Tek zar atma çift sayı Venn şeması"><ellipse cx="100" cy="42" rx="74" ry="30" fill="rgba(100, 149, 237, 0.10)" stroke="currentColor" stroke-width="1.6"/><circle cx="62" cy="45" r="2" fill="currentColor"/><text x="70" y="49" fill="currentColor" font-size="13">2</text><circle cx="110" cy="34" r="2" fill="currentColor"/><text x="118" y="38" fill="currentColor" font-size="13">4</text><circle cx="112" cy="56" r="2" fill="currentColor"/><text x="120" y="60" fill="currentColor" font-size="13">6</text><text x="100" y="95" text-anchor="middle" fill="currentColor" font-size="13">Şekil 7.3</text></svg>
>
> 3. İki parayı aynı anda atma deneyinde:
>    a. Basit olaylar: $O_1 = \{YY\}$, $O_2 = \{YT\}$, $O_3 = \{TY\}$, $O_4 = \{TT\}$
>    b. Örnek uzay: $S = \{YY, YT, TY, TT\}$. Örnek uzaya ait Venn şeması Şekil 7.4'te görüldüğü gibidir.
>
> <svg viewBox="0 0 210 110" width="210" height="110" style="max-width: 100%; height: auto; display: block; margin: 0.5rem auto;" role="img" aria-label="Şekil 7.4: İki para atma örnek uzayı Venn şeması"><ellipse cx="105" cy="45" rx="82" ry="33" fill="rgba(100, 149, 237, 0.10)" stroke="currentColor" stroke-width="1.6"/><circle cx="56" cy="36" r="2" fill="currentColor"/><text x="63" y="40" fill="currentColor" font-size="13">YT</text><circle cx="122" cy="36" r="2" fill="currentColor"/><text x="129" y="40" fill="currentColor" font-size="13">TT</text><circle cx="56" cy="58" r="2" fill="currentColor"/><text x="63" y="62" fill="currentColor" font-size="13">YY</text><circle cx="122" cy="58" r="2" fill="currentColor"/><text x="129" y="62" fill="currentColor" font-size="13">TY</text><text x="105" y="100" text-anchor="middle" fill="currentColor" font-size="13">Şekil 7.4</text></svg>
>
>    c. En çok iki tura gelmesi olayı $A = \{YT, TY, TT\}$'dir. Bu olaya ait Venn şeması da Şekil 7.5'te görüldüğü gibidir.
>
> <svg viewBox="0 0 240 120" width="240" height="120" style="max-width: 100%; height: auto; display: block; margin: 0.5rem auto;" role="img" aria-label="Şekil 7.5: En çok iki tura gelmesi olayı Venn şeması"><ellipse cx="120" cy="50" rx="102" ry="38" fill="rgba(100, 149, 237, 0.08)" stroke="currentColor" stroke-width="1.6"/><text x="24" y="20" fill="currentColor" font-size="13" font-style="italic">S</text><ellipse cx="144" cy="50" rx="68" ry="28" fill="rgba(100, 149, 237, 0.22)" stroke="currentColor" stroke-width="1.5"/><text x="80" y="24" fill="currentColor" font-size="13" font-style="italic">A</text><circle cx="38" cy="54" r="2" fill="currentColor"/><text x="44" y="58" fill="currentColor" font-size="13">YY</text><circle cx="102" cy="44" r="2" fill="currentColor"/><text x="109" y="48" fill="currentColor" font-size="13">YT</text><circle cx="156" cy="44" r="2" fill="currentColor"/><text x="163" y="48" fill="currentColor" font-size="13">TT</text><circle cx="132" cy="64" r="2" fill="currentColor"/><text x="139" y="68" fill="currentColor" font-size="13">TY</text><text x="120" y="108" text-anchor="middle" fill="currentColor" font-size="13">Şekil 7.5</text></svg>

Yukarıdaki örneklerden 2 ve 3.'de görüldüğü gibi birleşik olay, Venn şemasında, örnek noktaların oluşturduğu küme ile gösterilebilir. Bu durumda her birleşik olay örnek uzayın bir alt kümesidir.

## 7.2 Olasılık

Bir zarın defalarca atılmasından elde edilen çıktıların evrenini dikkate alalım. Bu evrende çıktıların bir kısmı 1, bir kısmı 2, ..., bir kısmı da 6'dır. Diğer bir deyişle evreni oluşturan elemanların her bir kısmı veya her bir olay deneyin belli sayıda tekrarından elde edilen çıktılardan oluşur. Yani olay, evrenin bir parçasıdır (Şekil 7.6). Bu tekrarda evrenin kaçta kaçı olduğunu belirten sayı (oran veya yüzde) bu olayın **olasılığı** olarak adlandırılır. Formal olarak olasılık şöyle tanımlanabilir:

<svg viewBox="0 0 240 120" width="240" height="120" style="max-width: 100%; height: auto; display: block; margin: 0.5rem auto;" role="img" aria-label="Şekil 7.6: Zar atma evreni parçaları"><defs><clipPath id="clip76"><ellipse cx="120" cy="48" rx="95" ry="36"/></clipPath></defs><ellipse cx="120" cy="48" rx="95" ry="36" fill="rgba(100, 149, 237, 0.10)" stroke="none"/><g clip-path="url(#clip76)" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M 64,10 Q 74,48 56,88"/><path d="M 122,10 Q 112,30 108,45"/><path d="M 67.3,44.6 Q 88,43 108,45"/><path d="M 108,45 Q 118,65 104,88"/><path d="M 108,45 Q 138,54 168,46.5"/><path d="M 164,12 Q 162,46 184,82"/></g><ellipse cx="120" cy="48" rx="95" ry="36" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="44" y="52" text-anchor="middle" fill="currentColor" font-size="13">1</text><text x="90" y="31" text-anchor="middle" fill="currentColor" font-size="13">4</text><text x="86" y="67" text-anchor="middle" fill="currentColor" font-size="13">2</text><text x="140" y="32" text-anchor="middle" fill="currentColor" font-size="13">6</text><text x="140" y="69" text-anchor="middle" fill="currentColor" font-size="13">5</text><text x="190" y="51" text-anchor="middle" fill="currentColor" font-size="13">3</text><text x="120" y="106" text-anchor="middle" fill="currentColor" font-size="13">Şekil 7.6</text></svg>

> [!note] Tanım
> Bir deneyin çok sayıdaki tekrarında, bir olayın gözlenme oranına o olayın **olasılığı** denir.

Yukarıdaki tanım,

$$
P(A) = \frac{n(A)}{n} \quad ; \quad
\begin{aligned}
P(A) &: A \text{ olayının olasılığı} \\
A &: \text{Dikkate alınan olay} \\
n(A) &: A \text{ olayının gözlenme sayısı} \\
n &: \text{Gözlem sayısı}
\end{aligned}
\tag{7.1}
$$

ifadesiyle yazılabilir.

Uygulamada evren ve evrenin parçaları tam olarak belli değildir. Bu sebeple olayların olasılıkları da tam olarak bilinemez. Ancak örnek uzaydaki örnek noktalara ait olasılıklar matematiksel olarak verilmiş kabul edilir. Örneğin zar atma deneyinde örnek uzay

$$S = \{O_1, O_2, O_3, O_4, O_5, O_6\} = \{1, 2, 3, 4, 5, 6\}$$

dır. $O_1$ olayının olasılığı, deneyin çok sayıda yapıldığı varsayımı altında

$$P(O_1) = \frac{O_1 \text{ gelme sayısı}}{\text{toplam atış sayısı}} = \frac{1}{6}$$

dır. Buradaki $\frac{1}{6}$ olasılığı belli sayıda deneyle tam olarak elde edilemez. Ancak deney sayısı arttıkça bu sayıya yaklaşılır. Bu durum matematiksel olarak limit kavramıyla açıklanabilir ve aşağıdaki gibi ifade edilebilir:

$$P(O_1) = \lim_{\text{Deney sayısı} \to \infty} \frac{O_1 \text{ gelme sayısı}}{\text{deney sayısı}} \tag{7.2}$$

Benzer şekilde bir $A$ olayının $P(A)$ olasılığı da

$$P(A) = \lim_{N \to \infty} \frac{n(A)}{N}$$

şeklinde yazılabilir. Buna göre örneğimiz için

$$P(O_1) = P(O_2) = P(O_3) = P(O_4) = P(O_5) = P(O_6) = \frac{1}{6}$$

dır.

Buradan olasılığın aşağıdaki klâsik tanımına ulaşılır:

> [!note] Olasılığın Klâsik Tanımı
> Bir deneyin $N$ muhtemel sonucundan $n(A)$ tanesi $A$ olayı olduğuna göre $P(A)$ olasılığı:
>
> $$P(A) = \frac{A \text{ olayına ait sonuçların sayısı}}{\text{muhtemel bütün sonuçların sayısı}} \tag{7.3}$$

> [!example] Örnekler
> 1. Zar atma deneyinde 4 gelme olayının olasılığı, 4 gelme sayısı 1, muhtemel sonuçların sayısı 6 olduğundan
>    $$P(A) = \frac{1}{6}$$
>    dır.
> 2. İçinde 4 kırmızı, 5 beyaz bilye bulunan bir torbadan yapılacak bir çekilişte, çekilen bir bilyenin beyaz olma olasılığı
>    $$P(A) = \frac{4}{9}$$
>    dur.
> 3. Beş seçenekli çoktan seçmeli bir test maddesini gelişigüzel cevaplayan bir öğrencinin cevabının doğru olması olasılığı
>    $$P(A) = \frac{1}{5}$$
>    tir.

Olasılık ile, örnek uzayın noktalarına, bu noktalara ait olayların olasılıkları denilen birer reel sayı karşı getirilmektedir. Böylece olaylarla reel sayılar arasında bir eşleme yapılmaktadır. Bu eşleme olayların tanım, olasılıklarının değer (görüntü) kümesini oluşturduğu bir fonksiyondur. Bu fonksiyona **olasılık fonksiyonu** denir.

### 7.2.1 Olasılık Kanunları

Önceki kesimde olasılık, evrenin parçalarının tamamına oranı olarak tanımlandı. Bir evrene ait parçalar boş olma ile evrenin tamamını içine alacak kadar çeşitli büyüklüklerde olabileceğinden, bir $O$ olayının $P(O)$ olasılığı $0$ ile $1$ arasındadır:

$$0 \le P(O) \le 1 \tag{7.4}$$

Diğer taraftan tüm parçalar evrenin tamamını oluşturacağından, örnek uzaydaki bütün olayların olasılıkları toplamı

$$\sum_{S} P(O) = 1 \tag{7.5}$$

dir.

> [!note] Olasılık Kanunları
> Yukarıdaki son iki ifade **olasılık kanunları** olarak adlandırılır. Bunlardan birinciye göre, bir olayın olasılığı $0$ ile $1$ arasında bir sayıdır; diğer bir deyişle olasılık $0$'dan küçük ve $1$'den büyük olamaz. İkinciye göre de, örnek uzaya ait muhtemel tüm olayların olasılıkları toplamı $1$'e eşittir.

### 7.2.2 Bir Olayın Olasılığı

Bir $A$ olayının olasılığı, bu olayı oluşturan örnek noktaların olasılıkları toplamına eşittir.

> [!example] Örnekler
> 1. Tek zar atma deneyinde sonucun 2'den büyük çıkması olasılığı nedir?
>    Tek zar atma deneyinde örnek uzay $S = \{1, 2, 3, 4, 5, 6\}$'dır.
>    $A$ olayı sonucun 2'den büyük çıkması olduğuna göre,
>    $$A = \{3, 4, 5, 6\}$$
>    dır. $A$ olayı 3, 4, 5 ve 6 çıkması olaylarından oluştuğundan,
>    $$P(A) = P(3) + P(4) + P(5) + P(6) = \frac{1}{6} + \frac{1}{6} + \frac{1}{6} + \frac{1}{6} = \frac{4}{6} = \frac{2}{3}$$
>    tür.
>
> 2. İki parayı birlikte atma deneyinde bir yazı gelme olasılığı nedir?
>    - Deney: İki paranın aynı anda atılması
>    - Örnek uzay: $S = \{YY, YT, TY, TT\}$
>    - $A$ Olayı: Bir yazı gelme. $A = \{YT, TY\}$
>    $$P(A) = P(YT) + P(TY) = \frac{1}{4} + \frac{1}{4} = \frac{1}{2}$$
>    dir (Şekil 7.7).
>
> <svg viewBox="0 0 240 115" width="240" height="115" style="max-width: 100%; height: auto; display: block; margin: 0.5rem auto;" role="img" aria-label="Şekil 7.7: İki para atma bir yazı gelme olayı Venn şeması"><ellipse cx="120" cy="48" rx="100" ry="36" fill="rgba(100, 149, 237, 0.08)" stroke="currentColor" stroke-width="1.6"/><text x="26" y="20" fill="currentColor" font-size="13" font-style="italic">S</text><ellipse cx="120" cy="48" rx="44" ry="26" fill="rgba(100, 149, 237, 0.22)" stroke="currentColor" stroke-width="1.5"/><text x="74" y="24" fill="currentColor" font-size="13" font-style="italic">A</text><circle cx="38" cy="52" r="2" fill="currentColor"/><text x="45" y="56" fill="currentColor" font-size="13">YY</text><circle cx="98" cy="42" r="2" fill="currentColor"/><text x="105" y="46" fill="currentColor" font-size="13">YT</text><circle cx="118" cy="60" r="2" fill="currentColor"/><text x="125" y="64" fill="currentColor" font-size="13">TY</text><circle cx="178" cy="52" r="2" fill="currentColor"/><text x="185" y="56" fill="currentColor" font-size="13">TT</text><text x="120" y="104" text-anchor="middle" fill="currentColor" font-size="13">Şekil 7.7</text></svg>
>
> 3. Bir para ile bir zarın birlikte atılması deneyinde bir tura ($T$) ve 3'ten büyük bir sayı gelmesi olasılığı kaçtır?
>    - Deney: Bir zarın ve bir paranın birlikte atılması
>    - Örnek uzay: $S = \{Y1, Y2, Y3, Y4, Y5, Y6, T1, T2, T3, T4, T5, T6\}$
>    - Olay: $A = \{T4, T5, T6\}$
>    - Olasılık:
>    $$P(A) = P(T4) + P(T5) + P(T6) = \frac{1}{12} + \frac{1}{12} + \frac{1}{12} = \frac{1}{4}$$
>    dir (Şekil 7.8).
>
> <svg viewBox="0 0 280 125" width="280" height="125" style="max-width: 100%; height: auto; display: block; margin: 0.5rem auto;" role="img" aria-label="Şekil 7.8: Para ve zar birlikte atma olayı Venn şeması"><ellipse cx="140" cy="52" rx="126" ry="42" fill="rgba(100, 149, 237, 0.08)" stroke="currentColor" stroke-width="1.6"/><text x="30" y="20" fill="currentColor" font-size="13" font-style="italic">S</text><ellipse cx="204" cy="52" rx="48" ry="26" fill="rgba(100, 149, 237, 0.22)" stroke="currentColor" stroke-width="1.5"/><text x="155" y="26" fill="currentColor" font-size="13" font-style="italic">A</text><circle cx="28" cy="54" r="1.8" fill="currentColor"/><text x="33" y="58" fill="currentColor" font-size="11">Y2</text><circle cx="44" cy="72" r="1.8" fill="currentColor"/><text x="49" y="76" fill="currentColor" font-size="11">Y1</text><circle cx="52" cy="40" r="1.8" fill="currentColor"/><text x="57" y="44" fill="currentColor" font-size="11">T1</text><circle cx="80" cy="28" r="1.8" fill="currentColor"/><text x="85" y="32" fill="currentColor" font-size="11">T3</text><circle cx="76" cy="58" r="1.8" fill="currentColor"/><text x="81" y="62" fill="currentColor" font-size="11">Y4</text><circle cx="86" cy="80" r="1.8" fill="currentColor"/><text x="91" y="84" fill="currentColor" font-size="11">T2</text><circle cx="108" cy="58" r="1.8" fill="currentColor"/><text x="113" y="62" fill="currentColor" font-size="11">Y6</text><circle cx="122" cy="80" r="1.8" fill="currentColor"/><text x="127" y="84" fill="currentColor" font-size="11">Y5</text><circle cx="122" cy="26" r="1.8" fill="currentColor"/><text x="127" y="30" fill="currentColor" font-size="11">Y3</text><circle cx="172" cy="46" r="1.8" fill="currentColor"/><text x="177" y="50" fill="currentColor" font-size="11">T4</text><circle cx="206" cy="46" r="1.8" fill="currentColor"/><text x="211" y="50" fill="currentColor" font-size="11">T5</text><circle cx="194" cy="66" r="1.8" fill="currentColor"/><text x="199" y="70" fill="currentColor" font-size="11">T6</text><text x="140" y="114" text-anchor="middle" fill="currentColor" font-size="13">Şekil 7.8</text></svg>

Yukarıda olasılıklar hesaplanırken örnek noktalar, olaylar ve örnek uzaylar kolayca oluşturulabilecek şekilde seçildi. Olaylar ve örnek uzaylar her zaman kolayca ve kısaca yazılamaz. Örnek uzaya ve ilgilenilen olaya ait örnek noktaların sayısının bulunmasında matematikteki bazı hesaplama kurallarından yararlanılır.

## 7.3 Hesaplama Kuralları

İlgilenilen ve muhtemel tüm olayların sayılarının hesaplanmasında, (1) biri $m$, diğeri $n$ elemanlı iki kümenin elemanlarından yapılabilecek ikililerin sayısı, (2) permütasyon ve (3) kombinasyon kavramlarından yararlanılır. Bu üç kavrama ait hesaplama ifadeleri matematikte teoremlerle verilmiş ve ispatlanmıştır. İlgilenenler, ispat için bir lise matematik kitabına bakabilirler.

### 7.3.1 İki Kümenin Elemanlarından Yapılabilecek İkililerin Sayısı

Biri $m$, diğeri $n$ elemanlı iki kümenin elemanlarından yapılabilecek tüm ikililerin sayısı Kesim 1.2.2.2'de açıklanan çarpma ilkesine göre hesaplanabilir.

> [!info]- Kaynak: Kesim 1.2.2.2 — Çarpma İlkesi
> Yukarıda iki kümenin karteziyen çarpımı bulunurken, çarpım kümesinin eleman sayısı (1.2) eşitliğiyle ifade edildi. Bazen iki veya daha çok kümedeki elemanlardan oluşturulan ikili, üçlü, ..., $n$'lilerin sayısına ihtiyaç duyulur. Eleman sayıları $n_1$ ve $n_2$ olan iki kümeden oluşturulabilecek bütün ikililerin sayısı
>
> $$n_1 \cdot n_2 \tag{1.4}$$
>
> dir.
>
> Yukarıdaki ilke genişletilerek her birinden birer defa birer eleman alınmak üzere $K$ kümeden yapılabilecek bütün $k$'lıların sayısı
>
> $$n_1 \cdot n_2 \cdot \dots \cdot n_K \quad ; \quad n_1, n_2, \dots, n_K: \text{Kümelerin eleman sayısı} \tag{1.5}$$
>
> biçiminde yazılabilir.
>
> **Örnek:** Bir $A$ şehrinden $B$ şehrine $3$, $B$ şehrinden de $C$ şehrine $2$ farklı yoldan gidilebiliyorsa, $A$ şehrinden $C$ şehrine, $B$ şehrinden geçmek suretiyle kaç farklı yolla gidilebilir?
>
> Burada, $A$'dan $B$'ye giden yollar bir küme ve $B$'den $C$'ye giden yollar başka bir küme oluşturur. $B$'den geçmek suretiyle $A$'dan $C$'ye giden farklı yollar, bu iki kümenin karteziyen çarpımıdır. Aranan yolların sayısı (1.4) eşitliği yardımıyla $3 \cdot 2 = 6$ bulunur.
>
> ```mermaid
> flowchart LR
>     A((A)) -->|1| B((B))
>     A -->|2| B
>     A -->|3| B
>     B -->|1| C((C))
>     B -->|2| C
> ```
>
> Gerçekten, $A$'dan $B$'ye giden yollar $1, 2, 3$ ve $B$'den $C$'ye giden yollar $1, 2$ ile kodlanırsa, $A$'dan $C$'ye giden bütün yollar:
>
> | | | |
> |---|---|---|
> | 11 | 21 | 31 |
> | 12 | 22 | 32 |
>
> biçiminde yazılabilir. Bu yolların sayısı $3 \cdot 2 = 6$'dır.

Gerçekten (1.4) eşitliği gereği, $a_1, a_2, \dots, a_m$ elemanları ile $b_1, b_2, \dots, b_n$ elemanlarından yapılabilecek bütün ikililerin sayısı

$$\underbrace{m \cdot n}_{\text{tane}} \tag{7.6}$$

dir. Bu ifade (1.5) eşitliği yardımıyla üçlüler ve daha çoklulara genellenebilir. Genel olarak elemanlarının sayıları $m, n, \dots, t$ olan

$$\{a_1, a_2, \dots, a_m\}, \; \{b_1, b_2, \dots, b_n\}, \; \dots, \; \{c_1, c_2, \dots, c_t\}$$

gibi $r$ kümenin elemanlarından yapılabilecek bütün $r$'lilerin sayısı

$$\underbrace{m \cdot n \cdot \dots \cdot t}_{\text{tane}} \tag{7.7}$$

dir.

> [!example] Örnekler
> 1. İki zarı birlikte atma deneyindeki örnek uzayın eleman sayısı kaçtır?
>    Zarlardan her birine ait muhtemel hal sayılarını $m$ ve $n$ ile gösterirsek $m = n = 6$'dır. Buradan,
>    $$m \cdot n = 6 \cdot 6 = 36$$
>    bulunur.
>
> 2. Bir para ve bir zarı birlikte atma deneyinde örnek uzayın eleman sayısı kaçtır?
>    Para atma deneyinde muhtemel hal sayısı $m = 2$ ve zardaki de $n = 6$ olduğundan örnek uzaydaki eleman sayısı
>    $$m \cdot n = 2 \cdot 6 = 12$$
>    dir.
>
> 3. Her biri 5 seçenekli 3 çoktan seçmeli test maddesinin şansla cevaplandırılması durumunda cevabın doğru ($D$) ve yanlış ($Y$) olması haline göre düzenlenecek örnek uzayın kaç elemanı vardır?
>    3 sorunun her biri için sonuç "$D$" veya "$Y$"den biri olacağından muhtemel hallerin sayısı, 1. madde için $m = 2$, 2. madde için $n = 2$ ve 3. madde için de $t = 2$'dir. Örnek uzayın eleman sayısı çarpma kuralına göre
>    $$m \cdot n \cdot t = 2 \cdot 2 \cdot 2 = 2^3 = 8$$
>    bulunur.

### 7.3.2 Permütasyon

Kesim 1.2.2.3'te açıklandığı gibi, $n$ elemanın sıralı her düzenine bir **permütasyon** denir.

> [!info]- Kaynak: Kesim 1.2.2.3 — Permütasyon
> $n$ elemanın farklı sıralanışlarının her birine **permütasyon (sıradüzen)** denir. Örneğin $A, B, C$ ve $D$ gibi dört harfin her bir sıralanışı bu harflerin bir permütasyonudur. Bu dört harfin bütün permütasyonları:
>
> | | | | |
> |---|---|---|---|
> | ABCD | BACD | CABD | DABC |
> | ABDC | BADC | CADB | DACB |
> | ACBD | BCAD | CBAD | DBAC |
> | ACDB | BCDA | CBDA | DBCA |
> | ADBC | BDAC | CDAB | DCAB |
> | ADCB | BDCA | CDBA | DCBA |
>
> dır.
>
> Bir grup elemanın permütasyonlarının sayısına istatistikte ihtiyaç duyulur. Sıralanan elemanların sayısının fazla olması halinde bu sıralamaların yapılması ve daha sonra sayılması çok zaman alıcı olur. Bunun yerine sıralamayı yapmadan permütasyonların sayısının bulunması yoluna gidilir. $n$ elemanın permütasyonlarının sayısını bulalım:
>
> - $n = 1$ olsun (1 elemanın permütasyonlarının sayısı): Bir $A$ elemanının bütün farklı sıralanışları $A$'dan ibarettir. O halde $1$ elemanın permütasyonlarının sayısı $1$'dir.
> - $n = 2$ olsun (2 elemanın permütasyonlarının sayısı): İkinci eleman bir elemanın önüne ve arkasına konulabileceğinden $2$ elemanın permütasyonlarının sayısı $2 \cdot 1 = 2$'dir. Gerçekten, $A$ ve $B$ gibi iki elemanın bütün farklı sıralanışları $AB$, $BA$'dır.
> - $n = 3$ olsun (3 elemanın permütasyonlarının sayısı): Üçüncü eleman, önceki $2$ sıralanışın her birine $3$ farklı şekilde yerleştirileceğinden $3$ elemanın permütasyonlarının sayısı $3 \cdot 2 \cdot 1 = 6$'dır. Gerçekten $A, B$ ve $C$ gibi $3$ elemanın bütün farklı sıralanışları $CAB, ACB, ABC, CBA, BCA, BAC$'dır.
> - $n = 4$ olsun (4 elemanın permütasyonlarının sayısı): Dördüncü eleman, önceki $3$ sıralanışın her birine $4$ farklı şekilde yerleştirileceğinden $4$ elemanın permütasyonlarının sayısı $4 \cdot 3 \cdot 2 \cdot 1 = 24$'tür.
>
> Böyle devam edilirse $n$ elemanın permütasyonlarının sayısı için
>
> $$n \cdot (n-1) \cdot (n-2) \cdot \dots \cdot 3 \cdot 2 \cdot 1 \tag{1.6}$$
>
> sonucuna ulaşılır. Bu ifade $1$'den $n$'e kadar olan sayıların çarpımıdır. Bu çarpım $n!$ biçiminde gösterilir. Buradan, $n$ elemanın permütasyonlarının sayısı
>
> $$n! = n \cdot (n-1) \cdot (n-2) \cdot \dots \cdot 3 \cdot 2 \cdot 1 \tag{1.7}$$
>
> ifadesiyle hesaplanabilir. Bu ifadedeki $n!$, $1$'den $n$'e kadar olan sayıların çarpımını gösterir ve "$n$ faktöriyel" şeklinde okunur.
>
> İstatistikte $n$ elemanın $r < n$ olmak üzere $r$ tanesinden oluşturulacak permütasyonların sayısına da ihtiyaç duyulur. $n$ elemanın $r$'li permütasyonlarının sayısı
>
> $$P_r^n = \frac{n!}{(n-r)!} \quad , \quad
> \begin{aligned}
> n &: \text{Eleman sayısı} \\
> r &: \text{Oluşturulacak her gruptaki eleman sayısı}
> \end{aligned}
> \tag{1.8}$$
>
> dir.
>
> **Örnekler:**
> 1. Bir apartmandaki 7 otomobil sıra önemli olmak üzere kaç farklı şekilde bir sıra halinde park edilebilir?
>    $$7! = 7 \cdot 6 \cdot 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1 = 5040$$
> 2. $4, 5, 7, 8$ ve $9$ rakamlarından $3$ basamaklı ve herhangi bir rakam tekrar etmemek suretiyle kaç tane $3$ basamaklı sayı yazılabilir?
>    Burada $5$ farklı eleman vardır. Herhangi bir rakamın tekrar kullanılmayacağı belirtildiğine göre, bu elemanlardan $3$ tanesiyle yapılacak farklı sıralamaların sayısı istenmektedir. $5$ elemanın $3$'erli permütasyonlarının sayısı
>    $$P_3^5 = \frac{5!}{(5-3)!} = \frac{5!}{2!} = \frac{5 \cdot 4 \cdot 3 \cdot 2 \cdot 1}{1 \cdot 2} = 60$$
>    bulunur.

$n$ elemanın permütasyonlarının sayısı

$$n! = n \cdot (n-1) \cdot (n-2) \cdot \dots \cdot 3 \cdot 2 \cdot 1 \tag{7.8}$$

ve $n$ elemandan yapılabilecek $r$'li ($r < n$) permütasyonların sayısı da (1.8) eşitliğiyle

$$P_r^n = \frac{n!}{(n-r)!} \tag{7.9}$$

ifadesiyle verildi.

> [!example] Örnekler
> 1. $A, B, C, D$ ve $E$ ile gösterilen $5$ otomobilin sıralanmalarının sayısı
>    $$5! = 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1 = 120$$
>    dir.
>
> 2. Önceki örnekteki $5$ otomobilin $3$'lü sıralanmalarının sayısı
>    $$P_3^5 = 5 \cdot 4 \cdot 3 = 60$$
>    tır.

### 7.3.3 Kombinasyon

Kesim 1.2.2.4'te de belirtildiği gibi, $n$ elemandan $r$ tanesi alınarak sıra önemli olmadan yapılan her gruba $n$ elemanın $r$'li bir **kombinasyonu** denir.

> [!info]- Kaynak: Kesim 1.2.2.4 — Kombinasyon
> $n$ elemandan sıra göz önüne alınmadan yapılan her $r$ elemanlı gruba, $n$ elemanın $r$'li **kombinasyonu** denir. $n$ elemanın $r$'li kombinasyonlarının sayısı, $C_r^n$ kombinasyonların sayısını göstermek üzere,
>
> $$C_r^n = \frac{n!}{(n-r)! \cdot r!} \quad ; \quad
> \begin{aligned}
> n &: \text{Kümedeki eleman sayısı} \\
> r &: \text{Bir gruptaki eleman sayısı}
> \end{aligned}
> \tag{1.9}$$
>
> eşitliği yardımıyla hesaplanır. Son eşitlik, $n$ elemandan yapılabilecek ($r \le n$) $r$ elemanlı grupların sayısının hesaplanmasında kullanılır.
>
> **Örnekler:**
> 1. İsimleri $A, B, C$ olan üç kişiden yapılabilecek:
>    a. Üçlü grupları
>    b. İkili grupları
>    yazınız. Grupların sayılarını hesaplayınız, yazdığınız grupların sayıları ile hesaplama yoluyla bulduğunuz sonuçları karşılaştırınız.
> 2. $7$ eleman kaç değişik şekilde $4$'erli gruplara ayrılabilir?
>    $$C_4^7 = \frac{7!}{(7-4)! \cdot 4!} = \frac{7!}{3! \cdot 4!} = \frac{1 \cdot 2 \cdot 3 \cdot 4 \cdot 5 \cdot 6 \cdot 7}{(1 \cdot 2 \cdot 3) \cdot (1 \cdot 2 \cdot 3 \cdot 4)} = 35$$
> 3. $12$ oyuncusu olan bir basketbol çalıştırıcısı oyuna başlayacak ilk $5$ oyuncuyu kaç değişik şekilde çıkarabilir?
>    Buradaki durum $12$ oyuncunun kaç değişik şekilde $5$'erli olarak gruplandırılabileceğidir. Bu, $12$'nin $5$'erli kombinasyonlarının sayısıdır. Bu sayı
>    $$C_5^{12} = \frac{12!}{(12-5)! \cdot 5!} = \frac{12!}{7! \cdot 5!} = \frac{12 \cdot 11 \cdot 10 \cdot 9 \cdot 8 \cdot 7 \cdot 6 \cdot 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1}{(1 \cdot 2 \cdot 3 \cdot 4 \cdot 5 \cdot 6 \cdot 7) \cdot (1 \cdot 2 \cdot 3 \cdot 4 \cdot 5)} = 792$$
>    dir.

> [!example] Örnek
> Yukarıdaki $5$ otomobilden yapılan $ABC$ ve $BCE$ birer üçlü kombinasyondur.

$n$ elemandan yapılabilecek $r$'li kombinasyonların sayısı

$$C_r^n = \binom{n}{r} = \frac{n!}{r! \cdot (n-r)!} \tag{7.10}$$

dir.

> [!example] Örnekler
> 1. $5$ otomobilden yapılabilecek $3$'erli grupların (kombinasyonların) sayısı
>    $$C_3^5 = \binom{5}{3} = \frac{5!}{3! \cdot (5-3)!} = \frac{5 \cdot 4 \cdot 3 \cdot 2 \cdot 1}{1 \cdot 2 \cdot 3 \cdot 1 \cdot 2} = 10$$
>
> 2. $10$ çoktan seçmeli soruya verilebilecek tüm cevap örüntülerinden:
>    a. $7$ tanesi doğru olanların sayısı
>    $$C_7^{10} = \binom{10}{7} = \frac{10!}{7! \cdot (10-7)!} = 120$$
>    dir.
>    b. $7$ tanesinin doğru olması olasılığı
>    $$P(7\text{ doğru}) = \frac{10 \text{ sorudan } 7 \text{ tanesinin doğru olması kombinasyonlarının sayısı}}{\text{tüm muhtemel hallerin sayısı}} = \frac{C_7^{10}}{2^{10}} = \frac{120}{1024} = 0{,}12$$
>    bulunur.

## 7.4 Bir Olayın Olasılığının Hesaplanmasında İzlenecek Yol

Bir olayın olasılığının hesaplanmasında aşağıdaki yolun izlenmesi problemlerin çözümünü kolaylaştırır ve hata yapılması olasılığını azaltır.

1. Deneyin tanımlanması,
2. Örnek uzayın tanımlanması,
3. Örnek noktaların olasılıklarının hesaplanması. Bu sırada $\sum_{S} p(O_i) = 1$ olmasına dikkat edilmesi ve bu kontrolün yapılması,
4. İlgilenilen olayın tanımlanması,
5. İlgilenilen olayın olasılığının, bu olayı oluşturan örnek noktaların olasılıklarının toplanarak aranan olasılığın bulunması.

## 7.5 Birleşik Olaylar

İki veya daha çok olayın bir araya gelmesiyle oluşan olaylara **birleşik olay** denir. Bir araya gelme, iki olayın **birleşimi**, **kesişimi** ve **farkı** şeklinde olabilir.

**İki Olayın Birleşimi:** $A$ ve $B$, $S$ örnek uzayında iki olay olduğuna göre, $A$ ile $B$'nin birleşimi ($A \cup B$), $A$, $B$ veya hem $A$ hem de $B$'deki bütün olayların oluşturduğu kümedir (Şekil 7.9).

<svg viewBox="0 0 240 105" width="240" height="105" style="max-width: 100%; height: auto; display: block; margin: 0.5rem auto;" role="img" aria-label="Şekil 7.9: İki olayın birleşimi A birleşim B"><ellipse cx="92" cy="48" rx="64" ry="26" fill="rgba(100, 149, 237, 0.25)" stroke="currentColor" stroke-width="1.5"/><ellipse cx="148" cy="48" rx="64" ry="26" fill="rgba(100, 149, 237, 0.25)" stroke="currentColor" stroke-width="1.5"/><ellipse cx="92" cy="48" rx="64" ry="26" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="34" y="22" fill="currentColor" font-size="13" font-style="italic">B</text><text x="198" y="22" fill="currentColor" font-size="13" font-style="italic">A</text><text x="120" y="96" text-anchor="middle" fill="currentColor" font-size="13">Şekil 7.9</text></svg>

> [!example] Örnekler
> 1. Zar atma deneyinde örnek uzay $S = \{1, 2, 3, 4, 5, 6\}$ olduğuna, $A$ ve $B$ olayları
>    - $A$: Bir tek sayı gelmesi, $A = \{1, 3, 5\}$
>    - $B$: 2'den büyük bir sayı gelmesi, $B = \{3, 4, 5, 6\}$
>
>    ifadeleriyle tanımlandığına göre, $A$ ve $B$ olaylarının birleşimi
>    $$A \cup B = \{1, 3, 4, 5, 6\}$$
>    olayıdır (Şekil 7.10).
>
> <svg viewBox="0 0 240 110" width="240" height="110" style="max-width: 100%; height: auto; display: block; margin: 0.5rem auto;" role="img" aria-label="Şekil 7.10: Zar atma A birleşim B Venn şeması"><ellipse cx="92" cy="48" rx="64" ry="26" fill="rgba(100, 149, 237, 0.25)" stroke="currentColor" stroke-width="1.5"/><ellipse cx="148" cy="48" rx="64" ry="26" fill="rgba(100, 149, 237, 0.25)" stroke="currentColor" stroke-width="1.5"/><ellipse cx="92" cy="48" rx="64" ry="26" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="34" y="22" fill="currentColor" font-size="13" font-style="italic">B</text><text x="198" y="22" fill="currentColor" font-size="13" font-style="italic">A</text><circle cx="52" cy="52" r="1.8" fill="currentColor"/><text x="58" y="56" fill="currentColor" font-size="13">1</text><circle cx="106" cy="42" r="1.8" fill="currentColor"/><text x="112" y="46" fill="currentColor" font-size="13">3</text><circle cx="126" cy="58" r="1.8" fill="currentColor"/><text x="132" y="62" fill="currentColor" font-size="13">5</text><circle cx="164" cy="42" r="1.8" fill="currentColor"/><text x="170" y="46" fill="currentColor" font-size="13">4</text><circle cx="180" cy="58" r="1.8" fill="currentColor"/><text x="186" y="62" fill="currentColor" font-size="13">6</text><text x="120" y="98" text-anchor="middle" fill="currentColor" font-size="13">Şekil 7.10</text></svg>
>
> 2. İki zar atma deneyinde örnek uzayı ve toplam 10'dan büyük veya 3'ten küçük bir sayı gelmesi olayını küme ile yazınız.
>    İki zar atma deneyinde örnek uzay,
>    $$S = \left\{ \begin{matrix} 11, 12, 13, 14, 15, 16, \\ 21, 22, 23, 24, 25, 26, \\ 31, 32, 33, 34, 35, 36, \\ 41, 42, 43, 44, 45, 46, \\ 51, 52, 53, 54, 55, 56, \\ 61, 62, 63, 64, 65, 66 \end{matrix} \right\}$$
>    kümesidir.
>    - Toplam 10'dan büyük gelmesi olayı: $A = \{56, 65, 66\}$
>    - Toplam 3'ten küçük gelmesi olayı: $B = \{11\}$
>
>    ve aranan birleşik olay
>    $$A \cup B = \{11, 56, 65, 66\}$$
>    dır.

**İki Olayın Kesişimi (Arakesiti):** $A$ ve $B$, $S$ örnek uzayında iki olay olduğuna göre, hem $A$, hem de $B$'de olan olayların kümesine $A$ ve $B$ olaylarının **kesişimi (arakesiti)** denir ve $A \cap B$ biçiminde gösterilir.

> [!example] Örnekler
> 1. Zar atma deneyinde 2'den büyük bir tek sayı gelmesi olayını yazınız.
>    Hem 2'den büyük hem de tek sayı olması istenildiğinden aranan olay, 2'den büyük gelme ve tek sayı gelme olaylarının kesişimidir.
>    - $A$: Bir tek sayı gelmesi olayı, $A = \{1, 3, 5\}$
>    - $B$: 2'den büyük bir sayı gelmesi olayı, $B = \{3, 4, 5, 6\}$
>
>    olduğundan bunların kesişimi
>    $$A \cap B = \{3, 5\}$$
>    olayıdır (Şekil 7.11).
>
> <svg viewBox="0 0 240 105" width="240" height="105" style="max-width: 100%; height: auto; display: block; margin: 0.5rem auto;" role="img" aria-label="Şekil 7.11: A kesişim B Venn şeması"><defs><clipPath id="clipA711"><ellipse cx="92" cy="45" rx="64" ry="26"/></clipPath></defs><ellipse cx="92" cy="45" rx="64" ry="26" fill="none" stroke="currentColor" stroke-width="1.5"/><ellipse cx="148" cy="45" rx="64" ry="26" fill="rgba(100, 149, 237, 0.30)" clip-path="url(#clipA711)"/><ellipse cx="148" cy="45" rx="64" ry="26" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="54" y="44" text-anchor="middle" fill="currentColor" font-size="13">1</text><circle cx="54" cy="50" r="1.8" fill="currentColor"/><text x="98" y="48" text-anchor="middle" fill="currentColor" font-size="13">3</text><circle cx="106" cy="44" r="1.8" fill="currentColor"/><text x="132" y="54" text-anchor="middle" fill="currentColor" font-size="13">5</text><circle cx="140" cy="50" r="1.8" fill="currentColor"/><text x="172" y="56" text-anchor="middle" fill="currentColor" font-size="13">4</text><circle cx="172" cy="44" r="1.8" fill="currentColor"/><text x="190" y="42" text-anchor="middle" fill="currentColor" font-size="13">6</text><circle cx="190" cy="48" r="1.8" fill="currentColor"/><text x="120" y="96" text-anchor="middle" fill="currentColor" font-size="13">Şekil 7.11</text></svg>
>
> 2. İki zar atma deneyinde toplam 10'dan büyük bir sayı ve zarlardan birinde 5 gelmesi olayını yazınız.
>    - Toplam 10'dan büyük gelmesi olayı: $A = \{56, 65, 66\}$
>    - Zarlardan birinde 5 gelmesi olayı: $B = \{15, 25, 35, 45, 55, 65, 51, 52, 53, 54, 56\}$
>    olduğuna göre bu iki olayın arakesiti olan olay
>    $$A \cap B = \{56, 65\}$$
>    tir.

**Ayrık Olaylar:** Arakesitleri boş olan olaylara **ayrık olaylar** denir.

> [!example] Örnekler
> 1. Zar atma deneyinde 4'ten büyük ve 3'ten küçük gelmesi ayrık olaylardır. Gerçekten,
>    - zarın 4'ten büyük gelmesi olayı: $A = \{5, 6\}$,
>    - 3'ten küçük gelmesi olayı: $B = \{2, 1\}$
>    dir. Bu iki kümenin ortak elemanı olmadığından
>    $$A \cap B = \emptyset$$
>    olup $A$ ve $B$ ayrık kümelerdir, dolayısıyla bu olaylar ayrıktır.
>
> 2. İki tavla zarını birlikte atma deneyinde toplamın 10'dan büyük bir sayı ve zarlardan birinin en çok 3 olması olayları ayrık olaylardır.
>    Çünkü, toplamın 10'dan büyük olması olayı: $A = \{56, 65, 66\}$
>    Zarlardan birinin en çok 3 olması olayı:
>    $$B = \left\{ \begin{matrix} 11, 12, 13, 14, 15, 16, \\ 21, 22, 23, 24, 25, 26, \\ 31, 32, 33, 34, 35, 36, \\ 41, 42, 43, 51, 52, 53, \\ 61, 62, 63 \end{matrix} \right\}$$
>    kümeleriyle yazılabilir. Bu kümelerin ortak elemanları olmadığından $A \cap B = \emptyset$'tur. Dolayısıyla bu olaylar ayrıktır.

### 7.5.1 Birleşik Olayların Olasılığı

Bir birleşik olay kendini oluşturan olaylar cinsinden yazılabildiğinden, birleşik olayların olasılığı, bileşenlerin ve arakesitin olasılığı cinsinden yazılabilir. Bu durum, olasılıkların hesaplanmasında kolaylık sağlar.

$A$ ve $B$ birer olay, bunların birleşimi $A \cup B$ ve kesişimi $A \cap B$ olduğuna göre, $A \cup B$ birleşik olayının olasılığı

$$n(A \cup B) = n(A) + n(B) - n(A \cap B)$$

ve örnek uzayın eleman sayısı $n(S)$ olduğundan

$$
\begin{aligned}
P(A \cup B) &= \frac{n(A) + n(B) - n(A \cap B)}{n(S)} \\
&= P(A) + P(B) - P(A \cap B)
\end{aligned}
\tag{7.11}
$$

dir.

> [!example] Örnek
> Tek zar atma deneyinde, bir tek sayı **veya** 2'den büyük bir sayı gelme olasılığı nedir?
>
> Bu birleşik olayda,
> - $A$: Bir tek sayı gelmesi, $A = \{1, 3, 5\}$
> - $B$: 2'den büyük bir sayı gelmesi, $B = \{3, 4, 5, 6\}$
>
> olayları olduğuna göre $P(A \cup B)$ olasılığı sorulmaktadır.
>
> $$P(A \cup B) = P(A) + P(B) - P(A \cap B)$$
>
> ve $P(A) = \frac{3}{6}$, $P(B) = \frac{4}{6}$, $P(A \cap B) = \frac{2}{6}$ olduğundan zarın bir tek sayı veya 2'den büyük bir sayı gelmesi olasılığı
>
> $$P(A \cup B) = \frac{3}{6} + \frac{4}{6} - \frac{2}{6} = \frac{5}{6}$$
>
> dır.

**Ayrık İki Olayın Birleşiminin Olasılığı:** $A$ ve $B$ gibi ayrık iki olayın birleşiminin olasılığı, $(A \cap B) = \emptyset$ olduğundan $P(A \cap B) = 0$'dır. Bu eşitlik (7.11) ifadesinde kullanılarak

$$P(A \cup B) = P(A) + P(B) \tag{7.12}$$

eşitliği elde edilir. Son eşitliğe **olasılıkların toplanabilirliği kanunu** denir.

> [!example] Örnekler
> 1. Tek zar atma deneyinde bir tek sayı veya 5'ten büyük bir sayı gelmesi olasılığı nedir?
>    - $A$: Bir tek sayı gelmesi ve
>    - $B$: 5'ten büyük bir sayı gelmesi olayları olduğuna göre,
>
>    $P(A) = \frac{1}{2}$, $P(B) = \frac{1}{6}$ ve $P(A \cap B) = 0$'dır.
>
>    Zarın bir tek sayı veya 5'ten büyük bir sayı gelmesi olasılığı
>
>    $$P(A \cup B) = \frac{1}{2} + \frac{1}{6} - 0 = \frac{2}{3}$$
>
>    tür.
>
> 2. İki parayı birlikte atma deneyinde en az bir yazı veya en çok 2 tura gelmesi olasılığı kaçtır?
>    - En az bir yazı gelmesi olayı: $A = \{YY, YT, TY\}$ olup $P(A) = \frac{3}{4}$
>    - En çok 2 tura gelmesi olayı: $B = \{TT\}$ olup $P(B) = \frac{1}{4}$'tür.
>
>    $A \cap B = \emptyset$ olduğundan, $P(A \cap B) = 0$'dır; buradan
>
>    $$P(A \cup B) = \frac{3}{4} + \frac{1}{4} = 1$$
>
>    elde edilir.

## 7.6 Olaylar Arasındaki Bağıntılar

Bazen bir olayla başka bir olay arasında bir bağıntı bulunur ve bu durum matematiksel olarak ifade edilebilir. Böylece olasılıkların hesaplanması kolaylaşır. Olaylar arasındaki önemli bağıntılardan biri **tümleme** diğeri **şartlı olma**dır.

### 7.6.1 Tümleme

Bir $A$ olayının tümleyeni, örnek uzayın $A$'da olmayan olaylarının kümesidir. $A$ olayının tümleyeni $\overline{A}$ veya $A'$ işaretiyle gösterilir.

> [!example] Örnekler
> 1. Zar atma deneyinde 3 veya daha küçük bir sayı gelmesi olayının tümleyenini bulalım:
>    - Örnek uzay: $S = \{1, 2, 3, 4, 5, 6\}$,
>    - 3 veya daha küçük bir sayı gelmesi olayı: $A = \{1, 2, 3\}$
>    olduğundan $A$ olayının tümleyeni
>    $$A' = \{4, 5, 6\}$$
>    olayıdır (Şekil 7.12).
>
> <svg viewBox="0 0 240 120" width="240" height="120" style="max-width: 100%; height: auto; display: block; margin: 0.5rem auto;" role="img" aria-label="Şekil 7.12: A olayının tümleyeni"><defs><mask id="maskA712"><rect x="20" y="14" width="175" height="76" fill="white"/><ellipse cx="108" cy="52" rx="64" ry="24" fill="black"/></mask></defs><rect x="20" y="14" width="175" height="76" fill="rgba(100, 149, 237, 0.30)" stroke="currentColor" stroke-width="1.5" mask="url(#maskA712)"/><rect x="20" y="14" width="175" height="76" fill="none" stroke="currentColor" stroke-width="1.5"/><ellipse cx="108" cy="52" rx="64" ry="24" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="202" y="24" fill="currentColor" font-size="13" font-style="italic">E</text><text x="108" y="26" text-anchor="middle" fill="currentColor" font-size="13" font-style="italic">A</text><text x="32" y="82" fill="currentColor" font-size="13" font-style="italic" text-decoration="overline">A</text><circle cx="34" cy="28" r="1.8" fill="currentColor"/><text x="41" y="32" fill="currentColor" font-size="13">4</text><circle cx="176" cy="40" r="1.8" fill="currentColor"/><text x="182" y="44" fill="currentColor" font-size="13">5</text><circle cx="164" cy="78" r="1.8" fill="currentColor"/><text x="171" y="82" fill="currentColor" font-size="13">6</text><circle cx="64" cy="54" r="1.8" fill="currentColor"/><text x="71" y="58" fill="currentColor" font-size="13">1</text><circle cx="98" cy="54" r="1.8" fill="currentColor"/><text x="105" y="58" fill="currentColor" font-size="13">2</text><circle cx="134" cy="54" r="1.8" fill="currentColor"/><text x="141" y="58" fill="currentColor" font-size="13">3</text><text x="108" y="110" text-anchor="middle" fill="currentColor" font-size="13">Şekil 7.12</text></svg>

**Tümleyen Olayın Olasılığı:** Bir $A$ olayının $A'$ tümleyeninin olasılığı, $\sum_{S} P(E) = 1$ ve $(A \cap A') = \emptyset$ olduğundan,

$$P(A) + P(A') = 1$$

ve buradan

$$P(A') = 1 - P(A) \tag{7.13}$$

eşitliğiyle yazılabilir.

> [!example] Örnek
> Zar atma deneyinde 5 veya daha küçük bir sayı gelmesi olasılığı nedir?
> - $A$: 5 veya daha küçük bir sayı gelmesi,
> - $A'$: 5'ten büyük bir sayı gelmesi
>
> ifadeleriyle tanımlanabilir; buradan
>
> $$A = \{1, 2, 3, 4, 5\} \quad \text{ve} \quad P(A) = \frac{5}{6}$$
>
> eşitlikleri yazılabilir. $A \cup A' = S$ olduğundan (7.13) eşitliği kullanılarak
>
> $$P(A') = 1 - \frac{5}{6} = \frac{1}{6}$$
>
> bulunur.

### 7.6.2 Şartlı Olaylar ve Şartlı Olasılık

Bir $A$ olayının olması olasılığını etkileyebilecek bir $B$ olayı varsa $A$ ve $B$ olaylarına **şartlı olaylar** denir.

> [!example] Örnek
> Yağmurun yağması olayı, havanın bulutlu olması olayına bağlıdır. Bu bakımdan yağmurun yağması ve havanın bulutlu olması olayları şartlı olaylardır. Burada, havanın bulutlu olması **şart olay** ve yağmurun yağması da **şart altındaki olay**dır.

Şart altındaki olayda, örnek uzayın bir alt kümesiyle ilgilenilir. Şart altındaki olayın örnek uzaya ve örnek uzayın ilgilenilen alt uzayına göre hesaplanan olasılıkları birbirine eşit değildir.

> [!example] Örnek
> Tek zar atma deneyinde sonucun bir çift sayı olduğu bilindiğine göre 2 olması olasılığı nedir?
>
> $A$ ve $B$ olayları:
> - $A$: Sonucun 2 olması,
> - $B$: Sonucun bir çift sayı olması
>
> ifadeleriyle tanımlanırsa, bu olaylar ve örnek uzay, $A = \{2\}$, $B = \{2, 4, 6\}$ ve $S = \{1, 2, 3, 4, 5, 6\}$ kümeleriyle yazılabilir. Buradan, $A$ olayının örnek uzaya dayalı olasılığı
>
> $$P(A) = \frac{1}{6}$$
>
> ve $A$ olayının $B$ şartı altındaki ($B$ alt uzayına dayalı) olasılığı
>
> $$P(B \text{ şartı altında } A) = \frac{1}{3}$$
>
> ve
>
> $$\frac{1}{6} \ne \frac{1}{3}.$$

Görüldüğü gibi, $A$ olayının $B$ şartı altındaki olasılığı $A$'nın örnek uzaya dayalı olasılığına eşit değildir. Çünkü ilgilenilen örnek uzaylar farklıdır.

Şartlı olasılıkta ilgilenilen örnek uzay, deneye ait örnek uzayın bir alt uzayıdır. Bu alt uzaya **indirgenmiş örnek uzay** denir. İlgilenilen olay veya şart altındaki olay $A$, buna ait indirgenmiş örnek uzay $B$ (şartın oluşturduğu küme) olduğuna göre, $B$ şartı altında $A$ olayı $A|B$ ve $A$ olayının olasılığı da $P(A|B)$ şeklinde gösterilir. $B$ şartı altında $A$ olayının olasılığı

$$P(A|B) = \frac{P(A \cap B)}{P(B)} \tag{7.14}$$

eşitliği yardımıyla hesaplanır. Benzer şekilde $B$ olayının $A$ şartı altındaki olasılığı için de

$$P(B|A) = \frac{P(A \cap B)}{P(A)} \tag{7.15}$$

eşitliği yazılabilir.

> [!example] Örnekler
> 1. Tek zar atma deneyinde sonucun, bir çift sayı olduğu bilindiğine göre 2 olması olasılığı kaçtır?
>    $A$ ve $B$ olayları:
>    - $A$: Sonucun 2 olması,
>    - $B$: Sonucun bir çift sayı olması
>
>    ifadeleriyle tanımlanırsa, aşağıdaki kümeler ve olasılıklar yazılabilir:
>    $A = \{2\}$, $B = \{2, 4, 6\}$, $S = \{1, 2, 3, 4, 5, 6\}$, $A \cap B = \{2\}$,
>    $$P(B) = \frac{3}{6} = \frac{1}{2} \quad \text{ve} \quad P(A \cap B) = \frac{1}{6}.$$
>    Buradan,
>    $$P(A|B) = \frac{\frac{1}{6}}{\frac{3}{6}} = \frac{1}{3}$$
>    bulunur.
>
> 2. Üç para atma deneyinde en az iki yazı gelmesi durumunda üç yazı gelmesi olasılığı nedir?
>    $A$ ve $B$ olayları:
>    - $A$: En az 2 yazı ($Y$) gelmesi
>    - $B$: 3 yazı ($Y$) gelmesi
>
>    ifadeleriyle tanımlanırsa bu olaylar ve örnek uzay,
>    $$A = \{YYT, YTY, TYY, YYY\}, \quad B = \{YYY\},$$
>    $$S = \{YYY, YYT, YTY, TYY, TTY, TYT, YTT, TTT\}$$
>    kümeleriyle tanımlanabilir. Burada problemin ifadesinden $A$ olayının şart olay olduğu anlaşılmaktadır. Buradan,
>    $$A \cap B = \{YYY\}$$
>    dir. Ayrıca,
>    $$P(A \cap B) = \frac{1}{8} \quad \text{ve} \quad P(A) = \frac{4}{8}$$
>    dir. Aranan olasılık, (7.15) eşitliği yardımıyla
>    $$P(B|A) = \frac{P(A \cap B)}{P(A)} = \frac{\frac{1}{8}}{\frac{4}{8}} = \frac{1}{4}$$
>    bulunur.
>
> 3. Tablo 7.1'deki $A$ ve $B$ olaylarına ait frekanslar göz önüne alındığına göre $P(A|B)$ ve $P(B|A)$ olasılıklarını hesaplayalım:
>
> **Tablo 7.1:** Şartlı Olasılık Tablosu
>
> | | $A$ | $A'$ | Toplam |
> |---|---|---|---|
> | **$B$** | $n_{11}$ | $n_{12}$ | $n_{11} + n_{12}$ |
> | **$B'$** | $n_{21}$ | $n_{22}$ | $n_{21} + n_{22}$ |
> | **Toplam** | $n_{11} + n_{21}$ | $n_{12} + n_{22}$ | $N$ |
>
> Tablodaki bilgilere göre $P(A)$, $P(B)$, $P(A|B)$, $P(B|A)$ olasılıkları aşağıdaki gibi yazılabilir:
>
> $$P(A) = \frac{n_{11} + n_{21}}{N}, \quad P(B) = \frac{n_{11} + n_{12}}{N}, \quad P(A \cap B) = \frac{n_{11}}{N}$$
>
> $$P(A|B) = \frac{n_{11}}{n_{11} + n_{12}} \quad \text{ve} \quad P(B|A) = \frac{n_{11}}{n_{11} + n_{21}}$$
>
> veya
>
> $$P(A|B) = \frac{p(A \cap B)}{p(B)} = \frac{\frac{n_{11}}{N}}{\frac{n_{11} + n_{12}}{N}} = \frac{n_{11}}{n_{11} + n_{12}}$$
>
> ve
>
> $$P(B|A) = \frac{P(A \cap B)}{P(A)} = \frac{\frac{n_{11}}{N}}{\frac{n_{11} + n_{21}}{N}} = \frac{n_{11}}{n_{11} + n_{21}}$$
>
> eşitlikleri yazılabilir.
>
> 4. Tesadüfî olarak seçilen 100 kişiye kanser hastası olup olmadıkları ve sigara içip içmedikleri soruluyor. Tablo 7.2'de görülen bilgi elde ediliyor. Buna göre aşağıdaki olasılıkları hesaplayınız.
>    a. Sigara içtiği bilinen bir kişinin kanser hastası olması.
>    b. Tesadüfî olarak seçilen bir kişinin sigara içmeyen olması.
>    c. Tesadüfî olarak seçilen bir kişinin kanser hastası olması.
>    d. Tesadüfî olarak seçilen bir kişinin kanser hastası olmaması.
>    e. Tesadüfî olarak seçilen sigara içer bir kişinin kanser hastası olmaması.
>    f. Tesadüfî olarak seçilen sigara içer bir kişinin kanser hastası olmaması.
>
> **Tablo 7.2:** Kanser ve Sigara İlişkisine Dair Hipotetik Bir Tablo
>
> | | Sigara içer ($A$) | Sigara içmez ($A'$) | Toplam |
> |---|---|---|---|
> | **Kanser var ($B$)** | $7$ | $2$ | $9$ |
> | **Kanser yok ($B'$)** | $11$ | $80$ | $91$ |
> | **Toplam** | $18$ | $82$ | $100$ |
>
> Bir örnek olmak üzere aşağıda sigara içtiği bilinen bir kimsenin kanser hastası olması olasılığı hesaplanmaktadır. Diğerleri bir alıştırma olmak üzere okuyucuya bırakılmıştır.
>
> $A$ ve $B$ olaylarını:
> - $A$: Sigara içer olma
> - $B$: Kanser hastası olma
>
> şeklinde tanımlayalım. $P(B|A) = ?$
>
> $$P(A) = \frac{18}{100}, \quad P(A \cap B) = \frac{7}{100}$$
>
> olup bu değerler (7.15) eşitliğinde yerlerine yazılarak
>
> $$P(B|A) = \frac{\frac{7}{100}}{\frac{18}{100}} = \frac{7}{18} = 0{,}39$$
>
> bulunur.

### 7.6.3 Birlikte Olan İki Olayın Olasılığı

Bir $A$ olayının $B$ şartı altında olması olasılığı (7.14) ve (7.15) eşitlikleriyle tanımlanmıştı. (7.14) eşitliğinde içler dışlar çarpımı yapılarak

$$P(A|B) = \frac{P(A \cap B)}{P(B)} \longrightarrow P(A \cap B) = P(B) \cdot P(A|B) \tag{7.16}$$

yazılabilir. (7.16) eşitliği aynı anda olan iki olayın birlikte olma olasılığını verir.

> [!example] Örnek
> Yukarıdaki örnekte 100 kişi içinden tesadüfî olarak çekilen bir kimsenin hem sigara içer, hem de kanser hastası olması olasılığı nedir?
>
> Bu soru (7.16) eşitliği
>
> $$P(A \cap B) = P(B|A) \cdot P(A) \quad \text{veya} \quad P(A \cap B) = P(A|B) \cdot P(B)$$
>
> biçiminde kullanılarak cevaplandırılabilir.
>
> $$P(B|A) = \frac{7}{8} \quad \text{ve} \quad P(B) = \frac{18}{100}$$
>
> olduğundan
>
> $$P(B \cap A) = \frac{7}{8} \cdot \frac{18}{100} = 0{,}07$$
>
> bulunur. Veya
>
> $$P(A|B) = \frac{7}{9} \quad \text{ve} \quad P(A) = \frac{9}{100}$$
>
> olduğundan
>
> $$P(B \cap A) = \frac{7}{9} \cdot \frac{9}{100} = 0{,}07$$
>
> dir.

### 7.6.4 Bağımsız Olaylar

Birçok durumda olaylar hem birlikte olur, hem de bir olayın sonucu diğerini etkilemez; böyle olaylar birbirinden **bağımsızdırlar**. Bağımsız olaylar olasılık konusunda önemli bir yer tutar.

İki olaydan birinin olması veya olmaması (sonucu) diğerini etkilemiyorsa böyle olaylara **bağımsız olaylar** denir. Bu tanıma göre bir $A$ olayının olasılığı, bu olayın $B$ şartı altındaki olasılığına eşitse $A$ ve $B$ olayları birbirinden bağımsızdır.

Diğer bir deyişle,

$$P(A|B) = P(A) \quad \text{veya} \quad P(B|A) = P(B) \tag{7.17}$$

ise $A$ ve $B$ olayları birbirinden bağımsızdır. Bu iki eşitlikten biri sağlanmazsa $A$ ve $B$ olayları birbirinden bağımsız değildirler. (7.17) eşitlikleri iki olayın birbirinden bağımsız olup olmadıklarının kontrol edilmesinde kullanılır.

$$P(A \cap B) = P(B) \cdot P(A|B) \quad \text{ve} \quad P(A \cap B) = P(A) \cdot P(B|A)$$

eşitliklerinde

$$P(A|B) = P(A) \quad \text{ve} \quad P(B|A) = P(B)$$

eşitlikleri kullanılırsa

$$P(A \cap B) = P(A) \cdot P(B) \tag{7.18}$$

eşitliği elde edilir. O halde, **$A$ ve $B$ gibi iki bağımsız olayın arakesitlerinin olasılığı, bunların olasılıklarının çarpımına eşittir**. Diğer bir deyişle, aynı anda olan birbirinden bağımsız iki olayın olasılığı, bu olayların olasılıklarının çarpımına eşittir. (7.18) eşitliği, hem birlikte olan bağımsız olayların olasılığının hesaplanmasında; hem de iki olayın bağımsız olup olmadıklarının kontrolünde kullanılır.

> [!example] Örnekler
> 1. İki para atma deneyinde paraların ikisinin de yazı gelmesi olasılığı nedir?
>    $A$ ve $B$ olaylarını:
>    - $A$: Paralardan birinin yazı gelmesi,
>    - $B$: Diğerinin yazı gelmesi
>
>    olarak tanımlayalım. İkisinin de yazı gelmesi olayı $A \cap B$'dir. Paraların düzgün olduğu varsayımı altında, $P(A) = \frac{1}{2}$ ve $P(B) = \frac{1}{2}$'dir. Paralardan birinin yazı gelmesi veya gelmemesi diğer paranın çıktısını etkilemeyeceğinden $A$ ve $B$ olayları bağımsızdırlar. Buradan,
>    $$P(A \cap B) = P(A) \cdot P(B) = \frac{1}{2} \cdot \frac{1}{2} = \frac{1}{4}$$
>    bulunur.
>
> 2. Her biri 5 seçenekli çoktan seçmeli iki test sorusunu tesadüfî olarak cevaplayan bir öğrencinin iki soruyu da doğru cevaplaması olasılığı nedir?
>    $A$ ve $B$ olayları:
>    - $A$: 1. sorunun doğru cevaplandırılması
>    - $B$: 2. sorunun doğru cevaplandırılması
>
>    olarak tanımlansın. Cevaplar tesadüfî olarak verildiğinden seçeneklerden birinin seçilmesi olasılığı diğerlerinin seçilme olasılığına eşittir. Seçenek sayısı 5 olduğundan
>    $$P(A) = P(B) = \frac{1}{5}$$
>    tir. İkisinin birlikte doğru cevaplandırılması olasılığı
>    $$P(A \cap B) = P(A) \cdot P(B) = \frac{1}{5} \cdot \frac{1}{5} = \frac{1}{25}$$
>    tir.
>
> 3. Üç parayı birlikte atma deneyinde iki yazı ve en az iki yazı gelmesi olayları birbirinden bağımsız mıdır?
>    $A$ ve $B$ olayları:
>    - $A$: Tam iki yazı gelmesi
>    - $B$: En az iki yazı gelmesi
>
>    olarak tanımlanırsa;
>    $$A = \{YYT, YTY, TYY\}, \quad B = \{YYY, YTY, YYT, TYY\}$$
>    $$A \cap B = \{YYT, YTY, TYY\}$$
>    kümeleriyle ifade edilebilir. Buradan, $S = \{YYY, YYT, YTY, TYY, TTY, TYT, YTT, TTT\}$ olduğu da dikkate alınarak
>    $$P(A \cap B) = \frac{3}{8}, \quad P(A) = \frac{3}{8}, \quad P(B) = \frac{4}{8}$$
>    bulunur.
>    $$P(A|B) = \frac{3}{4}, \quad P(B) = \frac{4}{8} \implies \frac{3}{4} \ne \frac{4}{8} \quad \text{ve} \quad P(B|A) = 1, \quad P(A) = \frac{4}{8} \implies 1 \ne \frac{4}{8}$$
>    $P(A|B) = P(A)$ ve $P(B|A) = P(B)$ eşitsizliklerinden en az biri sağlanmadığından $A$ ve $B$ olayları birbirinden bağımsız değildir.

## Alıştırmalar

> [!question] Alıştırmalar — 7. Bölüm
> 1. Tek zar atma deneyinde aşağıdaki olaylara ait örnek uzayları yazınız.
>    a. $A$: 4 sayısının gözlenmesi
>    b. $B$: Bir çift sayı gözlenmesi
>    c. $C$: 3'ten büyük bir sayı gözlenmesi
>    d. $A$ ve $B$ olaylarının birlikte gözlenmesi
>    e. $A$ veya $B$ olayının gözlenmesi
>    f. $A$ ve $C$ olaylarının birlikte gözlenmesi
> 2. Yukarıdaki olaylardan d, e ve f'deki olayların olasılıklarını bulunuz.
> 3. İki zar birlikte atılıyor, $A$ birinci zarın tek sayı ve $B$ ikinci zarın 2'den büyük bir sayı gelmesi olayı olduğuna göre;
>    a. $A$ ve $B$ olaylarının olasılıklarını örnek uzayın noktalarını kullanarak bulunuz.
>    b. $A$ ve $B$ olaylarının birlikte olması olasılığını bulunuz.
>    c. $A$ veya $B$ veya $A$ ve $B$'nin birlikte olması olasılığını hesaplayınız.
> 4. Düzgün bir zar iki defa atılıyor. Toplam 9 gelme olasılığı nedir?
> 5. 4 silindirli bir otomobil motorunda 4 bujiden ikisi arızalıdır. Tesadüfî olarak iki tanesi çıkarılırsa, çıkarılanların
>    a. İkisinin de arızalı olması olasılığı nedir?
>    b. En az birinin arızalı olması olasılığı nedir?
> 6. İki zar birlikte atıldığında,
>    a. Toplam 2 gelme olasılığı nedir?
>    b. Toplam 7 gelme olasılığı nedir?
>    c. Toplam 7 veya daha büyük bir sayı gelmesi olasılığı nedir?
>    d. Toplam 5'ten küçük bir sayı gelmesi olasılığı nedir?
> 7. İki zar atma deneyinde örnek uzayın elemanlarının sayısını hesaplama yoluyla bulunuz.
> 8. Üç para ve bir zarı birlikte atma deneyinde aşağıdaki olasılıkları hesaplayınız.
>    a. Yazılar sayısının ve zarda gelen sayının toplam 9 olması.
>    b. Yazılar sayısının ve zarda gelen sayının toplamının 1 olması.
>    c. Yazılar sayısının ve zarda gelen sayının toplamının 5 ile 9 arasında (5 ve 9 dahil) olması.
>    d. Yazılar sayısının ve zarda gelen sayının toplamının 5'ten küçük bir sayı olması.
> 9. Bir kutuda, 2'si mavi, 3'ü beyaz ve 2'si kırmızı olmak üzere toplam 7 bilye vardır. Bu kutudan tesadüfî olarak aynı anda 2 bilye çekiliyor. Bunların ikisinin de aynı renkli bilye olması olasılığı nedir?
>    a. Örnek noktaları yazarak bulunuz.
>    b. Hesaplama yoluyla bulunuz.
> 10. Bir basketbol antrenörünün 10 oyuncusu vardır. Her oyuncu her pozisyonda oynayabildiğine göre, bu antrenör kaç farklı 5 kişilik takım çıkarabilir?
> 11. Bir otobüs şirketinin bir günde, $A$ şehrinden $B$ şehrine 6 ve $B$'den $C$ şehrine 7 otobüs seferi vardır. Bu şirket $A$ şehrinden $C$ şehrine gitmek isteyen bir yolcuyu kaç değişik şekilde gönderebilir?
> 12. Bir zar ve bir para birlikte atılıyor. $A$, bir tura ($T$) ve bir çift sayı; $B$, bir $T$ ve 1 gelme olayları olduğuna göre,
>     a. $P(A)$ &nbsp;&nbsp;&nbsp; b. $P(B)$ &nbsp;&nbsp;&nbsp; c. $P(A \cap B)$ &nbsp;&nbsp;&nbsp; d. $P(A \cup B)$
>     olasılıklarını hesaplayınız.
> 13. Bir düzgün dörtyüzlünün yüzlerinin yarısı siyaha yarısı da beyaza boyanıyor. Bu düzgün dörtyüzlü 2 kere atılıyor.
>     a. Her iki atışta da siyah gelmesi olasılığı nedir?
>     b. Birinci atışta siyah, ikinci atışta beyaz gelmesi olasılığı nedir?
> 14. Bir okulda Türkçe ve matematik derslerinden başarılı olma olasılıkları sırasıyla $0{,}76$ ve $0{,}45$ olduğuna göre, derslerden birindeki başarının diğerini etkilemediği varsayımı altında, bir öğrencinin bu iki dersten başarılı olma olasılığı nedir?
> 15. Sorularının her biri çoktan seçmeli bir testte
>     a. Şansla (gelişigüzel) cevaplandırılan herhangi bir cevabın doğru olması olasılığı kaçtır?
>     b. Şansla cevaplandırılan 5 sorunun beşinin de doğru olma olasılığı kaçtır?
>     c. Şansla cevaplandırılan 5 sorudan üçünün doğru olması olasılığı kaçtır?

---

# 8. Bölüm: Tesadüfî Değişken, Olasılık Dağılımı ve Beklenen Değer

> [!abstract] Bu Bölümde Kazanılması Beklenen Bilgi ve Beceriler
> 1. Tesadüfî değişken ve sınıflandırılması
> 2. Olasılık dağılımı
> 3. Kesikli değişkenlerin olasılık dağılımları
> 4. Sürekli değişkenlerin olasılık dağılımları
> 5. Beklenen değer
> 6. Tesadüfî değişkenin beklenen değeri (evren ortalaması)
> 7. Beklenen varyans

Önceki bölümlerde istatistiğin amacının örneklem istatistiklerinden hareket edilerek evren parametrelerinin kestirilmesi olduğu, bu kestirmenin yapılmasında olasılık teorisinden yararlanıldığı belirtilmişti. Bu teoride ve örneklem istatistiklerinden evren parametrelerinin kestirilmesi sırasında, **tesadüfî değişken**, **olasılık dağılımı** ve **beklenen değer** sıkça yararlanılan kavramlar arasındadır. İlerideki bölümlerde sık sık kullanılacak olan bu kavramlar aşağıda açıklanmaktadır.

## 8.1 Tesadüfî (Random) Değişken

Yedinci bölümde bir deneyin sonuçlarına çıktı ve bir deneyden çıkabilecek her basit olaya muhtemel olay denilmişti. Bir deney yapıldığında çıktısının ne olacağı önceden bilinemez. Çıktı örnek uzaydaki elemanlardan herhangi biri olabilir. Burada olduğu gibi, hangi değeri alacağı önceden kesin olarak bilinemeyen değişkenlere **tesadüfî (random) değişken** veya **rastlantı değişkeni** adı verilir.

Tesadüfî değişken yukarıdaki şekilde tanımlanabileceği gibi fonksiyon kavramı yardımıyla da ifade edilebilir. İki para atma deneyini göz önüne alalım. Bu deneyin örnek uzayı $S = \{YY, YT, TY, TT\}$'dir. Bu durumda örnek uzaydaki elemanlarda yer alan yazı ($Y$) sayılarıyla ilgileniliyor olsun. Bu durumda, örnek uzayın elemanlarıyla bu elemanlardaki yazı sayıları arasında bir bağıntı kuruluyor; yani örnek uzayın her elemanı bir reel sayı ile eşleniyordur. **Örnek uzayın her noktasını bir reel sayıya eşleyen fonksiyona tesadüfî (random) değişken veya rastlantı değişkeni adı verilir.**

> [!example] Örnekler
> 1. İki para atma deneyinde ilgilenilen olay yazı sayısı olduğuna göre, tesadüfî değişken yazı sayısıdır. Bu değişken $X$ ile gösterilirse
>    $$X(s): \text{Yazı sayısı}$$
>    şeklinde ifade edilebilir. $X$ değişkeninin alabileceği değerler de
>    $$X(YY) = 2, \qquad X(YT) = 1, \qquad X(TT) = 0$$
>    olur. Bu örnekteki örnek uzay ve tesadüfî değişkenin alabileceği değerler Şekil 8.1'deki gibi gösterilebilir.
>
> ```mermaid
> flowchart LR
>     subgraph S["Örnek Uzay (S)"]
>         TT["TT"]
>         TY["TY"]
>         YT["YT"]
>         YY["YY"]
>     end
>     subgraph R["X Değerleri"]
>         V0["0"]
>         V1["1"]
>         V2["2"]
>     end
>     TT --> V0
>     TY --> V1
>     YT --> V1
>     YY --> V2
> ```
> *Şekil 8.1*
>
> 2. Zar atma deneyinde olay "en az 5 gelmesi" şeklinde tanımlandığına göre, tesadüfî değişkenin değerleri $5$ ve $6$'dır.
> 3. 60 soruluk bir çoktan seçmeli test için tesadüfî değişken, doğru cevaplandırılan soru sayısı ise, tesadüfî değişkenin alabileceği değerler
>    $$X: 1, 2, 3, \dots, 60$$
>    tır. Bu örnekte tesadüfî değişkenin alabileceği değerler, $X$, bir doğal sayı olmak üzere, $1 \le X \le 60$ ifadesiyle belirtilebilir.

### 8.1.1 Tesadüfî Değişkenlerin Sınıflandırılması

$X$ tesadüfî değişkeninin alabileceği değerler bazı durumlarda sınırsız sayıda olabilir. Örneğin $X$, yılın tesadüfî olarak seçilen bir günündeki yağış miktarı olsun. Yağış miktarı belli bir birim alana düşen yağışın yüksekliğinin santimetre cinsinden değeri olduğuna göre, bu miktarlar reel sayılar kümesinde bir aralıktaki değerler yardımıyla ifade edilebilir. Bir aralıktaki bu değerler sonsuz çokluktadır. Diğer bir deyişle iki reel (gerçel) sayı arasında daima bir üçüncü reel sayı vardır. Yani belli bir gündeki yağış miktarı değişkeni süreklidir. Bu örnekte olduğu gibi, tesadüfî değişkenin alabileceği değerler bir aralığın değerleri ise böyle değişkenlere **sürekli tesadüfî değişken** adı verilir.

Diğer bir örnek olmak üzere, iki para atma deneyinde yazı sayısı değişkenini dikkate alalım. Buradaki yazı sayıları $0, 1$ ve $2$'dir. Tesadüfî değişkenin bunların dışında bir değeri yoktur. Bu tesadüfî değişken kesiklidir. Tesadüfî değişkenin alabileceği değerler sonlu sayıda veya sayılabilir sonsuz çoklukta ise bu tesadüfî değişkene **kesikli** veya **süreksiz tesadüfî değişken** denir.

> [!example] Örnekler
> 1. Bir sınıfta belli bir dersten başarısız olan öğrencilerin sayısı, bir otomobil fabrikasında belli bir zaman dilimi içinde üretilen hatalı ürünlerin sayısı, bir $\text{cm}^3$ kandaki alyuvarların sayısı ve çoktan seçmeli bir testteki doğru cevap sayıları birer kesikli tesadüfî değişkendirler.
> 2. İnsanın ömrü, bir fabrikada üretilen ampullerin ömrü (ortalama yanma süresi), boy uzunluğu, bir çoktan seçmeli testten alınan puanların standart şekilleri birer sürekli tesadüfî değişkendir.

Sosyal bilimlerdeki çalışmalarda karşılaşılan değişkenlerin çoğu kesiklidir.

## 8.2 Olasılık Dağılımı

Örnek uzayın elemanlarına olasılık değerleri tekabül ettirilebildiğinden tesadüfî değişkenin değerleri olasılık değerleri ile eşlenebilir. Tesadüfî değişkenin değerleri ile bunlara karşı gelen olasılık değerlerinin kümesine **olasılık dağılımı** denir.

Olasılık dağılımı, bir grafik, bir tablo veya bir fonksiyonla ifade edilebilir. Eğer, tesadüfî değişkenin değerlerini bunlara karşı gelen olasılık değerlerine eşleyen matematiksel bir ifade yazılabiliyorsa bu ifadeye **olasılık fonksiyonu** adı verilir. Bu fonksiyon,

$$
Y = P(X) \quad ; \quad
\begin{aligned}
X &: \text{Tesadüfî değişken} \\
P(X) &: \text{Olasılıklar}
\end{aligned}
\tag{8.1}
$$

şeklinde yazılır.

> [!note] Olasılık Dağılımının Sağlaması Gereken İki Şart
> Değişken ister sürekli, ister kesikli olsun, değişkenin alabileceği bütün değerlere ait olasılıklar aşağıdaki iki şartı sağlar:
>
> $$0 \le P(X) \le 1 \tag{8.2}$$
>
> $$\sum_{S} P(X) = 1 \tag{8.3}$$

(8.2) ifadesiyle belirtilen şart, değişkenin herhangi bir değerine veya herhangi bir olaya ait olasılığın "$0$" ile "$1$" arasında bir değer olabileceğini; (8.3) eşitliğinde belirtilen ikinci şart da, bir dağılımda değişkenin alabileceği bütün değerlere ait olasılıkların toplamının "$1$"e eşit olduğunu ifade eder.

### 8.2.1 Kesikli Değişkenlerin Olasılık Dağılımları

Kesikli tesadüfî değişkenlerin alabileceği bütün değerlere olasılıklar karşı getirilebilir. $X$ bir kesikli tesadüfî değişken, $X_i$ ($i = 1, 2, \dots, n$) $X$ değişkeninin alabileceği değerler ve bunların olasılıkları da $P(X_i)$ ($i = 1, 2, \dots, n$) ile gösterildiğine göre, $X_i$ değerleriyle bunun $P(X_i)$ olasılıklarının dağılımı bir **olasılık dağılımı** oluşturur.

> [!example] Örnekler
> 1. Tek zar atma deneyinde $X$ tesadüfî değişkeni üste gelen sayı olduğuna göre, buna ait olasılık dağılımı Tablo 8.1 ve bu dağılımın grafiği Şekil 8.2'deki gibidir.
>
> **Tablo 8.1:** Zar Atma Deneyine Ait Olasılık Dağılımı
>
> | $X$ | $P(X)$ |
> |---|---|
> | $1$ | $1/6$ |
> | $2$ | $1/6$ |
> | $3$ | $1/6$ |
> | $4$ | $1/6$ |
> | $5$ | $1/6$ |
> | $6$ | $1/6$ |
> | **Toplam** | $\sum_{X=1}^{6} P(X) = \frac{1}{6} + \frac{1}{6} + \frac{1}{6} + \frac{1}{6} + \frac{1}{6} + \frac{1}{6} = 1$ |
>
> ```mermaid
> xychart-beta
>     title "Şekil 8.2: Zar Atma Deneyine Ait Olasılık Dağılımı"
>     x-axis "X" [1, 2, 3, 4, 5, 6]
>     y-axis "P(X)" 0 --> 1
>     bar [0.1667, 0.1667, 0.1667, 0.1667, 0.1667, 0.1667]
> ```
>
> 2. İki para atma deneyinde $X$ tesadüfî değişkeni yazı sayısı olduğuna göre $X$'in olasılık dağılımı Tablo 8.2 ve bu dağılımın grafiği Şekil 8.3'teki gibidir.
>
> **Tablo 8.2:** Para Atma Deneyinde Yazı Sayısının Olasılık Dağılımı
>
> | $X$ | $P(X)$ |
> |---|---|
> | $0$ | $1/4$ |
> | $1$ | $2/4$ |
> | $2$ | $1/4$ |
> | **Toplam** | $\sum_{X=0}^{2} P(X) = \frac{1}{4} + \frac{2}{4} + \frac{1}{4} = 1$ |
>
> ```mermaid
> xychart-beta
>     title "Şekil 8.3: İki Para Atma Deneyinde Yazı Sayısı"
>     x-axis "X" [0, 1, 2]
>     y-axis "P(X)" 0 --> 1
>     bar [0.25, 0.50, 0.25]
> ```
>
> 3. Her biri 3 seçenekli çoktan seçmeli 3 test sorusunun tamamen şansla cevaplanması halinde, tesadüfî değişken doğru cevap sayısı olduğuna göre, $X$'in olasılık dağılımı Tablo 8.3 ve buna ait grafik Şekil 8.4'teki gibi oluşturulabilir.
>
> **Tablo 8.3:** Çoktan Seçmeli 3 Test Sorusunda Doğru Cevap Sayısı Tesadüfî Değişkenine Ait Olasılık Dağılımı
>
> | $X$ | $P(X)$ |
> |---|---|
> | $0$ | $1/8$ |
> | $1$ | $3/8$ |
> | $2$ | $3/8$ |
> | $3$ | $1/8$ |
> | **Toplam** | $\sum_{X=0}^{3} P(X) = \frac{1}{8} + \frac{3}{8} + \frac{3}{8} + \frac{1}{8} = 1$ |
>
> ```mermaid
> xychart-beta
>     title "Şekil 8.4: 3 Test Sorusunda Doğru Cevap Sayısı"
>     x-axis "X" [0, 1, 2, 3]
>     y-axis "P(X)" 0 --> 1
>     bar [0.125, 0.375, 0.375, 0.125]
> ```
>
> 4. Bir parayı ilk yazı gelinceye kadar atma deneyinde $X$ tesadüfî değişkeni atış sayısı olduğuna göre, $X$'in olasılık dağılımı Tablo 8.4 ve Şekil 8.5'te görüldüğü gibidir.
>
> **Tablo 8.4:** İlk Yazı Gelinceye Kadar Para Atma Deneyinde Atış Sayısı Değişkenine Ait Olasılık Dağılımı
>
> | $X$ | $P(X)$ |
> |---|---|
> | $1$ | $1/2$ |
> | $2$ | $(1/2)^2 = 1/4$ |
> | $3$ | $(1/2)^3 = 1/8$ |
> | $\dots$ | $\dots$ |
> | $n$ | $(1/2)^n$ |
> | **Toplam** | $\sum_{X=1}^{n} P(X) = \frac{1}{2} + \left(\frac{1}{2}\right)^2 + \left(\frac{1}{2}\right)^3 + \dots + \left(\frac{1}{2}\right)^n = 1$ |
>
> ```mermaid
> xychart-beta
>     title "Şekil 8.5: İlk Yazı Gelinceye Kadar Atış Sayısı"
>     x-axis "X" [1, 2, 3, "..."]
>     y-axis "P(X)" 0 --> 1
>     bar [0.5, 0.25, 0.125, 0.04]
> ```

### 8.2.2 Sürekli Değişkenlerin Olasılık Dağılımları

Kesim 1.4.2'de iki değeri arasında daima üçüncü bir değeri bulunabilen değişkenlere sürekli değişken denildiğini belirtmiş ve uzunluk, kütle ve yetenek gibi değişkenleri bunlara örnek olarak göstermiştik.

> [!info]- Kaynak: Kesim 1.4.2 — Sürekli ve Kesikli (Süreksiz) Değişkenler
> Değişkenler, aldıkları değerlerin sürekli ve kesikli (süreksiz) olması yönünden de iki sınıfa ayrılırlar. Matematiksel olarak herhangi iki değeri arasında daima bir başka değeri bulunabilen değişkenlere **sürekli değişken** denir. Başka bir deyişle sürekli değişkenin herhangi iki değerinin arası sınırsız olarak bölünebilir. Bu tür değişkenlere rasyonel sayılar karşı getirilebilir. Uzunluk, kütle, insanların zekâ düzeyleri, başarı durumları gibi değişkenler sürekli değişkenlere örnek olarak gösterilebilir. Gerçekten, örneğin bir insanın boy uzunluğu, santimetre, milimetre, milimetreden daha küçük birimlerle sınırsız olarak bölünmek suretiyle ölçülebilir.
>
> **Kesikli** değişkenlerde, sürekli değişkenlerin aksine, değişkenin farklı iki değeri arasında başka bir değeri yoktur ya da bir kaç değerden sonra başka değerler bulunamaz. Bu tür özelliklere (değişkenlere) semboller, sıfatlar veya $0, 1, 2, 3, \dots$ gibi doğal sayılar karşı getirilebilir. Örnek olarak, diploma derecesi pek iyi, iyi, orta veya $3, 2, 1$ ile belirtilebilir. Buradaki $3, 2$ ve $1$ sayıları diploma derecesi değişkeninin alabileceği değerlerdir. Bu değerlerden $3$ ile $1$ arasında $2$ değeri vardır. Fakat diploma derecesinin $1$ ile $2$ arasında veya $2$ ile $3$ arasında başka değeri bulunamaz. Bu sebeple diploma derecesi değişkeni sürekli değil, kesiklidir.
>
> Sürekli değişkenin değerleri listelenemezken kesikli değişkenin değerleri listelenebilir. Bu liste daima **sonlu** sayıda değeri ihtiva eder.
>
> **Örnekler:**
> 1. Bir sınıftaki öğrencilerin boy uzunlukları $142\text{ cm}$ ile $154\text{ cm}$ arasında değişiyorsa bu durum, $X$ boy uzunluğu değişkenini göstermek üzere, boy uzunluğu sürekli olduğundan,
>    $$142 \le X \le 154$$
>    eşitsizliğiyle gösterilebilir. Bu aralığa $142$ ve $154\text{ cm}$ ile bu aralıktaki bütün uzunluklar (sonsuz çoklukta) dahildir. Dolayısıyla $X$ (boy uzunluğu) değişkeni süreklidir.
> 2. Bir tavla zarı atıldığında üste gelen sayılar değişkeni kesiklidir. Çünkü değişkenin alabileceği bütün değerler $1, 2, 3, 4, 5$ ve $6$'dan ibarettir. Değişkenin bunlardan herhangi ikisi örneğin $2$ ile $3$ arasında başka bir değeri yoktur.
>
> Değişkenlerin sürekli veya kesikli olması, bunların alabileceği değerlere uygulanabilecek matematiksel işlemler yönünden önem taşır. Bu farklılık, istatistik ve olasılık teorisi yönünden önem taşır. Örneğin, sürekli değişkenlere ait toplam olasılıklar integral hesap yoluyla hesaplanırken kesikli değişkenlere ait olasılıklar değişkenin değerlerine ait olasılıkların toplamı ($\sum$) alınarak hesaplanır. Sürekli ve kesikli değişkenlere ait farklı olasılık dağılımları vardır. Bu dağılımlar ve bunlar üzerinde yapılan işlemlere ilerideki bölümlerde yer verilmektedir.

Bu tür değişkenler ölçme araçlarıyla tam olarak ölçülemez ve bu değişkenlerin belli değerlerine olasılık değerleri karşı getirilemez. Bu değişkenlerin olasılıklarının hesaplanabilmesi için farklı bir evren modeli gereklidir. Sürekli olasılık dağılımının anlaşılabilmesi için aşağıdaki örneği inceleyelim.

> [!example] Örnek
> Hacettepe Üniversitesi öğrencileri arasından tesadüfî olarak seçilmiş 50 öğrencinin akademik başarılarına ait ortalamaları dikkate alalım. Bunlara ait gruplandırılmış ölçümlerle ilgili frekans tablosunun ve grafiğinin Tablo 8.5 ve Şekil 8.6'daki gibi elde edildiğini varsayalım.
>
> **Tablo 8.5:** 50 Öğrencinin Akademik Başarı Ortalamalarına Ait Gerçek Grup Aralıklarına Göre Dağılımı
>
> | Sınıflar | Gerçek Grup Aralıkları | Frekanslar ($f$) | Bağıl frekanslar ($\%f$) |
> |---|---|---|---|
> | 1 | $1{,}35 - 1{,}65$ | $3$ | $0{,}06$ |
> | 2 | $1{,}65 - 1{,}95$ | $4$ | $0{,}08$ |
> | 3 | $1{,}95 - 2{,}25$ | $6$ | $0{,}12$ |
> | 4 | $2{,}25 - 2{,}55$ | $7$ | $0{,}14$ |
> | 5 | $2{,}55 - 2{,}85$ | $10$ | $0{,}20$ |
> | 6 | $2{,}85 - 3{,}15$ | $8$ | $0{,}16$ |
> | 7 | $3{,}15 - 3{,}45$ | $7$ | $0{,}14$ |
> | 8 | $3{,}45 - 3{,}75$ | $4$ | $0{,}08$ |
> | 9 | $3{,}75 - 4{,}05$ | $1$ | $0{,}02$ |
> | **Toplam** | | **$50$** | **$1{,}00$** |

Tablo 8.5'te yer alan bağıl frekanslar, bir aralığa ait frekansın toplam frekansa bölümü olduğundan, bir değerin o aralıkta olma olasılığı, bu bağıl frekansa eşittir. Eğer bağıl frekans altındaki alan $1{,}00$ olacak şekilde düzenleme yapılabilirse, bu eğri altındaki alanlar olasılıklara karşı getirilebilir. Örneğin, $7$ öğrencinin akademik başarı ortalaması $2{,}25$ ile $2{,}55$ arasındadır. Bu öğrenciler tüm grubun $0{,}14$'ünü oluşturur. $50$ öğrenci arasından tesadüfî olarak çekilecek bir öğrencinin akademik başarı ortalamasının $2{,}25$ ile $2{,}55$ arasında olması olasılığı $0{,}14$'tür.

Şekil 8.6'daki eğri sürekli hale getirildiğinde Şekil 8.7'deki hali alır. Şekil 8.7'deki eğride, yatay eksen akademik ortalamaları ($X$ tesadüfî değişkenini), düşey eksen de olasılıkları gösterir. Tesadüfî değişkenin değerleriyle bunlara ait olasılıklar bir dağılım meydana getirirler. Burada olasılığın yoğunluğu $P(X)$ denklemiyle bellidir. $P(X)$'e $X$'in **olasılık dağılımı fonksiyonu** veya **olasılık yoğunluk fonksiyonu** denir. Bu fonksiyonun grafiğinde, $X$ tesadüfî değişkeninin $a$ ve $b$ gibi iki değerine karşı gelen eğri parçasıyla yatay eksen arasındaki alan $P(X)$'in belirli integrali yardımıyla hesaplanabilir. Bu alan, $X$'in $a$ ve $b$ değerleri arasındaki bütün değerlerine karşı gelen toplam olasılığa karşı gelir. Bu sebeple $a \le X \le b$ aralığına ait olasılık

$$P(a \le X \le b) = \int_{a}^{b} f(X) \cdot dX$$

eşitliğiyle ifade edilir. Bu olasılık Şekil 8.7'deki taranan alana eşittir.

```mermaid
xychart-beta
    title "Şekil 8.6: Akademik Başarı Ortalamaları Histogramı ve Frekans Poligonu"
    x-axis "X" ["1,50", "1,80", "2,10", "2,40", "2,70", "3,00", "3,30", "3,60", "3,90"]
    y-axis "f" 0 --> 10
    bar [3, 4, 6, 7, 10, 8, 7, 4, 1]
    line [3, 4, 6, 7, 10, 8, 7, 4, 1]
```

<svg viewBox="0 0 320 175" width="320" height="175" style="max-width: 100%; height: auto; display: block; margin: 0.75rem auto;" role="img" aria-label="Şekil 8.7: Sürekli olasılık yoğunluk eğrisi ve a ile b arasındaki taralı alan"><defs><clipPath id="clipAB87"><rect x="82" y="10" width="46" height="125"/></clipPath></defs><path d="M 28,132 C 68,125 100,26 160,26 C 220,26 252,125 292,132 L 292,135 L 28,135 Z" fill="rgba(100, 149, 237, 0.45)" clip-path="url(#clipAB87)"/><path d="M 28,132 C 68,125 100,26 160,26 C 220,26 252,125 292,132" fill="none" stroke="currentColor" stroke-width="1.8"/><line x1="20" y1="135" x2="300" y2="135" stroke="currentColor" stroke-width="1.4"/><line x1="82" y1="88" x2="82" y2="135" stroke="currentColor" stroke-width="1.4"/><line x1="128" y1="36" x2="128" y2="135" stroke="currentColor" stroke-width="1.4"/><text x="82" y="152" text-anchor="middle" fill="currentColor" font-size="13" font-style="italic">a</text><text x="128" y="152" text-anchor="middle" fill="currentColor" font-size="13" font-style="italic">b</text><text x="160" y="170" text-anchor="middle" fill="currentColor" font-size="13">Şekil 8.7</text></svg>

Burada hesaplanacak $P(a \le X \le b)$ olasılığı $f(X)$ fonksiyonuna bağlıdır. $f(X)$ fonksiyonu olasılığın hesaplanmasında matematiksel modeli oluşturur. Eğer matematiksel model yanlış seçilirse olasılıklar yanlış hesaplanır.

## 8.3 Beklenen Değer

Önceki bölümde olasılık teorisinin, çok sayıda tekrar edilen bir deneyin evrendeki çıktılarının ve bunlara ait betimsel bilgilerin elde edilmesinde işe yaradığı ifade edilmişti. Şimdi bir deney, bu deneyin çok sayıda tekrarından oluşturulan bir evren ve bu deneyle ilgili bir $X$ tesadüfî değişkeni düşünelim. Bu deneyin $X$ değişkenine göre oluşturduğu evrene ait bir frekans dağılımı ve dağılımın ortalama, varyans gibi bazı betimleyicileri vardır. Olasılık dağılımı, $X$ tesadüfî değişkeninin evrendeki değerlerine ait frekans dağılımı için örneklemden ve örnek uzaydan elde edilmiş matematiksel bir model oluşturur. $X$ tesadüfî değişkeninin evrene ait betimleyicileri (ortalama, varyans vb.), $X$'in evrendeki tüm değerleri bilinmediğinden hipotetiktir. Bu hipotetik değerlere **beklenen değer** adı verilir. Beklenen değerler olasılık dağılımı yardımıyla örneklemden kestirilebilir. Kısaca beklenen değerler, tesadüfî değişkenin evrendeki frekans dağılımını betimleyen ortalama, varyans vb. parametrelerin olasılık dağılımından **kestirilen** değerleridir.

### 8.3.1 Tesadüfî Değişkenin Beklenen Değeri (Evren Ortalaması)

İki para atma deneyinde $X$ tesadüfî değişkenini yazı sayısı olarak tanımlayalım. $X$'in alabileceği değerler $0, 1$ ve $2$'dir. Bu deneyin $400.000$ defa yapıldığını kabul edelim. $400.000$ çıktının oluşturduğu bu evrende teorik olarak:
- $100.000$ tane $0$
- $200.000$ tane $1$
- $100.000$ tane $2$

gözlenmesi beklenir. $X$ tesadüfî değişkeninin olasılık dağılımı Tablo 8.6'daki gibidir.

**Tablo 8.6:** İki Para Atma Deneyinde Yazı Sayısına Ait Olasılık Dağılımı

| $X$ | $P(X)$ |
|---|---|
| $0$ | $1/4$ |
| $1$ | $2/4$ |
| $2$ | $1/4$ |
| **Toplam** | $\sum_{X=0}^{2} P(X) = \frac{1}{4} + \frac{2}{4} + \frac{1}{4} = 1$ |

Bu bilgilere göre evren ortalaması,

$$
\begin{aligned}
\mu &= 0 \cdot \frac{100\,000}{400\,000} + 1 \cdot \frac{200\,000}{400\,000} + 2 \cdot \frac{100\,000}{400\,000} \\
&= 1
\end{aligned}
$$

bulunur.

Yukarıdaki örnekte, $0, 1$ ve $2$ tesadüfî değişkenin değerleri; $\frac{1}{4}, \frac{2}{4}$ ve $\frac{1}{4}$ de bunlara karşı gelen olasılıklardır. Buradan, $X$ kesikli değişkeninin beklenen değeri, $E(X)$, $X$'in beklenen değerini göstermek üzere,

$$E(X) = \mu = \sum_{i=1}^{n} X_i \cdot P(X_i) \qquad \text{veya} \qquad E(X) = \mu = \sum_{X} X \cdot P(X) \tag{8.4}$$

eşitliğiyle yazılabilir. Son eşitlikten görüldüğü gibi, **tesadüfî değişkenin beklenen değeri evren ortalamasıdır**. Karşıt olarak evren ortalaması, tesadüfî değişkenin beklenen değeridir.

> [!example] Örnekler
> 1. Tek para atma deneyinde yazı gelme sayısının beklenen değerini hesaplayalım:
>    $X$ tesadüfî değişkeni yazı gelme sayısıdır. $X$'in olasılık dağılımı Tablo 8.7'deki gibidir.
>
> **Tablo 8.7:** Tek Para Atma Deneyinde Yazı Gelme Sayısının Olasılık Dağılımı
>
> | $X$ | $P(X)$ |
> |---|---|
> | $0$ | $1/2$ |
> | $1$ | $1/2$ |
> | **Toplam** | $\sum_{X=0}^{1} P(X) = \frac{1}{2} + \frac{1}{2} = 1$ |
>
>    $X$'in beklenen değeri,
>    $$E(X) = \mu = \sum_{X=0}^{1} X \cdot P(X) = 0 \cdot \frac{1}{2} + 1 \cdot \frac{1}{2} = \frac{1}{2}$$
>    bulunur.
>
> 2. Tek zar atma deneyinde, $X$ gözlenen sayı olduğuna göre, $X$'in beklenen değerini bulalım:
>    $$E(X) = \mu = \sum_{i=1}^{6} X_i \cdot P(X_i) = 1 \cdot \frac{1}{6} + 2 \cdot \frac{1}{6} + 3 \cdot \frac{1}{6} + 4 \cdot \frac{1}{6} + 5 \cdot \frac{1}{6} + 6 \cdot \frac{1}{6} = 3{,}5$$
>
> 3. Üç para atma deneyinde tura sayısının beklenen değeri Tablo 8.3'teki olasılıklar yardımıyla aşağıdaki gibi hesaplanabilir:
>    $$E(X) = \mu = \sum_{0}^{3} X \cdot P(X) = 0 \cdot \frac{1}{8} + 1 \cdot \frac{3}{8} + 2 \cdot \frac{3}{8} + 3 \cdot \frac{1}{8} = \frac{3}{2} = 1\frac{1}{2}$$

### 8.3.2 Beklenen Varyans

Evreni betimleyen, ortalamanın yanında diğer önemli bir istatistik evren varyansıdır. Evren varyansı, tesadüfî değişkenin değerlerinin evren ortalamasından farklarının karelerinin beklenen değeridir.

Tesadüfî değişkenin değerlerinin evren ortalamasından farklarının kareleri

$$(X - \mu)^2$$

ifadesiyle yazılabilir. Bu ifade, $X$ gibi fakat ondan başka bir tesadüfî değişkendir. Bu tesadüfî değişkenin beklenen değeri

$$E(X - \mu)^2 = \sigma_X^2 = \sum_{X=1}^{N} (X - \mu)^2 \cdot P(X) \tag{8.5}$$

biçiminde yazılır. Bu da $(X - \mu)^2$'nin ortalamasıdır. Yani

$$E(X - \mu)^2 = \sigma_X^2 = \frac{\sum_{i=1}^{N} (X_i - \mu)^2}{N} \tag{8.6}$$

dir. Son ifade, varyans tanımıdır. Diğer bir deyişle evren için **varyans, tesadüfî değişkenin değerlerinin evren ortalamasından farklarının karelerinin beklenen değeridir**. Bu değer **beklenen varyans** olarak ifade edilir.

> [!example] Örnekler
> 1. İki para atma deneyinde yazı gelme sayısına ait beklenen varyans aşağıdaki gibi bulunabilir:
>    Yukarıdaki örnekte yazı gelme sayısının evren ortalaması $\mu = 1$ bulunmuştu. (8.5) eşitliğinde bu değer kullanılarak
>    $$
>    \begin{aligned}
>    E(X - \mu)^2 = \sigma_X^2 &= \sum_{i=0}^{2} (X_i - 1)^2 \cdot P(X_i) \\
>    &= (0 - 1)^2 \cdot P(0) + (1 - 1)^2 \cdot P(1) + (2 - 1)^2 \cdot P(2) \\
>    &= 1 \cdot \frac{1}{4} + 0 \cdot \frac{1}{2} + 1 \cdot \frac{1}{4} = \frac{1}{2}
>    \end{aligned}
>    $$
>    bulunur.
>
> 2. Tek para atma deneyinde yazı gelme sayısının varyansının beklenen değeri kaçtır?
>    Yukarıdaki örnekte tek para atma deneyinde yazı gelme sayısının beklenen değeri $\mu = \frac{1}{2}$ bulunmuştu. Bu değer (8.5) eşitliğinde kullanılarak aranan varyans
>    $$
>    \begin{aligned}
>    E(X - \mu)^2 = \sigma_X^2 &= \sum_{X=0}^{1} \left(X_i - \frac{1}{2}\right)^2 \cdot P(X_i) \\
>    &= \left(0 - \frac{1}{2}\right)^2 \cdot \frac{1}{2} + \left(1 - \frac{1}{2}\right)^2 \cdot \frac{1}{2} \\
>    &= \frac{1}{4}
>    \end{aligned}
>    $$
>    bulunur.
>
> 3. Zar atma deneyinde $X$ üste gelen sayı olduğuna göre $X$'in beklenen varyansı kaçtır?
>    Kesim 8.3.1'deki örnekte, zar atma deneyinde üste gelen sayının beklenen değeri $\mu = 3{,}5$ bulunmuştur. Bu değer, (8.5) eşitliğinde yerine konularak ve Tablo 8.1'deki olasılık dağılımı kullanılarak
>    $$
>    \begin{aligned}
>    E(X - \mu)^2 = \sigma_X^2 &= \sum_{X=1}^{6} (X_i - 3{,}5)^2 \cdot P(X_i) \\
>    &= (1 - 3{,}5)^2 \cdot \frac{1}{6} + (2 - 3{,}5)^2 \cdot \frac{1}{6} + (3 - 3{,}5)^2 \cdot \frac{1}{6} \\
>    &\quad + (4 - 3{,}5)^2 \cdot \frac{1}{6} + (5 - 3{,}5)^2 \cdot \frac{1}{6} + (6 - 3{,}5)^2 \cdot \frac{1}{6} \\
>    &= 2{,}88
>    \end{aligned}
>    $$
>    elde edilir.

## Alıştırmalar

> [!question] Alıştırmalar — 8. Bölüm
> 1. Üç para atma deneyinde $X$ gözlenen yazı sayısı olduğuna göre,
>    a. $X$'in olasılık dağılımını yazınız.
>    b. $X$'in olasılık dağılımının grafiğini çiziniz.
>    c. $X$'in beklenen değerini bulunuz.
>    d. $X$'in beklenen varyansını bulunuz.
> 2. Bir radyodaki 6 transistörden 2'si bozulmuştur. Bu radyodaki transistörlerden 3'ü tesadüfî olarak çıkarılıyor. $X$ gözlenen bozuk transistör sayısı olduğuna göre,
>    a. $X$'in alabileceği değerleri yazınız.
>    b. $X$'in olasılık dağılımını bulunuz.
>    c. $X$'in olasılık dağılımının grafiğini çiziniz.
>    d. $X$'in beklenen değerini bulunuz.
>    e. $X$'in beklenen varyansını bulunuz.
> 3. $X$, aşağıdaki olasılık dağılımına sahip bir tesadüfî değişken olduğuna göre, olasılık dağılımının grafiğini çiziniz. Ayrıca aşağıdaki soruları cevaplayınız.
>
>    | $X$ | $P(X)$ |
>    |---|---|
>    | $-1$ | $1/8$ |
>    | $0$ | $1/4$ |
>    | $1$ | $1/8$ |
>    | $2$ | $1/4$ |
>    | $3$ | $1/4$ |
>
>    a. $X$'in beklenen değerini bulunuz.
>    b. $X$'in beklenen varyansını bulunuz.
> 4. 4 seçenekli çoktan seçmeli 5 soruyu tesadüfî olarak cevaplayan bir öğrencinin bu dört sorudan alacağı puanın (Her doğru cevap "1" puandır.)
>    a. Beklenen değerini
>    b. Beklenen varyansını hesaplayınız.

