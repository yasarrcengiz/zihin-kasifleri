# Zihin Kaşifleri

## Kristal Görevi: 3B macera modu

Öğrenci ana ekranında **Kristal Görevi** kartı, Three.js ile oluşturulmuş gerçek zamanlı 3B macerayı açar.

- 20 bölüm, 10 farklı biyom paleti ve kademeli zorluk
- WASD / ok tuşlarıyla hareket, Space ile zıplama, ESC ile duraklatma
- Kristal toplama, engel çarpışmaları, devriye gezen enerji küreleri, can sistemi ve çıkış kapısı
- Bölüm kilidi, tamamlanan bölümler ve en iyi sürelerin tarayıcıda saklanması
- Yüksek / orta / performans grafik seçenekleri ve açılıp kapatılabilen ses efektleri
- Öğrenci hesabından çıkmadan mevcut platforma geri dönüş

**Kontroller:** WASD veya ok tuşları = hareket · Space = zıpla · ESC = duraklat

> Bu, platforma eklenen ilk kapsamlı 3B macera modülüdür. İlerleme şu anda kullanılan cihazın tarayıcısında saklanır; hesaplar arasında sunucu senkronizasyonu yoktur. EXE paketi, çevrimiçi çok oyunculu özellik, tam envanter/ekipman sistemi ve gelişmiş NPC görevleri bu sürümde bulunmaz.

---

# Zihin Kaşifleri MVP

5. sınıf öğrencileri için bulmaca ve zekâ oyunları platformunun ilk çalışan arayüz prototipi.

## İçerik
- Tek yönetici paneli
- Öğrenci adı soyadı + 6 haneli PIN ile demo giriş
- 5. sınıf şube yönetimi
- Öğrenci ekleme ve giriş bilgisi üretme
- 9 oyun kategorisi
- Şekil Dedektifi kategorisi
- Oynanabilir örnek bulmacalar
- Puan, öğrenci ilerleme ekranı
- Görev oluşturma
- Sınıf ve öğrenci başarı raporları (uygulama içinde)
- Mobil uyumlu tasarım

## Gereksinimler
- Node.js 20 veya üzeri
- npm

## Windows'ta çalıştırma
1. ZIP dosyasını bir klasöre çıkarın.
2. Klasör içinde adres çubuğuna `cmd` yazıp Enter'a basın.
3. Şu komutları çalıştırın:

```bash
npm install
npm run dev
```

4. Terminalde görünen yerel adresi tarayıcıda açın (genellikle http://localhost:5173).

## Demo girişleri

Öğretmen:
- Parola: öğretmenin belirlediği yönetici parolası

Demo öğrenci:
- Ad soyad: `Örnek Öğrenci 1`
- PIN: `123456`

Diğer demo hesaplar için yönetici panelindeki örnek öğrenci kayıtlarına bakın.

## Önemli: Demo ve canlı sistem farkı

Bu paket çalışan bir MVP arayüzüdür. Bu ilk sürümde veriler tarayıcıdaki `localStorage` alanında tutulur. Bu nedenle:
- Veriler aynı tarayıcı ve cihazda kalır.
- Farklı cihazlar arasında eşitlenmez.
- Demo yönetici parolası ve öğrenci PIN'leri üretim ortamı için güvenli kimlik doğrulama değildir.
- Öğrenci profilleri gerçek kişisel verilerle doldurulmamalıdır.
- İnternete açık biçimde öğrencilere dağıtılmamalıdır.

Canlı kullanıma geçmeden önce Supabase projesi kurulmalı; yönetici girişi Supabase Auth ile, öğrenci kodu + PIN doğrulaması güvenli Edge Function ile yapılmalı; PIN'ler yalnızca güçlü hash olarak saklanmalı ve RLS politikaları tamamlanmalıdır. Başlangıç SQL dosyası `supabase/schema.sql` içindedir. SQL tek başına canlı kimlik doğrulamayı tamamlamaz.

## Derleme testi

```bash
npm run build
```

## Sonraki geliştirme adımları
1. Supabase projesi ve ortam değişkenleri
2. Yönetici hesabı oluşturma ve MFA
3. Güvenli öğrenci giriş Edge Function'ı
4. RLS politikaları ve sunucu tarafı yetki kontrolleri
5. Görevlerin öğrenci hesabında görünmesi ve görev tamamlama akışı
6. Bulmaca havuzunun genişletilmesi ve cevap doğrulama testleri
7. Yedekleme, gizlilik ve çocuk güvenliği kontrolleri
