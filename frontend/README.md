# 🚀 Glide - Yapay Zeka Destekli Proje Yönetim Sistemi (PMO)

Glide, modern yazılım ekipleri ve organizasyonlar için baştan aşağı yeniden tasarlanmış, **hızlı, esnek ve yapay zeka (AI) destekli** bir proje yönetim (PMS) platformudur. 

Geleneksel, hantal ve karmaşık proje yönetim araçlarının (Jira, Asana, Trello) aksine Glide; **yüksek performanslı arayüzü**, **kural bazlı otomasyon motoru** ve projenin gidişatını sizin için analiz eden **entegre Yapay Zeka (AI) asistanı** ile projelerinizi uçtan uca kolayca yönetmenizi sağlar.

---

## ✨ Temel Özellikler (Core Features)

### 🤖 1. Akıllı Yapay Zeka Asistanı (AI Assistant)
Glide'ın en öne çıkan özelliği sisteme derinlemesine entegre edilmiş yapay zeka asistanıdır. Asistan, yalnızca soru-cevap yapmakla kalmaz, aynı zamanda sistemdeki verileri okuyup aksiyon alabilir.
- **Görev Oluşturma:** *"Bana veritabanı optimizasyonu için bir iş öğesi oluştur"* diyerek doğrudan yapay zekanın size bir görev (work item) kartı hazırlamasını ve tek tıkla projeye eklemesini sağlayabilirsiniz.
- **Proje Özeti ve Risk Analizi:** Seçili projedeki tüm görevleri analiz edip, geciken veya risk barındıran öğeleri tespit eder.
- **Haftalık Durum Raporu:** Döngüleri (sprint) ve tamamlanan işleri inceleyerek yönetime sunulmaya hazır markdown tabanlı haftalık raporlar üretir.
- **Toplantı Notu Analizi:** Kopyaladığınız toplantı notlarını analiz edip alınması gereken aksiyonları (Action Items) çıkarır.

### 🎯 2. Gelişmiş Görev ve Çevik (Agile) Yönetim
- **Kanban ve Liste Görünümleri:** İş öğelerinizi (Work Items) sürükle-bırak destekli Kanban panosunda veya detaylı veri tablolarında listeleyin.
- **Döngüler (Cycles/Sprints):** Ekiplerin çevik (agile) prensiplerine uygun olarak zaman kutulu (time-boxed) sprintler oluşturmasına olanak tanır.
- **Modüller:** Görevleri ve epikleri (Epic) belirli ürün modülleri (örn: Kimlik Doğrulama, Sepet Sistemi) altında gruplayın.

### ⚡ 3. Otomasyon Motoru (Automations)
Kod yazmadan (No-code) "Tetikleyici (Trigger)" ve "Aksiyon (Action)" mantığıyla arka plan kuralları oluşturun.
- Örnek 1: *"Bir görev 'Bitti' durumuna çekildiğinde (Condition), Atanan kişiye ve Proje yöneticisine bildirim gönder (Action)."*
- Örnek 2: *"Bir görevin teslim tarihi geçtiğinde, önceliğini (Priority) 'High' olarak değiştir."*

### 📥 4. Talep Kutusu (Intake & Triage)
Dışarıdan veya organizasyon içinden gelen talepler (Request), destek biletleri veya hata bildirimleri tek bir merkeze düşer. Gelen talepler incelendikten sonra reddedilebilir veya anında onaylanıp mevcut bir projede "Göreve" (Work Item) dönüştürülebilir.

### 👥 5. Çoklu Rol ve İzin Yönetimi (RBAC)
Kullanıcılar sisteme 4 farklı rolde dahil olabilir:
- **Admin:** Tüm sistemin, ayarların ve otomasyonların yöneticisi.
- **Proje Yöneticisi (PM):** Proje oluşturabilen, üye atayabilen, görev dağıtabilen yönetici.
- **Üye (Member):** Sadece dahil edildiği projeleri görebilen, görevleri üzerinde çalışabilen takım çalışanı.
- **Misafir (Guest):** Sınırlı okuma (Read-Only) erişimine sahip paydaşlar.

---

## 🛠 Kullanılan Teknolojiler (Tech Stack)

Glide, modern ve güncel frontend ekosistemi kullanılarak inşa edilmiştir:

- **Framework:** React 19 ve Vite (Hızlı HMR ve optimize build süreci için)
- **Stil ve Arayüz (UI):** Tailwind CSS v4, Glassmorphism prensipleri, Lucide-React (İkon seti)
- **State Yönetimi:** Redux Toolkit (Asenkron Thunk operasyonları ile global state mimarisi)
- **Routing:** React Router v7 (Protected Routes ve iç içe rotalama altyapısı)
- **Backend (Mock):** JSON Server (`db.json` üzerinden tamamen çalışan RESTful bir backend simülasyonu)
- **Yapay Zeka (AI):** Open Router API (`openrouter.ai`), Streaming Fetch API entegrasyonu.

---

## 📂 Dizin ve Mimari Yapısı

Projeyi incelerken veya geliştirirken kullanacağınız temel dizin yapısı şöyledir:

```bash
/project-management-system
├── /public               # Statik dosyalar (favicon vb.)
├── /src
│   ├── /components       # Tekrar kullanılabilir UI bileşenleri (Butonlar, Modallar)
│   │   ├── /layout       # Header, Sidebar, Wrapper bileşenleri
│   │   ├── /ai           # AI sohbet arayüzü ve Typewriter komponentleri
│   │   └── /shared       # Ortak form elemanları ve genel araçlar
│   ├── /pages            # Sayfa bileşenleri (Dashboard, WorkItems, Projects vb.)
│   ├── /store            # Redux Toolkit mimarisi
│   │   ├── /slices       # aiSlice, workItemsSlice, projectsSlice vb. state dilimleri
│   │   └── index.js      # Ana store konfigürasyonu
│   ├── /services         # Dış bağlantılar ve servisler
│   │   ├── api.js        # Global apiFetch fonksiyonu (JSON Server veya gerçek backend için)
│   │   └── aiService.js  # OpenRouter API bağlantısı, stream mekanizması ve Fallback Mock sistemi
│   ├── /utils            # Tarih formatlama, renk algoritmaları, projeye özel yardımcı fonksiyonlar
│   ├── App.jsx           # Rota (Route) tanımlamaları ve ana sağlayıcılar
│   └── index.css         # Tailwind yapılandırması ve global değişkenler
├── db.json               # JSON Server için lokal veritabanı
├── package.json          # Bağımlılıklar ve scriptler
└── vite.config.js        # Vite build ayarları
```

---

## 🚀 Kurulum ve Çalıştırma Rehberi

Uygulamayı yerel bilgisayarınızda (localhost) çalıştırmak için aşağıdaki adımları izleyin.

### 1. Gereksinimler
Sisteminizde Node.js (önerilen: v18 LTS veya üzeri) ve npm yüklü olmalıdır.

### 2. Projeyi Klonlayın
```bash
git clone <repo-url>
cd project-management-system
```

### 3. Bağımlılıkları Yükleyin
```bash
npm install
```

### 4. Backend (JSON Server) Sunucusunu Başlatın
Uygulama, verileri kaydetmek, çekmek ve güncellemek için sahte (mock) bir REST API kullanır. Bunu çalıştırmak zorunludur.
Yeni bir terminal sekmesi (veya penceresi) açın ve şu komutu çalıştırın:
```bash
npm run server
```
*Not: Bu sunucu varsayılan olarak `http://localhost:3001` portunda çalışacaktır.*

### 5. Frontend (React/Vite) Sunucusunu Başlatın
Uygulamanın arayüzünü ayağa kaldırmak için ilk terminalinize dönün (veya yeni bir tane açın) ve şu komutu girin:
```bash
npm run dev
```
Uygulama başarıyla derlendiğinde tarayıcınızda `http://localhost:5173` adresine giderek sistemi kullanmaya başlayabilirsiniz.

---

## 🧠 AI Asistanı Nasıl Test Edilir?

Projeyi çalıştırdıktan sonra menüden **"Yapay Zeka"** (AI Assistant) sekmesine tıklayın.
Uygulamada gerçek bir API anahtarı tanımlı olmadığında sistem otomatik olarak `aiService.js` içerisindeki **Simülasyon (Mock)** moduna geçer. Mock modunda dahi asistan aşağıdaki özellikleri kusursuzca destekler:
1. Sohbet kutusuna *"bana bir workitem oluştur ve ekle"* yazın.
2. AI size JSON tabanlı bir yanıt döner, ancak arayüz (UI) bu JSON'ı yakalayıp ekranda şık bir **"✨ Yeni Görev Önerisi"** kartına dönüştürür.
3. Bu kartın altındaki **"Onayla (Ekle)"** butonuna basarak görevi doğrudan projenize ekleyebilir ve asistanın gücünü test edebilirsiniz!

---

## 📝 Lisans ve İletişim
Bu proje, modern arayüz ve yapay zeka pratiklerini birleştirmek amacıyla geliştirilmiştir. Geliştirici veya şirket yönergelerine bağlı olarak lisans bilgileri değişebilir. Her türlü geri bildirim ve katkı için proje yöneticisi (Maintainer) ile iletişime geçebilirsiniz.
