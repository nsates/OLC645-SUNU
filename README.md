# Şans Sınavı

Olasılık konusunda etkileşimli 3B sunu. OLC 645 Eğitim İstatistiği, Prof. Dr. Nuri Doğan. Hazırlayan: Enes Miraç Ateş.

**Soru:** Hiç çalışmadan bu sınavı geçebilir miyim? Sınıf, soru metni olmayan 5 soruluk bir sınava telefonundan girer. Puanlar mühürlenir. Her kavram cevabın bir parçasını verir, sonunda sınıfın gerçek puanları kuramın üstüne düşer.

14 sahne, 62 adım, yaklaşık 32 dakika. İçerik yalnızca `SOURCES/Olasılık.md` dosyasına dayanır.

## Hemen aç: çevrimdışı kopya

[teslim/Sans-Sinavi.html](teslim/Sans-Sinavi.html) dosyasına çift tıkla. Tek dosyadır; internet, kurulum ya da sunucu istemez. Chrome ya da Edge kullan.

Bu kopyada telefonlar bağlanamaz. Sınıfın yerine 24 simüle öğrenci geçer ve ekranın sağ altında "Simülasyon" yazar.

Özel notlar da bu dosyanın içindedir ve `N` tuşuyla açılır. Dosyayı birine verirken bunu hesaba kat.

## Kısayollar

| Tuş | İş |
| --- | --- |
| `→`, `Boşluk`, `PageDown` | İleri |
| `←`, `PageUp` | Geri al |
| `Shift` + `→` / `←` | Sahneyi atla |
| `N` | Notlar penceresi |
| `G` | Sahne haritası |
| `S` | Simülasyona geç ya da gerçek telefonlara dön |
| `E` | 5 simüle öğrenci ekle |
| `R` | Sınıfı sıfırla (önce sorar) |
| `B` ya da `.` | Perdeyi indir ya da kaldır |
| `F` | Tam ekran |
| `H` | Kısayol listesi |

Sunum kumandası çalışır. Fareyle sürüklemek sahneyi çevirir, tekerlek yaklaştırır, çift tıklamak ilk bakışa döner.

### Sahnede tıklanan ve sürüklenenler

| Sahne | Ne yapılır? |
| --- | --- |
| 2 | Kâğıda tıkla, deney tekrarlansın. Sonra harflere tıkla, olay değişsin. |
| 4 | Zarları çemberlere sürükle. Yanlış yere bırakılan zar nedenini söyleyip döner. |
| 5 | Fareyi 1024 kâğıdın üstünde gezdir. |
| 6 | Otomobile tıkla, park etsin. |
| 9 | Kartlara tıkla, doğruyu yanlışa çevir. |
| 10 | Bir kâğıda tıkla, puanlansın. Sonra bir yığına tıkla. |
| 12 | Kırmızı uçları sürükle, alan değişsin. |
| 13 | Kırmızı desteği sürükle, denge bozulsun. |

## Notlar penceresi

`N` ayrı bir pencere açar: söylenecekler, yapılacaklar, süre, oyların gidişi, olası sorular ve kitaptaki düzeltmeler. Süre, kapaktan ilk çıkışta kendiliğinden başlar.

- Windows'ta `Win` + `P` ile **Genişlet** seçeneğini kullan. **Çoğalt** seçiliyse notlar projeksiyonda görünür.
- Çevrimdışı kopyada sayfa yenilenirse notlar penceresi kapanır. `N` ile yeniden aç, süre kaldığı yerden sürer.

## Telefonlarla prova

[Node.js](https://nodejs.org) 24 ya da üstü gerekir. İlk kez:

```powershell
npm install
```

Sonra:

```powershell
npm run prova
```

Komut iki adres yazar: sunumun adresi (bu bilgisayarda açılır) ve telefonların adresi (aynı Wi-Fi'da, QR kodla da açılır). Windows Güvenlik Duvarı sorarsa "Özel ağlar" için izin ver. Üniversite ağları cihazların birbirini görmesini engelleyebilir; evde ya da telefonun paylaştığı internetle dene.

Telefon yoksa, prova açıkken ikinci bir terminalde 30 sahte telefon bağla:

```powershell
npm run telefonlar -- 30
```

## Sunum günü

1. Sunumu anahtarlı adresten aç. Anahtar adres çubuğundan hemen silinir.
2. `Win` + `P` ile ekranı genişlet, `N` ile notları aç, notları kendi ekranında bırak.
3. Sağ altta telefon sayısı yazmalı. Provadan kalan kişi varsa `R` ile sıfırla.
4. Notlarda "Süreyi sıfırla"ya bas, sunumda `F` ile tam ekrana geç.
5. Yedek olarak `teslim/Sans-Sinavi.html` dosyasını bilgisayarda ve bir USB bellekte bulundur.

**İnternet giderse:** Sunum durmaz, sağ altta "Bağlantı koptu" yazar. `S` ile simülasyona geç ve bunu sınıfa söyle. Bağlantı gelince telefonlar kendiliğinden döner; `S` ile onlara geri dönebilirsin.

**Az telefon varsa:** `E` her basışta 5 simüle öğrenci ekler. Bunlar mavi görünür.

**Süre azalırsa:** 12. sahne bütünüyle atlanabilir (`Shift` + `→`). 6. ve 14. sahneyi kısaltma önerileri notlarda.

## Yayına alma (Cloudflare)

Henüz yapılmadı. Cloudflare hesabı gerekir.

```powershell
npx wrangler login
```

```powershell
npm run build
```

```powershell
npx wrangler deploy
```

```powershell
npx wrangler secret put PRESENTER_KEY
```

Son komut sunucu anahtarını sorar. Uzun, yalnızca harf ve rakamdan oluşan bir anahtar seç ve bu depoya yazma. Anahtar tanımlanmadan kimse sunumu yönetemez.

- Telefonlar: `https://<adres>/`
- Sunum: `https://<adres>/sunum#k=<anahtar>`

## Gizlilik

Telefonlardan ad ya da numara istenmez. Odada yalnızca rastgele bir kimlik ve verilen cevaplar durur; `R` hepsini siler. Sunumdan sonra sıfırlamayı unutma.

## Geliştirme

| Komut | İş |
| --- | --- |
| `npm run dev` | Canlı geliştirme, yalnızca bu bilgisayarda |
| `npm run teslim` | Çevrimdışı kopyayı yeniden üretir. Her değişiklikten sonra çalıştır. |
| `npm run build` | Yayın dosyalarını `dist/` içine üretir |
| `npm test` | Ekrandaki sayıları ve notları sınar |
| `npm run test:oda` | Odayı 60 sahte telefonla sınar |

| Klasör | İçerik |
| --- | --- |
| `src/scenes/` | 14 sahne, her biri ayrı dosyada |
| `src/math/` | Ekrandaki bütün sayıların tek kaynağı |
| `src/content/` | Notlar, olası sorular, düzeltmeler, oylamalar |
| `src/core/` | Çizici, kamera, sahne geçişi, kısayollar, notlar penceresi |
| `src/props/` | Zar, zarf, kâğıt, otomobil gibi 3B nesneler |
| `src/live/` | Gerçek ve simüle sınıf |
| `src/phone/` | Telefon sayfası |
| `worker/` | Cloudflare odası |
