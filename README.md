# Olasılık Gözlemevi — 3B Etkileşimli Sunu (OLC 645)

Hacettepe Üniversitesi Eğitim Bilimleri Enstitüsü, Eğitimde Ölçme ve Değerlendirme Tezli Yüksek Lisans programı **OLC 645 Eğitim İstatistiği** dersi için hazırlanmış, Yaşar Baykul'un *Sosyal Bilimler İçin İstatistik* kitabının **7. Bölüm: Olasılık** içeriğine dayalı etkileşimli Three.js 3B sunusu ve eşlik eden yazılı rapor.

## Hızlı Kullanım (Çevrimdışı Sunum)

1. `dist/index.html` dosyasına doğrudan çift tıklayarak herhangi bir modern tarayıcıda (internet bağlantısı veya sunucu gerekmeden) açabilirsiniz.
2. Dönem sonu yazılı teslim için `RAPOR.md` ve tarayıcıdan `Ctrl+P` ile PDF'e dönüştürebileceğiniz `RAPOR.html` dosyaları kök dizinde yer almaktadır.

## Sunucu, Ders Sorumlusu ve Tarih Bilgilerini Güncelleme

`src/config/meta.ts` dosyasındaki `PRESENTATION_META` nesnesinden üniversite, ders sorumlusu, tarih ve grup sunucu adlarını tek yerden düzenleyebilirsiniz.

## Klavye Kısayolları

- `Sağ Ok` / `Boşluk` / `PageDown`: Sonraki sahne
- `Sol Ok` / `PageUp`: Önceki sahne
- `T`: Gözlemevi Koyu ↔ Aydınlık Projektör Teması
- `M`: Web Audio ses geri bildirimi (varsayılan kapalı)
- `N`: Sunucu notları, sayfa referansları, olası Soru–Cevap ve zamanlayıcı çekmecesi
- `G`: Tüm 11 sahneye hızlı atlama haritası
- `Q`: Sınıf Tartışması sorusu ve yanıtını aç/kapat
- `F`: Tam ekran
- Fare sürükleme / tekerlek: 3B sahneyi döndürme ve yakınlaştırma (çift tıklama sıfırlar)
