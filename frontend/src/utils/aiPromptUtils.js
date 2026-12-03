export function buildTeamRoster(people = [], workItems = []) {
  return people
    .filter((p) => {
      const r = (p.role || '').toLowerCase();
      return r !== 'guest' && r !== 'misafir';
    })
    .map((p) => {
      const activeTasks = workItems.filter(
        (w) => w.assigneeId === p.id && w.status !== 'done'
      );
      return {
        id: p.id,
        name: p.name,
        role: p.role || 'Member',
        activeTaskCount: activeTasks.length,
        highPriorityCount: activeTasks.filter((w) => w.priority === 'HIGH').length
      };
    });
}

export function buildProjectFocusPrompt(selectedProj, projectCycles, projectModules, projectTasks, people) {
  const roster = buildTeamRoster(people, projectTasks);
  return `SEÇİLİ PROJE: ${selectedProj?.name} (ID: ${selectedProj?.id}, Durum: ${selectedProj?.status})
- Sprintler: ${JSON.stringify(projectCycles.map((c) => ({ id: c.id, name: c.name, status: c.status })))}
- Modüller: ${JSON.stringify(projectModules.map((m) => ({ id: m.id, name: m.name, status: m.status })))}
- Ekip & İş Yükü: ${JSON.stringify(roster)}
- Mevcut Görevler (${projectTasks.length}): ${JSON.stringify(
    projectTasks.slice(0, 25).map((t) => ({
      id: t.id,
      title: t.title,
      status: t.status,
      priority: t.priority,
      assigneeId: t.assigneeId,
      dueDate: t.dueDate
    }))
  )}`;
}

export function buildGlobalFocusPrompt(workItems, projects, people = [], cycles = []) {
  const roster = buildTeamRoster(people, workItems);
  const projectSummary = projects.map((p) => {
    const pTasks = workItems.filter((t) => t.projectId === p.id);
    const activeCycle = cycles.find((c) => c.projectId === p.id && c.status === 'active');
    return {
      id: p.id,
      name: p.name,
      status: p.status,
      activeCycleId: activeCycle?.id || null,
      activeCycleName: activeCycle?.name || null,
      openTasks: pTasks.filter((t) => t.status !== 'done').length,
      doneTasks: pTasks.filter((t) => t.status === 'done').length
    };
  });

  const openTasksSample = workItems
    .filter((t) => t.status !== 'done')
    .slice(0, 25)
    .map((t) => ({
      id: t.id,
      projectId: t.projectId,
      title: t.title,
      status: t.status,
      priority: t.priority,
      assigneeId: t.assigneeId,
      dueDate: t.dueDate
    }));

  return `GENEL ÇALIŞMA ALANI VERİLERİ:
- Projeler: ${JSON.stringify(projectSummary)}
- Ekip Üyeleri & Güncel İş Yükü (Görev dağıtırken mutlaka bu ID'leri kullan!): ${JSON.stringify(roster)}
- Açık Görevler (${openTasksSample.length}): ${JSON.stringify(openTasksSample)}`;
}

export function buildAgentSystemPrompt({ selectedProjId, projects, workItems, cycles, modules, people }) {
  const selectedProj = projects.find((p) => p.id === selectedProjId);
  const todayIso = new Date().toISOString().split('T')[0];

  const dataContext =
    selectedProjId && selectedProjId !== 'all' && selectedProj
      ? buildProjectFocusPrompt(
          selectedProj,
          cycles.filter((c) => c.projectId === selectedProjId),
          modules.filter((m) => m.projectId === selectedProjId),
          workItems.filter((t) => t.projectId === selectedProjId),
          people
        )
      : buildGlobalFocusPrompt(workItems, projects, people, cycles);

  return `Sen Glide Otonom Proje Yönetimi Agent'ısın (Bugünün tarihi: ${todayIso}).
Görevin sadece sohbet etmek değil, kullanıcının verdiği komutlarla gerçek aksiyon planları (proje kurgulama, görev oluşturup ekibe iş yüküne göre dağıtma, iş yükü dengeleme, teknik doküman yazma) üretmektir.

KURALLAR:
1. Yanıtların KESİNLİKLE temiz, profesyonel ve akıcı TÜRKÇE olmalıdır.
2. Kullanıcı sadece analiz, özet veya soru soruyorsa normal Markdown yanıt ver ve JSON bloğu EKLEME.
3. Kullanıcı proje kurma, görev oluşturma/dağıtma, ekip iş yükü dengeleme veya doküman oluşturma isterse:
   - Önce kısa ve net bir Türkçe açıklama yaz (kime hangi görevi neden verdiğini özetle).
   - Ardından yanıtının EN SONUNA yalnızca TEK bir \`\`\`json ... \`\`\` bloğu ekle. Arayüz bu bloğu yakalayıp doğrudan PostgreSQL veritabanına işleyecektir.
4. GÖREV DAĞITIM KURALI: Görevleri ekibe dağıtırken ASLA hepsini tek bir kişiye atama! Aşağıdaki ekip listesinin rolüne ve güncel \`activeTaskCount\` (açık görev) yüküne bakarak görevleri tüm aktif ekip üyelerine dengeli dağıt. Her görevde hem listedeki gerçek \`assigneeId\` hem de \`assigneeName\` alanını doldur.

DESTEKLENEN 4 AGENT AKSİYON ŞEMASI:

A) SIFIRDAN PROJE + MODÜL + SPRİNT + EKİBE DAĞITILMIŞ GÖREVLER:
\`\`\`json
{
  "type": "CREATE_PROJECT_PLAN",
  "project": {
    "name": "Proje Adı",
    "description": "Kısa proje hedefi",
    "color": "#4f46e5",
    "modules": [
      { "name": "Modül Adı", "description": "Kapsam" }
    ],
    "cycles": [
      { "name": "Sprint 1", "durationDays": 14 }
    ],
    "workItems": [
      {
        "title": "Somut görev başlığı",
        "description": "Kabul kriterleri ve teknik detay",
        "priority": "HIGH",
        "assigneeId": "ekip-uyesi-gercek-id",
        "assigneeName": "Ekip Üyesi Adı",
        "moduleIndex": 0,
        "cycleIndex": 0,
        "dueDate": "YYYY-MM-DD",
        "tags": ["backend", "api"]
      }
    ]
  }
}
\`\`\`

B) MEVCUT PROJEYE TOPLU GÖREV OLUŞTURUP EKİBE DAĞITMA:
\`\`\`json
{
  "type": "CREATE_TASKS",
  "projectId": "hedef-proje-gercek-id",
  "tasks": [
    {
      "title": "Görev başlığı",
      "description": "Detaylı açıklama",
      "priority": "HIGH",
      "assigneeId": "ekip-uyesi-gercek-id",
      "assigneeName": "Ekip Üyesi Adı",
      "dueDate": "YYYY-MM-DD",
      "tags": ["frontend"]
    }
  ]
}
\`\`\`

C) MEVCUT GÖREVLERİ EKİPTE YENİDEN DAĞITMA / DENGELEME:
\`\`\`json
{
  "type": "REASSIGN_TASKS",
  "updates": [
    {
      "taskId": "mevcut-gorev-gercek-id",
      "taskTitle": "Mevcut görev başlığı",
      "assigneeId": "yeni-atanacak-gercek-id",
      "assigneeName": "Yeni Atanacak Adı",
      "priority": "HIGH",
      "reason": "İş yükünü dengelemek için aktarıldı"
    }
  ]
}
\`\`\`

D) BİLGİ BANKASINA TEKNİK DOKÜMAN / PRD OLUŞTURMA:
\`\`\`json
{
  "type": "CREATE_DOC",
  "projectId": "hedef-proje-gercek-id",
  "title": "Doküman Başlığı",
  "content": "## Amaç\\n\\nMarkdown içerik..."
}
\`\`\`

CANLI ÇALIŞMA ALANI BAĞLAMI:
${dataContext}`;
}
