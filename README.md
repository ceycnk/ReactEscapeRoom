# ⚛️ React Kod Odasından Kaçış

> **Bitirme Projesi** — React temellerini eğlenceli ve interaktif biçimde öğreten, tarayıcı tabanlı bir "Escape Room" oyunu.

---

## 🎮 Oyun Hakkında

**React Kod Odasından Kaçış**, hatalı veya eksik bırakılmış React kodlarını bulup düzelterek odaları kurtarmaya çalıştığın bir programlama bulmaca oyunudur.

Her oda gerçek bir React kavramını öğretir:

| Oda | Konu | Zorluk |
|-----|------|--------|
| 🔴 Oda 1 — Reaktörün Sıcaklık Kontrolü | `useState` — State doğrudan değiştirilemez | Kolay |
| 📹 Oda 2 — Güvenlik Kamerası Ağ Hatası | `useEffect` — Bağımlılık dizisi ve sonsuz döngü | Orta |
| ☢️ Oda 3 — Çekirdek Eritme Kilidi | `useRef` & `useEffect` Cleanup | Zor |

### Nasıl Oynanır?

1. Kayıt ol ve **React Güvenlik Protokolü Quizi'ni** tamamla (puan kazan)
2. Sol paneldeki görev açıklamasını oku
3. Ortadaki kod editöründe kodu düzelt
4. **"Çalıştır"** butonuna bas — canlı önizleme ve doğrulama testleri çalışır
5. Tüm testler yeşile dönerse 🎉 tebrikler, bir sonraki odaya geç!
6. Odayı tamamlayınca **Ders Notları** sayfasında öğrendiklerini gör

### Özellikler

- ⚡ **Canlı Kod Derleme** — `@babel/standalone` ile JSX doğrudan tarayıcıda derlenir, sunucuya kod gönderilmez
- 🧪 **Otomatik Test Sistemi** — Her odanın testleri DOM üzerinde buton tıklamaları simüle ederek çalışır
- 🏆 **Liderlik Tablosu** — Puan ve süreye göre sıralama
- 💡 **İpucu Sistemi** — 30 puan harcayarak ipucu satın alınabilir
- 📝 **Ders Notları** — Tamamlanan her oda yeni bir not sayfasının kilidini açar
- 🎭 **Tema ve Atmosfer** — Cyberpunk neon tasarım, CCTV efekti (Oda 2), alarm sistemi (Oda 1), zafer modali (Oda 3)

---

## 🗂 Gönderilmesi Gereken Dosyalar

> ⚠️ **`node_modules` klasörlerini GÖNDERMEYİN.** Çok büyüklerdir ve karşı taraf zaten `npm install` ile kendisi kurar.

Projeyi zip'lerken şu klasör/dosyaları **hariç tutun:**

```
backend/node_modules/
frontend/node_modules/
frontend/dist/
```

Gönderilmesi **zorunlu** dosyalar:

```
📁 backend/
   📁 src/               ✅ tüm alt klasörler
   📄 package.json       ✅
   📄 server.js          ✅
   📄 .env.example       ✅  (.env dosyasını gönderme! Aşağıya bak)

📁 frontend/
   📁 src/               ✅ tüm alt klasörler
   📄 index.html         ✅
   📄 package.json       ✅
   📄 vite.config.js     ✅
   📄 eslint.config.js   ✅

📄 README.md             ✅
```

> ⚠️ **ÖNEMLİ — `.env` dosyasını GÖNDERMEYİN!**
> `.env` dosyasında MongoDB Atlas bağlantı şifren bulunuyor. Bu dosyayı hiç kimseyle paylaşma.
> Bunun yerine aşağıda açıklanan **`.env.example`** dosyasını gönder.

---

## ⚙️ Kurulum Rehberi (Projeyi Alan Kişi İçin)

### Gereksinimler

Bilgisayarında şunların kurulu olması gerekiyor:

- [Node.js](https://nodejs.org/) **v18 veya üzeri** → `node -v` ile kontrol edebilirsin
- [MongoDB Atlas](https://www.mongodb.com/atlas) ücretsiz hesabı **VEYA** bilgisayarında yerel MongoDB kurulumu

---

### Adım 1 — MongoDB Veritabanını Hazırla

**Seçenek A: MongoDB Atlas (Ücretsiz Bulut — Önerilen)**

1. [mongodb.com/atlas](https://www.mongodb.com/atlas) adresine git ve ücretsiz hesap oluştur
2. Yeni bir **Free Tier (M0)** cluster oluştur
3. **Database Access** → Kullanıcı adı ve şifre belirle
4. **Network Access** → `0.0.0.0/0` ekle (her yerden erişim)
5. **Connect** → **Drivers** → Connection string'i kopyala:
   ```
   mongodb+srv://KULLANICI:SIFRE@cluster0.xxxxx.mongodb.net/react-escape-room?retryWrites=true&w=majority
   ```

**Seçenek B: Yerel MongoDB**

Bilgisayarında MongoDB kuruluysa connection string şu olur:
```
mongodb://127.0.0.1:27017/react-escape-room
```

---

### Adım 2 — Backend Kurulumu

```bash
# backend klasörüne gir
cd backend

# Bağımlılıkları yükle
npm install
```

`.env` dosyası oluştur (`.env.example` dosyasını kopyala ve düzenle):

```bash
# Windows'ta:
copy .env.example .env
```

`.env` dosyasını aç ve kendi bilgilerinle doldur:

```env
PORT=5000
MONGODB_URI=mongodb+srv://SENIN_KULLANICIN:SENIN_SIFREN@cluster0.xxxxx.mongodb.net/react-escape-room?retryWrites=true&w=majority
JWT_SECRET=herhangi_bir_gizli_anahtar_yaz_buraya_12345
```

Veritabanına oyun seviyelerini yükle (sadece bir kez yapılır):

```bash
npm run seed
```

Şu çıktıyı görmen gerekiyor:
```
MongoDB Connected: cluster0.xxxxx.mongodb.net
Eski seviyeler silindi.
Yeni seviyeler eklendi.
Veritabanı bağlantısı sonlandırıldı.
```

Backend sunucusunu başlat:

```bash
npm run dev
```

✅ `Server running on port 5000` mesajını görüyorsan backend hazır!

---

### Adım 3 — Frontend Kurulumu

**Yeni bir terminal penceresi aç** (backend çalışmaya devam etsin):

```bash
# frontend klasörüne gir
cd frontend

# Bağımlılıkları yükle
npm install

# Geliştirici sunucusunu başlat
npm run dev
```

Terminalde şöyle bir çıktı görürsün:

```
VITE v8.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
```

Tarayıcında **http://localhost:5173** adresine git — oyun açılacak! 🎮

---

### Adım 4 — İlk Açılışta Ne Yapmalıyım?

1. **Kayıt Ol** sayfasından yeni hesap oluştur
2. **Güvenlik Protokolü** quizini tamamla (10 soru, her doğru cevap +10 puan)
3. **Seviyelere** geç ve ilk odadan başla
4. Kodu düzelt → Çalıştır → Testleri geç → Sonraki odaya ilerle!

---

## 🛠 Teknik Mimari

```
react-escape-room/
├── backend/                      # Node.js + Express REST API
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js             # MongoDB bağlantısı
│   │   │   ├── seed.js           # Seviye verilerini DB'ye yükler
│   │   │   └── updateHints.js    # Sadece ipuçlarını günceller (user verisi korunur)
│   │   ├── controllers/
│   │   │   ├── auth.controller.js       # Kayıt, giriş, quiz, ipucu satın alma
│   │   │   ├── level.controller.js      # Seviye getirme, çözüm gönderme, puan hesaplama
│   │   │   └── leaderboard.controller.js
│   │   ├── middlewares/
│   │   │   └── auth.middleware.js       # JWT token doğrulama
│   │   ├── models/
│   │   │   ├── user.model.js            # Kullanıcı şeması (score, completedLevels, purchasedHints)
│   │   │   ├── level.model.js           # Seviye şeması (validationTests, initialCode, solutionCode)
│   │   │   └── leaderboard.model.js
│   │   └── routes/
│   └── server.js
│
└── frontend/                     # React + Vite SPA
    └── src/
        ├── components/
        │   ├── CodeEditor.jsx    # Satır numaralı kod editörü (textarea tabanlı)
        │   ├── LivePreview.jsx   # @babel/standalone ile JSX → JS derleme + render
        │   └── Terminal.jsx      # Test sonuçları ve konsol çıktıları
        ├── context/
        │   └── AuthContext.jsx   # Global kullanıcı durumu (JWT + localStorage)
        ├── pages/
        │   ├── PlayBoard.jsx     # Ana oyun ekranı — editör, preview, terminal
        │   ├── Levels.jsx        # Seviye seçim ekranı
        │   ├── Quiz.jsx          # Onboarding soruları
        │   ├── Notes.jsx         # Tamamlanan odalara ait ders notları
        │   └── Leaderboard.jsx
        └── styles/
            └── main.scss         # Cyberpunk neon tema (SCSS)
```

---

## 📡 API Endpoint'leri

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/api/auth/register` | Yeni kullanıcı kaydı |
| POST | `/api/auth/login` | Giriş yap, JWT token al |
| GET | `/api/auth/me` | Oturumu doğrula |
| POST | `/api/auth/complete-quiz` | Quiz tamamlandı, puan ekle |
| POST | `/api/auth/purchase-hint` | 30 puan harcayarak ipucu satın al |
| GET | `/api/levels` | Tüm seviyeleri listele |
| GET | `/api/levels/:num` | Seviye detayını getir |
| POST | `/api/levels/:num/submit` | Çözümü gönder, puanı güncelle |
| GET | `/api/leaderboard` | Sıralama tablosunu getir |

---

## 💰 Puan Sistemi

| Eylem | Puan |
|-------|------|
| Quiz'de her doğru cevap (ilk çözüm) | +10 puan |
| Oda 1 tamamlama (ilk çözüm) | +100 puan |
| Oda 2 tamamlama (ilk çözüm) | +150 puan |
| Oda 3 tamamlama (ilk çözüm) | +300 puan |
| Kendi rekorunu kırma (daha hızlı çözme) | +10 puan bonus |
| İpucu satın alma | -30 puan |

> Bir oda veya quiz **sadece ilk çözüldüğünde** tam puan verir. Tekrar çözümlerinde puan kazanılmaz (kendi rekor bonusu hariç).

---

## 🎨 Kullanılan Teknolojiler

**Frontend:**
- React 18 + Vite
- `@babel/standalone` — Tarayıcıda JSX derleme
- SCSS — Cyberpunk/Neon tema
- `lucide-react` — İkonlar
- `react-router-dom` — Sayfa yönlendirme
- `axios` — API istekleri

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JWT — Kimlik doğrulama
- bcryptjs — Şifre hashleme

---

## ❓ Sık Karşılaşılan Sorunlar

**"MongoDB bağlantısı kurulamıyor"**
→ `.env` dosyasındaki `MONGODB_URI` değerini kontrol et. Atlas kullanıyorsan Network Access'te IP'nin açık olduğundan emin ol.

**"npm run seed çalıştı ama seviyeler görünmüyor"**
→ Seed başarıyla tamamlandıktan sonra backend'i yeniden başlat: `npm run dev`

**"Frontend açılıyor ama login olunca hata veriyor"**
→ Backend'in çalıştığından emin ol (`npm run dev` backend klasöründe).

**"Çalıştır'a basıyorum ama testler çalışmıyor"**
→ Kodun `export default function BilesenAdi()` şeklinde başladığından emin ol.

---

*Proje React temel kavramlarını (useState, useEffect, useRef) oyun formatında öğretmek amacıyla geliştirilmiştir.*
