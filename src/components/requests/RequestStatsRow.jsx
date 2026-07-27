import React from 'react';

export default function RequestStatsRow({
  counts,
  tabGroup,
  statusTab,
  setStatusTab
}) {
  const filteredTabs = [
    { id: 'all', label: 'Tümü', count: counts.all, color: 'bg-slate-500' },
    { id: 'pending', label: 'Bekleyen', count: counts.pending, color: 'bg-amber-500' },
    { id: 'approved', label: 'Onaylanan', count: counts.approved, color: 'bg-blue-500' },
    { id: 'converted', label: 'Dönüşen', count: counts.converted, color: 'bg-emerald-500' },
    { id: 'declined', label: 'Reddedilen', count: counts.declined, color: 'bg-rose-500' }
  ].filter(tab => {
    if (tabGroup === 'archive') {
      return tab.id === 'all' || tab.id === 'converted' || tab.id === 'declined';
    }
    if (tabGroup === 'trash') {
      return tab.id === 'all';
    }
    if (tabGroup === 'outbox') {
      return false;
    }
    return true;
  });

  if (filteredTabs.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1 bg-slate-100/50 p-1 rounded-xl">
      {filteredTabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => setStatusTab(tab.id)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all border-none cursor-pointer ${statusTab === tab.id
            ? 'bg-white text-slate-800 shadow-xs border border-slate-200/50'
            : 'bg-transparent text-slate-500 hover:text-slate-700'
            }`}
        >
          <span>{tab.label}</span>
          <span className={`text-[8px] font-extrabold px-1 rounded-sm ${statusTab === tab.id
            ? `${tab.color} text-white`
            : 'bg-slate-200/80 text-slate-600'
            }`}>
            {tab.count}
          </span>
        </button>
      ))}
    </div>
  );
}
