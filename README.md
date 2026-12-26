# Rich

Mac ve iPhone için kişisel takip uygulaması. Günlük plan, alışkanlık, spor, beslenme, ders, bütçe, günlük, hedef ve proje takibi tek yerde. Hesap yok, sunucu yok, veri cihazda durur.

*A personal tracking app for Mac and iPhone. No account, no server, your data stays on your devices. The interface is in Turkish.*

| | |
|---|---|
| ![Ana sayfa](docs/1-gunum.jpg) | ![Mac ve iPhone eşitlemesi](docs/2-esitleme.jpg) |
| ![Commit şehri](docs/3-commit-sehri.jpg) | ![Temalar](docs/4-temalar.jpg) |

Görsellerdeki alışkanlık, ders ve hedefler örnek veridir.

## Mac’e indir

1. [Rich-mac.zip](https://github.com/onurcakal0/rich-personal-tracking-app/raw/main/indir/Rich-mac.zip) dosyasını indir ve aç.
2. `Rich.app` dosyasını Uygulamalar klasörüne taşı ve çift tıkla.
3. Uygulama Apple tarafından onaylı (notarized) değil, bu yüzden macOS ilk açılışta engeller. Kaynağa güveniyorsan **Sistem Ayarları > Gizlilik ve Güvenlik** bölümünün altındaki **Yine de Aç** düğmesine bas. Güvenmek istemiyorsan kodu inceleyip aşağıdaki gibi kendin derle.

macOS 13.3 ve üstü, Apple silicon ve Intel.

## Tarayıcıda dene

```bash
git clone https://github.com/onurcakal0/rich-personal-tracking-app.git
cd rich-personal-tracking-app
npm install
npm run dev
```

Tarayıcıda her şey o tarayıcıya kaydedilir. Eşitleme, müzik ve posta yalnızca uygulamalarda çalışır.

## Kendin derle

**Mac:** Node 22 ve üstü ile Xcode Command Line Tools yeterli.

```bash
npm install && npm run mac
```

**iPhone:** Xcode gerekir. `ios/Rich.xcodeproj` dosyasını aç, *Signing & Capabilities* altında kendi hesabını seç, gerekirse *Bundle Identifier* alanını değiştir. Telefonu kabloyla bağlayıp çalıştır:

```bash
npm run iphone
```

Ücretsiz Apple hesabıyla kurulan uygulama 7 gün sonra yeniden kurulmak ister, veriler silinmez.

## Neler var

- **Ana sayfa:** Kartlarını kendin seçer, sürükler, boyutlandırırsın.
- **Oyun tarafı:** Yaptığın işler XP kazandırır, 60 seviye ve günlük zincir var.
- **Günün görevleri:** Görevlerini kendin yazarsın (“50 soru çöz”, “8 bardak su iç”), XP’sini uygulama metinden hesaplar. Kaydı uygulamada olan görevler kendiliğinden işaretlenir.
- **Beslenme:** 28 grupta 987 yiyecek ve içecek, günlük kalori ve makro hedefi. Değerler yaklaşıktır, kendi yemeğini de ekleyebilirsin.
- **Projeler:** Yapılacaklar, eksikler, hedefler ve notlar. GitHub kullanıcı adını yazarsan commit geçmişin pikselli bir İstanbul olur: her bina bir hafta, her yanan pencere bir commit.
- **Spor:** Hareket kütüphanesi, program hazırlama, antrenman kaydı.
- **Temalar:** 23 tema.

## Nasıl çalışıyor

| Klasör | İçerik |
|---|---|
| `src/` | Arayüz: React, TypeScript, Vite, Zustand, Motion |
| `native/` | Mac ve iPhone’un ortak Swift kodu: kayıt, eşitleme, posta |
| `mac/` | Mac uygulaması ve derleme betiği |
| `ios/` | iPhone uygulaması |

İki uygulama da aynı arayüzü WebKit içinde açar.

**Eşitleme:** Cihazlar aynı Wi-Fi’da birbirini Bonjour ile bulur ve eşleştirme sırasında üretilen anahtarla TLS üzerinden konuşur (`native/sync.swift`). Durum, her biri kendi zaman damgasını taşıyan küçük hücrelere bölünür. En yeni hücre kazanır, silinenler iz bırakır (`src/lib/cells.ts`, `src/sync.ts`).

## Gizlilik

Kayıtların cihazında durur. Uygulama yalnızca senin açtığın özellikler için dışarı bağlanır:

- **GitHub:** Kullanıcı adını yazarsan `api.github.com` ve `github-contributions-api.jogruber.de` adreslerinden herkese açık veriler okunur.
- **Posta:** Gmail hesabını bağlarsan mailler doğrudan cihazından okunur, uygulama şifren Anahtar Zinciri’nde saklanır.
- **Müzik:** Spotify’ı bağlarsan çalan şarkı alınır, sözleri için şarkı ve sanatçı adı `lrclib.net` adresine sorulur.

## Not

Bunu kendi ihtiyacım için, yapay zekâ desteğiyle geliştirdim. İncelemek ve denemek isteyenler için paylaşıyorum.

[onurcakal.com](https://onurcakal.com)
