export const buildProjectFocusPrompt = (selectedProj, projectCycles, projectModules, projectTasks, people) => {
  return `Şu anda sadece seçili olan "${selectedProj?.name}" (ID: ${selectedProj?.id}) projesine ve onun altındaki tüm görev listesine odaklanıyorsun. Sana sağlanan veriler doğrudan bu projeye aittir. Nokta atışı risk analizi, geciken işleri ve sprint durumunu detaylandır.

SEÇİLİ PROJE VERİLERİ (${selectedProj?.name}):
- Proje Detayı: ${JSON.stringify({ name: selectedProj?.name, status: selectedProj?.status, health: selectedProj?.health })}
- Döngüler (Cycles): ${JSON.stringify(projectCycles.map((c) => ({ name: c.name, status: c.status })))}
- Modüller (Modules): ${JSON.stringify(projectModules.map((m) => ({ name: m.name, status: m.status })))}
- Tüm Görev Listesi (Minimal Ham Veri): ${JSON.stringify(projectTasks.map((t) => ({ title: t.title, status: t.status, priority: t.priority, dueDate: t.dueDate })))}
- Ekip Üyeleri: ${JSON.stringify(people.map((p) => ({ name: p.name, role: p.role })))}`;
};

export const buildGlobalFocusPrompt = (workItems, projects) => {
  const todoCount = workItems.filter((t) => t.status === 'todo').length;
  const inProgressCount = workItems.filter((t) => t.status === 'in_progress').length;
  const doneCount = workItems.filter((t) => t.status === 'done').length;

  const highPriorityCount = workItems.filter((t) => t.priority === 'HIGH' && t.status !== 'done').length;
  const overdueCount = workItems.filter((t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length;

  const criticalTasksSummary = workItems
    .filter((t) => t.status === 'in_progress' || (t.priority === 'HIGH' && t.status !== 'done'))
    .slice(0, 12)
    .map((t) => `- ${t.title} [Durum: ${t.status}, Öncelik: ${t.priority}]`)
    .join('\n');

  const projectBreakdown = projects.map((p) => {
    const pTasks = workItems.filter((t) => t.projectId === p.id);
    return `- 💼 ${p.name}: Toplam ${pTasks.length} Görev [Bekleyen: ${pTasks.filter((t) => t.status === 'todo').length}, Aktif: ${pTasks.filter((t) => t.status === 'in_progress').length}, Biten: ${pTasks.filter((t) => t.status === 'done').length}]`;
  }).join('\n');

  return `Şu anda tüm "Workspace" genelinde makro düzeyde bir üst yönetici analizi yapıyorsun. Sana sağlanan akıllı metrik özetlerini, proje bazlı görev sayılarını ve kritik riskli aktif görevleri inceleyerek darboğazları tespit et.

GENEL ÇALIŞMA ALANI ÖZET METRİKLERİ:
- Toplam Proje Sayısı: ${projects.length}
- Toplam Görev Sayısı: ${workItems.length} (Yapılacak: ${todoCount}, Devam Eden: ${inProgressCount}, Biten: ${doneCount})
- Yüksek Öncelikli Aktif Görevler: ${highPriorityCount} adet
- Geciken Görev Sayısı: ${overdueCount} adet

PROJE BAZLI DAĞILIM:
${projectBreakdown}

EN KRİTİK / AKTİF GÖREVLER (Örneklem):
${criticalTasksSummary}`;
};
