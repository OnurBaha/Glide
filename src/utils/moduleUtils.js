export const statusColors = {
  'Completed': 'bg-emerald-50 text-emerald-600 border border-emerald-200',
  'In Progress': 'bg-sky-50 text-sky-600 border border-sky-200',
  'Planned': 'bg-slate-100 text-slate-600 border border-slate-200'
};

export const statusTranslations = {
  'Completed': 'Tamamlandı',
  'In Progress': 'Devam Ediyor',
  'Planned': 'Planlandı'
};

// Calculate dynamic time range from modules list
export const getDynamicTimeHorizon = (projectModules = [], timeframe = '6months') => {
  const now = new Date();
  let start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  let end = new Date(now.getFullYear(), now.getMonth() + 5, 0);

  if (timeframe === 'year') {
    start = new Date(now.getFullYear(), 0, 1);
    end = new Date(now.getFullYear(), 11, 31);
  }

  // Expand horizon if project modules have earlier/later dates
  projectModules.forEach(mod => {
    if (mod.startDate) {
      const s = new Date(mod.startDate);
      if (s < start) start = new Date(s.getFullYear(), s.getMonth(), 1);
    }
    if (mod.endDate) {
      const e = new Date(mod.endDate);
      if (e > end) end = new Date(e.getFullYear(), e.getMonth() + 1, 0);
    }
  });

  // Build months array
  const months = [];
  let curr = new Date(start);
  while (curr <= end) {
    months.push(new Date(curr));
    curr.setMonth(curr.getMonth() + 1);
  }

  const totalDays = Math.max((end - start) / (1000 * 60 * 60 * 24) + 1, 1);

  return { start, end, totalDays, months };
};

export const getDynamicBarPosition = (startStr, endStr, horizon) => {
  const { start: horizonStart, end: horizonEnd, totalDays } = horizon;

  const start = startStr ? new Date(startStr) : horizonStart;
  const end = endStr ? new Date(endStr) : horizonEnd;

  const clampedStart = new Date(Math.max(horizonStart, Math.min(horizonEnd, start)));
  const clampedEnd = new Date(Math.max(horizonStart, Math.min(horizonEnd, end)));

  const leftDays = (clampedStart - horizonStart) / (1000 * 60 * 60 * 24);
  const widthDays = Math.max((clampedEnd - clampedStart) / (1000 * 60 * 60 * 24) + 1, 3);

  const left = Math.max(0, Math.min(100, (leftDays / totalDays) * 100));
  const width = Math.max(2, Math.min(100 - left, (widthDays / totalDays) * 100));

  return { left: `${left}%`, width: `${width}%` };
};
