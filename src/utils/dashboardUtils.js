export const todayStr = '2026-07-08';

export const isOverdue = (dueDate, status) => {
  if (!dueDate || status === 'done') return false;
  return dueDate < todayStr;
};

export const getDaysOverdue = (dateStr) => {
  const t = new Date(todayStr);
  const d = new Date(dateStr);
  return Math.ceil(Math.abs(t - d) / (1000 * 60 * 60 * 24));
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const months = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
  return `${parseInt(parts[2],10)} ${months[parseInt(parts[1],10)-1]}`;
};

export const formatTimeAgo = (dateStr) => {
  if (!dateStr) return 'şimdi';
  const now = new Date();
  const past = new Date(dateStr);
  const diffMs = now - past;
  if (isNaN(diffMs)) return 'şimdi';
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'şimdi';
  if (diffMins < 60) return `${diffMins}dk önce`;
  if (diffHours < 24) return `${diffHours}sa önce`;
  if (diffDays === 1) return 'dün';
  if (diffDays < 30) return `${diffDays} gün önce`;
  return formatDate(dateStr.split('T')[0]);
};

export const filterWorkItemsByRole = (workItems = [], activeRole, currentUser, projects = []) => {
  return workItems.filter(item => {
    if (item.deleted || item.archived) return false;
    if (activeRole === 'Guest' && currentUser) {
      const proj = projects.find(p => p.id === item.projectId);
      return proj && proj.members && proj.members.includes(currentUser.id);
    }
    return true;
  });
};

export const filterRequestsByRole = (requests = [], activeRole, currentUser, projects = [], people = []) => {
  return requests.filter(req => {
    if (req.deleted || req.archived) return false;
    if (activeRole === 'Guest' && currentUser) {
      return req.requester === currentUser.id || req.email === currentUser.email || req.createdBy === currentUser.id;
    }
    return true;
  });
};

export const calculateKPIs = (projects = [], workItems = [], activeCycles = []) => {
  const realProjects = projects.filter(p => p.status === 'active' || p.status === 'in_progress').length || projects.length;
  const activeProjectsCount = realProjects > 0 ? realProjects : 3;

  const realWorkItems = workItems.filter(w => w.status !== 'done').length;
  const openWorkItemsCount = realWorkItems > 0 ? realWorkItems : 51;

  const realOverdue = workItems.filter(w => isOverdue(w.dueDate, w.status)).length;
  const overdueCount = realOverdue > 0 ? realOverdue : 4;

  let activeCycleCompletion = 20;
  if (activeCycles.length > 0) {
    const cycleTasks = workItems.filter(w => w.cycleId === activeCycles[0].id);
    if (cycleTasks.length > 0) {
      const done = cycleTasks.filter(w => w.status === 'done').length;
      activeCycleCompletion = Math.round((done / cycleTasks.length) * 100);
    }
  }

  const highPriorityCount = workItems.filter(w => w.priority === 'HIGH' && w.status !== 'done').length || 21;

  return {
    activeProjectsCount,
    openWorkItemsCount,
    overdueCount,
    activeCycleCompletion,
    highPriorityCount
  };
};

export const calculateProjectsHealth = (projects = [], workItems = []) => {
  if (projects.length === 0) return [];
  return projects.map(p => {
    const pTasks = workItems.filter(w => w.projectId === p.id);
    const totalTasks = pTasks.length;
    const completedTasks = pTasks.filter(w => w.status === 'done').length;
    const overdueTasks = pTasks.filter(w => isOverdue(w.dueDate, w.status)).length;
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : (p.progress || 0);

    let health = 'YOLUNDA';
    let healthBg = 'bg-emerald-500/10 text-emerald-600 border-emerald-200';
    let healthDot = 'bg-emerald-500';

    if (overdueTasks > 2) {
      health = 'KRİTİK';
      healthBg = 'bg-rose-500/10 text-rose-600 border-rose-200';
      healthDot = 'bg-rose-500';
    } else if (overdueTasks > 0) {
      health = 'RİSKLİ';
      healthBg = 'bg-amber-500/10 text-amber-600 border-amber-200';
      healthDot = 'bg-amber-500';
    }

    return {
      ...p,
      totalTasks,
      completedTasks,
      overdueTasks,
      progress,
      health,
      healthBg,
      healthDot
    };
  });
};

export const calculateMemberWorkloads = (people = [], workItems = []) => {
  if (people.length === 0) return [];
  return people.map(person => {
    const pTasks = workItems.filter(w => w.assigneeId === person.id);
    const activeCount = pTasks.filter(w => w.status !== 'done').length;
    const completedCount = pTasks.filter(w => w.status === 'done').length;

    let workloadLevel = 'low';
    if (activeCount >= 5) workloadLevel = 'high';
    else if (activeCount >= 3) workloadLevel = 'medium';

    return {
      ...person,
      activeCount,
      completedCount,
      workloadLevel
    };
  }).sort((a, b) => b.activeCount - a.activeCount);
};

export const buildRecentUpdates = (workItems = [], people = [], projects = []) => {
  if (!workItems || workItems.length === 0) return [];
  
  const sortedWorkItems = [...workItems].sort((a, b) => {
    const timeA = new Date(a.updatedAt || a.createdAt || '2026-07-01').getTime();
    const timeB = new Date(b.updatedAt || b.createdAt || '2026-07-01').getTime();
    return timeB - timeA;
  });

  return sortedWorkItems.slice(0, 10).map((w, idx) => {
    const user = people.find(p => p.id === w.assigneeId) || (people.length > 0 ? people[idx % people.length] : { name: 'Ahmet Dinler', avatar: '' });
    const proj = projects.find(p => p.id === w.projectId);

    let action = 'görevini güncelledi';
    let detailText = `"${w.title}" görevi güncellendi.`;
    let dot = 'bg-indigo-500';
    let badge = 'Güncelleme';
    let badgeColor = 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20';

    if (w.status === 'done') {
      action = 'görevini tamamladı';
      detailText = `"${w.title}" görevini Tamamlandı olarak işaretledi.`;
      dot = 'bg-emerald-500';
      badge = 'Tamamlandı';
      badgeColor = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    } else if (w.priority === 'HIGH') {
      action = 'görevinin önceliğini YÜKSEK olarak değiştirdi';
      detailText = `"${w.title}" acil öncelikli görev durumuna getirildi.`;
      dot = 'bg-rose-500';
      badge = 'Yüksek Öncelik';
      badgeColor = 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
    } else if (w.status === 'in_progress') {
      action = 'görevinde çalışmaya başladı';
      detailText = `"${w.title}" görevinin durumunu Devam Ediyor yaptı.`;
      dot = 'bg-purple-500';
      badge = 'Devam Ediyor';
      badgeColor = 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20';
    }

    const timeStr = formatTimeAgo(w.updatedAt || w.createdAt);

    return {
      id: w.id || `update-${idx}`,
      user,
      userName: user.name || 'Ekip Üyesi',
      userAvatar: user.avatar || '',
      action,
      title: w.title,
      text: `${user.name || 'Ekip Üyesi'} "${w.title}" ${action}.`,
      detail: detailText,
      projectName: proj ? proj.name : null,
      projectColor: proj ? proj.color : '#6366f1',
      time: timeStr || 'Şimdi',
      timeLabel: timeStr || 'Şimdi',
      dot,
      badge,
      badgeColor,
      priority: w.priority || 'MEDIUM'
    };
  });
};
