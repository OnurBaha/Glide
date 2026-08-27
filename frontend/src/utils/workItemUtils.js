export const priorityWeight = { HIGH: 3, MEDIUM: 2, LOW: 1 };

export const priorityColors = {
  HIGH: 'bg-rose-50 text-rose-600 border border-rose-100',
  MEDIUM: 'bg-amber-50 text-amber-600 border border-amber-100',
  LOW: 'bg-slate-100 text-slate-600 border border-slate-200'
};

export const statuses = [
{ id: 'backlog', name: 'Birikmiş İşler', color: 'bg-slate-500', bgLight: 'bg-slate-50/50' },
{ id: 'todo', name: 'Yapılacak', color: 'bg-cyan-500', bgLight: 'bg-cyan-50/50' },
{ id: 'in_progress', name: 'Devam Ediyor', color: 'bg-amber-500', bgLight: 'bg-amber-50/50' },
{ id: 'in_review', name: 'İncelemede', color: 'bg-purple-500', bgLight: 'bg-purple-50/50' },
{ id: 'done', name: 'Tamamlandı', color: 'bg-emerald-500', bgLight: 'bg-emerald-50/50' }];