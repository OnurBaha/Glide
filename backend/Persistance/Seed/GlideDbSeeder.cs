using System.Text.Json;
using Core.Security.Hashing;
using Domain.Entities;
using Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Persistance.Contexts;

namespace Persistance.Seed;

public static class GlideDbSeeder
{
    public static async Task SeedAsync(GlideDbContext db, CancellationToken ct = default)
    {
        if (await db.Users.AnyAsync(ct))
            return;

        // 1. Seed Users (Real HMACSHA512 hashed passwords — demo password: "password123")
        User MakeUser(string first, string last, string email, UserRole role, string title, string avatar)
        {
            HashingHelper.CreatePasswordHash("password123", out var hash, out var salt);
            return new User(first, last, email, role, hash, salt, title, avatar, status: true);
        }

        var admin = MakeUser("Onur", "Baha Koç", "admin@marmara.tech.hub", UserRole.Admin, "Lead Full-Stack Developer", "https://api.dicebear.com/9.x/initials/svg?seed=OB");
        var pm = MakeUser("Elif", "Yılmaz", "pm@marmara.tech.hub", UserRole.ProjectManager, "Proje Yöneticisi", "https://api.dicebear.com/9.x/initials/svg?seed=EY");
        var dev1 = MakeUser("Kerem", "Demir", "member@marmara.tech.hub", UserRole.Member, "Backend .NET Developer", "https://api.dicebear.com/9.x/initials/svg?seed=KD");
        var dev2 = MakeUser("Zeynep", "Arslan", "zeynep@marmara.tech.hub", UserRole.Member, "Frontend React Developer", "https://api.dicebear.com/9.x/initials/svg?seed=ZA");
        var dev3 = MakeUser("Emre", "Kaya", "emre@marmara.tech.hub", UserRole.Member, "QA & DevOps Engineer", "https://api.dicebear.com/9.x/initials/svg?seed=EK");
        var guest = MakeUser("Selin", "Aydın", "guest@marmara.tech.hub", UserRole.Guest, "Müşteri Temsilcisi", "https://api.dicebear.com/9.x/initials/svg?seed=SA");

        var users = new[] { admin, pm, dev1, dev2, dev3, guest };
        db.Users.AddRange(users);

        // 2. Seed Workspace & Settings
        var workspace = new Workspace("Marmara Teknoloji Geliştirme Alanı", "marmara-tech-hub", "Marmara Tech Hub A.Ş.", "Pro", admin.Id);
        db.Workspaces.Add(workspace);

        foreach (var u in users)
            db.WorkspaceMembers.Add(new WorkspaceMember(workspace.Id, u.Id, u.Role));

        var defaultStates = new[]
        {
            new { id = "todo", name = "Yapılacak", color = "bg-slate-100 text-slate-800 border-slate-200" },
            new { id = "in_progress", name = "Devam Ediyor", color = "bg-blue-100 text-blue-800 border-blue-200" },
            new { id = "in_review", name = "İncelemede", color = "bg-amber-100 text-amber-800 border-amber-200" },
            new { id = "done", name = "Tamamlandı", color = "bg-emerald-100 text-emerald-800 border-emerald-200" }
        };
        var defaultLabels = new[] { "BACKEND", "FRONTEND", "BUG", "TASK", "UI/UX", "API", "DB", "DEVOPS" };

        db.WorkspaceSettings.Add(new WorkspaceSetting
        {
            WorkspaceId = workspace.Id,
            Language = "tr",
            Theme = "light",
            NotificationsEnabled = true,
            MockEnabled = false,
            MockDelay = 250,
            WorkflowStatesJson = JsonSerializer.Serialize(defaultStates),
            LabelsJson = JsonSerializer.Serialize(defaultLabels)
        });

        // 3. Seed Projects
        var now = DateTime.UtcNow;
        var p1 = new Project
        {
            WorkspaceId = workspace.Id,
            Key = "GLD",
            Name = "Glide Core Platform v2",
            Organization = "Marmara Tech Hub",
            Description = ".NET 10 Clean Architecture ve React 19 tabanlı kurumsal proje yönetim platformu çekirdeği.",
            Color = "#6366f1",
            Status = "Active",
            Health = ProjectHealth.OnTrack,
            StartDate = now.AddDays(-30),
            DueDate = now.AddDays(45),
            IsStarred = true,
            OwnerId = admin.Id
        };
        var p2 = new Project
        {
            WorkspaceId = workspace.Id,
            Key = "PAY",
            Name = "Ödeme & Abonelik Altyapısı",
            Organization = "Marmara Tech Hub",
            Description = "Çok kiracılı faturalandırma, webhook doğrulama ve abonelik yönetim servisi.",
            Color = "#0ea5e9",
            Status = "Active",
            Health = ProjectHealth.AtRisk,
            StartDate = now.AddDays(-20),
            DueDate = now.AddDays(25),
            IsStarred = true,
            OwnerId = pm.Id
        };
        var p3 = new Project
        {
            WorkspaceId = workspace.Id,
            Key = "MOB",
            Name = "Müşteri Portalı & Mobil UI",
            Organization = "Marmara Tech Hub",
            Description = "Müşteri talepleri, canlı durum takibi ve bildirim arayüzleri.",
            Color = "#10b981",
            Status = "Active",
            Health = ProjectHealth.OnTrack,
            StartDate = now.AddDays(-15),
            DueDate = now.AddDays(60),
            IsStarred = false,
            OwnerId = pm.Id
        };
        db.Projects.AddRange(p1, p2, p3);

        foreach (var p in new[] { p1, p2, p3 })
        {
            db.ProjectMembers.AddRange(
                new ProjectMember(p.Id, admin.Id, "owner"),
                new ProjectMember(p.Id, pm.Id, "manager"),
                new ProjectMember(p.Id, dev1.Id, "developer"),
                new ProjectMember(p.Id, dev2.Id, "developer"),
                new ProjectMember(p.Id, dev3.Id, "qa")
            );
        }

        // 4. Seed Cycles (Sprints)
        var c1 = new Cycle(p1.Id, "Sprint 14 — PostgreSQL & JWT Geçişi", "Backend mimarisinin canlı PostgreSQL ve JWT auth ile birleştirilmesi.", CycleStatus.Active, now.AddDays(-7), now.AddDays(7), 34);
        var c2 = new Cycle(p1.Id, "Sprint 15 — Raporlama & Otomasyon", "Geciken görev raporları ve kural motoru iyileştirmeleri.", CycleStatus.Draft, now.AddDays(8), now.AddDays(22), 28);
        var c3 = new Cycle(p2.Id, "Sprint 8 — Webhook Güvenliği", "HMAC imza doğrulama ve retry kuyruğu.", CycleStatus.Active, now.AddDays(-5), now.AddDays(9), 21);
        var c4 = new Cycle(p3.Id, "Sprint 5 — Talep Triyaj Ekranı", "Müşteri taleplerinin tek tıkla iş öğesine çevrilmesi.", CycleStatus.Completed, now.AddDays(-21), now.AddDays(-7), 20);
        db.Cycles.AddRange(c1, c2, c3, c4);

        // 5. Seed Modules (Epics)
        var m1 = new Domain.Entities.Module(p1.Id, "Kimlik & Yetkilendirme (RBAC)", "JWT token, HMACSHA512 şifreleme ve rol bazlı erişim kontrolü.", admin.Id, "in_progress", now.AddDays(-14), now.AddDays(10));
        var m2 = new Domain.Entities.Module(p1.Id, "Kanban & Sprint Planlama", "Sürükle-bırak iş öğeleri, toplu işlem ve sprint metrikleri.", dev2.Id, "completed", now.AddDays(-30), now.AddDays(-2));
        var m3 = new Domain.Entities.Module(p2.Id, "Fatura & Webhook Motoru", "İdempotent ödeme işleme ve otomatik yeniden deneme.", dev1.Id, "in_progress", now.AddDays(-10), now.AddDays(20));
        var m4 = new Domain.Entities.Module(p3.Id, "Self-Servis Müşteri Talepleri", "Gelen kutusu, önceliklendirme ve proje bağlantısı.", pm.Id, "in_progress", now.AddDays(-12), now.AddDays(18));
        db.Modules.AddRange(m1, m2, m3, m4);

        // 6. Seed WorkItems
        var wi1 = new WorkItem(p1.Id, "PostgreSQL EF Core EntityConfigurations ve Migration kurulumu", "Tüm 17 tablo için Fluent API kısıtlamaları, indexler ve soft-delete filtrelerinin yazılması.", WorkItemStatus.Done, WorkItemPriority.High, WorkItemType.Feature, 5, admin.Id, pm.Id, c1.Id, m1.Id, null, now.AddDays(-2), "[\"BACKEND\",\"DB\"]");
        var wi2 = new WorkItem(p1.Id, "JWT Bearer Authentication ve HMACSHA512 Login endpointi", "Düz metin şifre doğrulamasını kaldırıp güvenli token üretimine geçiş.", WorkItemStatus.Done, WorkItemPriority.Urgent, WorkItemType.Feature, 5, admin.Id, pm.Id, c1.Id, m1.Id, null, now.AddDays(-1), "[\"BACKEND\",\"API\"]");
        var wi3 = new WorkItem(p1.Id, "Navbar'a Yönetici Ayarları (/ayarlar) erişimi ve Mega Menü filtre düzeltmesi", "Starred, Mine, Overdue ve High Priority URL query parametrelerinin aktif edilmesi.", WorkItemStatus.InProgress, WorkItemPriority.High, WorkItemType.Bug, 3, dev2.Id, admin.Id, c1.Id, m2.Id, null, now.AddDays(2), "[\"FRONTEND\",\"BUG\"]");
        var wi4 = new WorkItem(p1.Id, "Görev yorumlarının ve proje üyelerinin kalıcı olarak yüklenmesi", "Sayfa yenilendiğinde (F5) yorumların ve üyelerin SQL'den eksiksiz gelmesi.", WorkItemStatus.InReview, WorkItemPriority.High, WorkItemType.Bug, 3, dev1.Id, pm.Id, c1.Id, m2.Id, null, now.AddDays(1), "[\"BACKEND\",\"FRONTEND\"]");
        var wi5 = new WorkItem(p1.Id, "Canlı Aktivite Akışı (ActivityStream) gerçek DB entegrasyonu", "Tüm CRUD olaylarının Activities tablosuna kaydedilmesi.", WorkItemStatus.Todo, WorkItemPriority.Medium, WorkItemType.Task, 3, dev1.Id, admin.Id, c1.Id, m1.Id, null, now.AddDays(4), "[\"BACKEND\",\"API\"]");
        var wi6 = new WorkItem(p1.Id, "GitHub Actions CI/CD build ve test pipeline kurulumu", "Her push'ta dotnet build + vite build otomatik doğrulaması.", WorkItemStatus.Todo, WorkItemPriority.Medium, WorkItemType.Improvement, 2, dev3.Id, admin.Id, c2.Id, m1.Id, null, now.AddDays(9), "[\"DEVOPS\"]");
        var wi7 = new WorkItem(p2.Id, "Webhook HMAC-SHA256 imza doğrulama middleware'i", "Sahte ödeme callback isteklerini engellemek için imza doğrulama.", WorkItemStatus.InProgress, WorkItemPriority.Urgent, WorkItemType.Feature, 8, dev1.Id, pm.Id, c3.Id, m3.Id, null, now.AddDays(-1), "[\"BACKEND\",\"API\"]");
        var wi8 = new WorkItem(p2.Id, "Fatura PDF dışa aktarım servisinde Türkçe karakter hatası", "UTF-8 font embedding düzeltmesi.", WorkItemStatus.Todo, WorkItemPriority.High, WorkItemType.Bug, 3, dev2.Id, dev3.Id, c3.Id, m3.Id, null, now.AddDays(-3), "[\"BUG\",\"FRONTEND\"]");
        var wi9 = new WorkItem(p3.Id, "Müşteri talebinden tek tıkla WorkItem dönüştürme akışı", "Dönüştürülen taleplerde ConvertedWorkItemId bağlantısının kaydedilmesi.", WorkItemStatus.Done, WorkItemPriority.Medium, WorkItemType.Feature, 5, dev2.Id, pm.Id, c4.Id, m4.Id, null, now.AddDays(-8), "[\"FRONTEND\",\"TASK\"]");
        var wi10 = new WorkItem(p3.Id, "Mobil görünümde tablo yatay kaydırma iyileştirmesi", "Küçük ekranlarda taşma sorunlarının giderilmesi.", WorkItemStatus.Todo, WorkItemPriority.Low, WorkItemType.Improvement, 2, dev2.Id, pm.Id, c4.Id, m4.Id, null, now.AddDays(6), "[\"UI/UX\"]");

        db.WorkItems.AddRange(wi1, wi2, wi3, wi4, wi5, wi6, wi7, wi8, wi9, wi10);

        // 7. Seed Comments
        db.Comments.AddRange(
            new Comment(pm.Id, "PostgreSQL şeması çok temiz oldu, cascade çakışması olmadan migration geçiyor.", wi1.Id),
            new Comment(dev1.Id, "JWT token süresini 8 saat yaptık, Refresh mekanizmasını Sprint 15'e alabiliriz.", wi2.Id),
            new Comment(admin.Id, "Navbar filtrelerini URL SearchParams ile senkronize ediyoruz.", wi3.Id)
        );

        // 8. Seed Docs
        db.Docs.AddRange(
            new Doc("Glide Mimari & PostgreSQL Kılavuzu", "## Clean Architecture\n\n- **Core**: Repository, JWT, HMACSHA512 Hashing, Validation & Exception Middleware\n- **Domain**: 17 Entity + 7 Enum\n- **Application**: MediatR CQRS, FluentValidation, Business Rules\n- **Persistance**: EF Core 10 + PostgreSQL\n- **WebAPI**: Thin REST Controllers + Swagger", admin.Id, p1.Id, wi1.Id),
            new Doc("Ödeme Webhook Güvenlik Standartları", "### Zorunlu Kontroller\n1. `X-Signature` HMAC-SHA256 doğrulaması\n2. Replay attack koruması (5 dk timestamp penceresi)\n3. Idempotency-Key ile çift tahsilat engelleme", pm.Id, p2.Id, wi7.Id)
        );

        // 9. Seed Customer Requests
        db.CustomerRequests.AddRange(
            new CustomerRequest("CSV / Excel Rapor Dışa Aktarım Talebi", "Yönetim kurulu haftalık sprint raporlarını tek tıkla Excel olarak indirmek istiyor.", "Ahmet Çelik (Kurumsal Müşteri)", "ahmet@ornekfirma.com", WorkItemPriority.High, RequestStatus.Inbox, p1.Id, guest.Id),
            new CustomerRequest("E-posta ile Geciken Görev Hatırlatıcısı", "Son teslim tarihi geçen yüksek öncelikli görevlerde sorumlu kişiye bildirim düşsün.", "Selin Aydın", "guest@marmara.tech.hub", WorkItemPriority.Medium, RequestStatus.Triaged, p3.Id, guest.Id)
        );

        // 10. Seed Automation Rules
        db.AutomationRules.AddRange(
            new AutomationRule(workspace.Id, "Görev Tamamlandığında Bildirim Kaydet", "item_status_changed", "status_equals_done", "log_activity", p1.Id, "{\"notifyOwner\":true}", true)
            {
                ConditionsJson = "[{\"field\":\"status\",\"operator\":\"equals\",\"value\":\"done\"}]"
            },
            new AutomationRule(workspace.Id, "Acil Hata Açıldığında PM'e Ata", "item_created", "priority_equals_high", "assign_to_pm", p2.Id, $"{{\"assigneeId\":\"{pm.Id}\"}}", true)
            {
                ConditionsJson = "[{\"field\":\"priority\",\"operator\":\"equals\",\"value\":\"HIGH\"}]"
            }
        );

        // 11. Seed Real Activities
        db.Activities.AddRange(
            new Activity(workspace.Id, admin.Id, "CREATED", "Project", p1.Id, "Glide Core Platform v2 projesini oluşturdu.", p1.Id) { TargetTitle = p1.Name },
            new Activity(workspace.Id, admin.Id, "STATUS_CHANGED", "WorkItem", wi2.Id, "JWT Bearer Authentication görevini Tamamlandı durumuna taşıdı.", p1.Id) { TargetTitle = wi2.Title },
            new Activity(workspace.Id, pm.Id, "COMMENTED", "WorkItem", wi1.Id, "PostgreSQL migration görevine yorum bıraktı.", p1.Id) { TargetTitle = wi1.Title },
            new Activity(workspace.Id, dev1.Id, "UPDATED", "WorkItem", wi7.Id, "Webhook HMAC-SHA256 görevini Devam Ediyor olarak güncelledi.", p2.Id) { TargetTitle = wi7.Title }
        );

        await db.SaveChangesAsync(ct);
    }
}
