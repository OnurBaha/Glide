export const rolesList = [
  {
    name: 'Admin',
    label: 'Yönetici',
    description: 'Tüm yetkilere sahiptir. Projeleri, kullanıcıları ve çalışma alanı ayarlarını yönetebilir.',
    colorClass: 'bg-rose-50 text-rose-700 border border-rose-100'
  },
  {
    name: 'Project Manager',
    label: 'Proje Yöneticisi',
    description: 'Projeleri, iş öğelerini ve takvimleri yönetebilir. Kullanıcı ekleyebilir fakat yetki rollerini değiştiremez.',
    colorClass: 'bg-purple-50 text-purple-700 border border-purple-100'
  },
  {
    name: 'Member',
    label: 'Üye',
    description: 'İş öğelerini görebilir, kendi görevlerini oluşturup güncelleyebilir ve yorum yapabilir.',
    colorClass: 'bg-teal-50 text-brand-teal border border-brand-teal/20'
  },
  {
    name: 'Guest',
    label: 'Misafir',
    description: 'Yalnızca kendisine atanan veya paylaşılan iş öğelerini ve raporları görüntüleyebilir.',
    colorClass: 'bg-slate-50 text-slate-600 border border-slate-200'
  }
];

export const permissionsMatrix = [
  {
    name: 'Proje Yönetimi',
    desc: 'Proje oluşturma, düzenleme ve projeleri silme.',
    roles: { Admin: true, 'Project Manager': true, Member: false, Guest: false }
  },
  {
    name: 'İş Öğesi Yönetimi',
    desc: 'İş öğesi ekleme, güncelleme, silme ve durum değiştirme.',
    roles: { Admin: true, 'Project Manager': true, Member: true, Guest: false }
  },
  {
    name: 'Kullanıcı Davet Etme',
    desc: 'Çalışma alanına yeni kullanıcı davet etme ve davetleri yönetme.',
    roles: { Admin: true, 'Project Manager': true, Member: false, Guest: false }
  },
  {
    name: 'Rol Yönetimi & RBAC',
    desc: 'Kullanıcıların erişim rollerini değiştirme ve yetki tanımlama.',
    roles: { Admin: true, 'Project Manager': false, Member: false, Guest: false }
  },
  {
    name: 'Raporlama & Analiz',
    desc: 'Proje ilerleme grafiklerini, CSV dışa aktarımlarını ve raporları görüntüleme.',
    roles: { Admin: true, 'Project Manager': true, Member: true, Guest: true }
  },
  {
    name: 'Entegrasyonlar & API',
    desc: 'Webhookları, canlı API anahtarlarını ve otomasyon kurallarını yönetme.',
    roles: { Admin: true, 'Project Manager': false, Member: false, Guest: false }
  },
  {
    name: 'Çalışma Alanı Ayarları',
    desc: 'Durumlar, etiketler ve genel çalışma alanı yapılandırmalarını düzenleme.',
    roles: { Admin: true, 'Project Manager': false, Member: false, Guest: false }
  }
];
