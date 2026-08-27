# Project Architecture and Technical Specification (Glide)

Bu belge, Glide Proje Yönetim Sistemi'nin mimari yapısını, temel modüllerini ve veri akışını detaylandırmaktadır.

## 1. Mimari Genel Bakış

Proje, Vite tabanlı, tek sayfa (SPA) mimarisiyle React kullanılarak geliştirilmiştir. Durum (State) yönetimi Redux Toolkit üzerinden sağlanırken, REST tabanlı veri iletişimi `json-server` (Mock DB) kullanılarak simüle edilmektedir.

- **UI Katmanı:** React Functional Component'ler, Hooks, TailwindCSS.
- **State Katmanı:** Redux Toolkit (Thunk middleware ile asenkron API çağrıları).
- **Network Katmanı:** Fetch API tabanlı `apiFetch` modülü (Global error handling, loading states).
- **Router Katmanı:** `react-router-dom` ile Rol bazlı Protected (Korumalı) rotalar.

## 2. Temel Modüller ve İşleyişleri

### A. Görevler (Work Items & Kanban)
- Projelerin çekirdek birimidir. İş öğelerinin durumları (Todo, In Progress, In Review, Done vb.) sistem yöneticisi (Admin) tarafından "Ayarlar" sekmesinden dinamik olarak değiştirilebilir ve ayarlanabilir.
- Kullanıcılar görevleri Kanban veya List formatında görüntüleyebilirler. Kanban, durum (state) sayısına göre dinamik esner. Seçili görevler için `URLSearchParams` tabanlı detay modalları desteklenir.

### B. Otomasyonlar (Automations Motoru)
- **Tetikleyici (Trigger):** Belirli olaylar (Durum değişti, Görev eklendi vb.)
- **Koşul (Condition):** Ek filtreler (Öncelik "Yüksek" ise veya Atanan Yok ise vb.)
- **Aksiyon (Action):** Yapılacak iş (Atama yap, Bildirim gönder, Durum değiştir vb.)
- Kural motoru arka planda (kurgusal olarak) veya kullanıcı etkileşiminde devreye girerek, tekrarlayan süreçleri ve operasyonel iş yükünü otomatikleştirir.

### C. Talepler (Triage Inbox / Requests)
- Dış kullanıcıların (Müşteri/Guest) direkt proje içine görev (Work Item) açmaları engellenmiştir. Bunun yerine taleplerini form aracılığıyla sisteme girerler.
- Toplanan tüm bildirimler Triage Inbox'ta bekler. Proje Yöneticisi talebi inceler; eksik görürse reddedebilir veya onaylarsa doğrudan bir "Görev" (Work Item) oluşturur.

### D. Döngüler (Cycles/Sprints)
- Agile ve Scrum metodolojilerine uygun sprint takipleri yapılmasını sağlar.
- Aktif, Planlanmış ve Geçmiş döngülerin tamamlanma (Burn-down benzeri) metrikleri Dashboard ile entegre edilmiştir.

### E. AI Asistanı (Yapay Zeka Modülü)
- `AIAssistantView` sayfası ile kullanıcıya proaktif proje tavsiyeleri sunar. 
- Doğal dil yeteneklerine sahip olup, projelerin özet raporlarını çıkarabilir, otomatik görevler oluşturabilir veya otomasyon kuralları önerebilir.

## 3. Rol ve Yetki Modeli

| Rol | Yetki Özeti |
|---|---|
| **Admin** | Sistemdeki tüm verilere tam erişim. Kural, Rol ve Etiket ayarlarını değiştirme yetkisi. |
| **Project Manager** | Üyesi veya sahibi olduğu projelerde yetkili. Proje ayarları, döngü (cycle), rapor ve otomasyonlara erişim hakkı. |
| **Member** | Atandığı görevleri görme, süreçlerini (durumunu) ilerletme. Kısıtlı yönetim araçlarına (Settings/Automations onlara kapalıdır) erişimi vardır. |
| **Guest** | Müşteriler veya dış paydaşlar. Yalnızca public özellikli projeleri veya kendi ilettikleri taleplerini görüntüleyebilirler. Sistem mimarisindeki Döngüler ve Raporlar onlara tamamen kapalıdır. |

## 4. Redux Store Yapısı (State Management)

Store içerisindeki temel dilimler (`slices`):
- `auth`: Oturum (Login) yönetimi ve aktif rol simülasyonu (Rol değiştirici dahil).
- `projects`: Aktif ve arşivli projeler.
- `workItems`: Projelerin kalbi olan tüm görev (iş öğeleri) listesi.
- `cycles`, `modules`, `docs`, `requests`: İlgili iş nesnelerinin verileri.
- `people`: Ekip üyeleri ve kullanıcı (rol) profilleri.
- `settings`: Dinamik iş akış (workflow) durumları (states) ve küresel etiket (label) tanımları.

## 5. UI/UX Tasarım Kodları

- **Glassmorphism (Cam Efekti):** Uygulama genelinde `glass-panel`, `glass-card` veya Tailwind tabanlı `bg-white/80 backdrop-blur` sınıfları kullanılarak buzlu cam efekti sağlanmıştır.
- **Micro-Animations:** Tıklama, sürükle-bırak veya sekme değişimlerinde, öğelerin pürüzsüz animasyonlarla (framer-motion esintili transitionlar) belirmesi amaçlanmıştır.
- **Karanlık Tema (Dark Mode):** Uygulama `html.dark` seçicisi üzerinden entegre Tailwind ayarları ile koyu renk uyumluluğuna tamamen sahiptir. Arka plan ışık taşmaları ve gölgeler bu temaya göre özenle tasarlanmıştır.

## 6. Gelecek Geliştirmeler (Roadmap)
- Gerçek bir Backend (Node.js/Go vb.) ile entegrasyon ve veritabanı (PostgreSQL/MongoDB) kurulumu. (Şu anki JSON Server sadece prototiptir).
- Gerçek zamanlı görev takibi (WebSocket / Socket.io vb. eklenmesi).
- Karmaşık metrik raporlamaları için D3.js veya Recharts tabanlı dinamik veri görselleştirme tablolarının entegrasyonu.
