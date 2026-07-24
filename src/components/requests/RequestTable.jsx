import React, { useState, useEffect, useRef } from 'react';
import { Inbox, ChevronRight, X, Check, Sparkles, Plus, CheckCircle2, Clock, Archive, Search, Trash2, Send } from 'lucide-react';
import RequestDetailDrawer from './RequestDetailDrawer';

const formatRequestDate = (dateStr) => {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}.${month}.${year} ${hours}:${minutes}`;
  } catch (e) {
    return dateStr;
  }
};

export default function RequestTable({
  filteredRequests = [],
  projects = [],
  people = [],
  searchQuery,
  setSearchQuery,
  statusTab,
  setStatusTab,
  typeFilter,
  setTypeFilter,
  counts = {},
  onDeclineRequest,
  onAcceptRequest,
  onOpenConversion,
  onRestoreRequest,
  priorityColors = {},
  getPriorityLabel,
  activeRole,
  tabGroup,
  setTabGroup,
  onMarkResponded,
  onArchiveRequest,
  projectFilter,
  setProjectFilter,
  onDeleteRequest,
  onRestoreFromTrash,
  onDeletePermanently,
  onEmptyTrash,
  currentUser,
  onAddComment,
  onForwardToPM,
  selectedId: selectedIdProp,
  setSelectedId: setSelectedIdProp
}) {
  const [localSelectedId, setLocalSelectedId] = useState(null);
  
  const selectedId = selectedIdProp !== undefined ? selectedIdProp : localSelectedId;
  const setSelectedId = setSelectedIdProp !== undefined ? setSelectedIdProp : setLocalSelectedId;

  const [mobileView, setMobileView] = useState('list');
  const [isSearchOpen, setIsSearchOpen] = useState(!!searchQuery);
  const [newCommentText, setNewCommentText] = useState('');
  const [replyFile, setReplyFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if ((newCommentText.trim() || replyFile) && onAddComment) {
      onAddComment(selectedId, newCommentText.trim(), replyFile);
      setNewCommentText('');
      setReplyFile(null);
    }
  };

  useEffect(() => {
    if (filteredRequests.length > 0) {
      const exists = filteredRequests.some(r => r.id === selectedId);
      if (!exists) {
        setSelectedId(filteredRequests[0].id);
      }
    } else {
      setMobileView('list');
    }
  }, [filteredRequests, selectedId, setSelectedId]);

  const activeRequest = filteredRequests.find(r => r.id === selectedId);

  return (
    <div className="premium-card flex flex-col h-full overflow-hidden">
      
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-4 pb-3 border-b border-slate-100">

        <div className="flex bg-slate-100/50 p-1 rounded-xl w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={() => {
              setTabGroup('inbox');
            }}
            className={`px-4 py-1.5 text-[10px] font-bold transition-all rounded-lg border-none cursor-pointer ${tabGroup === 'inbox'
              ? 'bg-white text-brand-teal shadow-xs'
              : 'bg-transparent text-slate-500 hover:text-slate-700'
              }`}
          >
            Gelen Kutusu
          </button>
          <button
            type="button"
            onClick={() => {
              setTabGroup('outbox');
              setStatusTab('all');
            }}
            className={`px-4 py-1.5 text-[10px] font-bold transition-all rounded-lg border-none cursor-pointer ${tabGroup === 'outbox'
              ? 'bg-white text-brand-teal shadow-xs'
              : 'bg-transparent text-slate-500 hover:text-slate-700'
              }`}
          >
            Gönderilenler
          </button>
          <button
            type="button"
            onClick={() => {
              setTabGroup('archive');
              setStatusTab('all');
            }}
            className={`px-4 py-1.5 text-[10px] font-bold transition-all rounded-lg border-none cursor-pointer ${tabGroup === 'archive'
              ? 'bg-white text-brand-teal shadow-xs'
              : 'bg-transparent text-slate-500 hover:text-slate-700'
              }`}
          >
            Arşiv
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto xl:justify-end">
          
          {(() => {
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
          })()}

          <div className="relative shrink-0 w-full sm:w-44">
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="w-full pl-3 pr-8 py-1.5 bg-slate-50 border border-slate-200 text-xs rounded-lg outline-none focus:bg-white focus:border-brand-cyan transition-all text-slate-700 font-medium cursor-pointer appearance-none"
            >
              <option value="all">Tüm Projeler</option>
              {projects.map((proj) => (
                <option key={proj.id} value={proj.id}>
                  {proj.name}
                </option>
              ))}
            </select>
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </span>
          </div>

          {isSearchOpen ? (
            <div className="flex items-center gap-1.5 animate-fade-in shrink-0">
              <div className="relative w-full sm:w-48">
                <input
                  type="text"
                  placeholder="Talep ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-7 pr-7 py-1.5 bg-slate-50 border border-slate-200 text-xs rounded-lg outline-none focus:bg-white focus:border-brand-cyan transition-all text-slate-700 font-medium"
                  autoFocus
                />
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <Search size={12} />
                </span>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs bg-transparent border-none cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsSearchOpen(false);
                  setSearchQuery('');
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all cursor-pointer border-none bg-transparent flex items-center justify-center shrink-0"
                title="Aramayı Kapat"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="p-1.5 text-slate-500 hover:text-brand-teal hover:bg-slate-100 rounded-lg transition-all cursor-pointer border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0"
              title="Talep Ara"
            >
              <Search size={14} />
            </button>
          )}

          {activeRole !== 'Guest' && (
            <button
              type="button"
              onClick={() => {
                if (tabGroup === 'trash') {
                  setTabGroup('inbox');
                } else {
                  setTabGroup('trash');
                  setStatusTab('all');
                }
              }}
              className={`p-1.5 rounded-lg transition-all cursor-pointer border flex items-center justify-center shrink-0 ${tabGroup === 'trash'
                ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100 animate-pulse'
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-slate-100'
                }`}
              title="Çöp Kutusu"
            >
              <Trash2 size={14} />
            </button>
          )}
          
          {(tabGroup === 'trash' && filteredRequests.length > 0 && onEmptyTrash) && (
            <button
              type="button"
              onClick={onEmptyTrash}
              className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 font-bold text-[10px] px-3 py-1.5 rounded-xl transition-all active:scale-[0.98] cursor-pointer shrink-0"
              title="Tüm Çöpü Temizle"
            >
              <Trash2 size={12} />
              <span>Çöpü Boşalt</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 flex-1 min-h-0 overflow-hidden border-t border-slate-100 pt-4">

        <div className={`md:col-span-5 flex-col gap-2 overflow-y-auto pr-1 text-left ${mobileView === 'list' ? 'flex' : 'hidden md:flex'}`}>
          {filteredRequests.length === 0 ? (
            <div className="text-center py-12 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 flex flex-col items-center justify-center gap-3">
              <Inbox size={28} className="text-slate-300" />
              <div className="flex flex-col gap-1">
                <p className="text-[11px] font-bold text-slate-500">Değerlendirilecek talep bulunmuyor</p>
                <p className="text-[9px] text-slate-400">Bu görünüm için eşleşen veri yok veya temiz bir kutunuz var!</p>
              </div>
            </div>
          ) : (
            filteredRequests.map((req) => {
              const reqType = req.type || (req.requester === 'usr-5' ? 'public' : 'internal');
              const project = projects.find(p => p.id === req.projectId);
              const isSelected = req.id === selectedId;
              const priorityColorPill = req.priority === 'HIGH' ? 'bg-rose-500' : req.priority === 'MEDIUM' ? 'bg-amber-500' : 'bg-slate-500';
              const creator = people.find(p => p.id === req.createdBy);
              const senderName = creator ? creator.name : (req.requesterName || 'Gizli Müşteri');

              return (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(req.id);
                    setMobileView('detail');
                    if (req.unread && onMarkRead) {
                      onMarkRead(req.id);
                    }
                  }}
                  className={`p-3 rounded-xl border transition-all text-left flex flex-col gap-1.5 cursor-pointer w-full focus:outline-none ${isSelected
                    ? 'border-sky-500 bg-sky-500/20 shadow-xs'
                    : req.unread
                      ? 'border-slate-700 bg-slate-800/80 hover:bg-slate-800'
                      : 'border-white/10 dark:border-slate-700/60 bg-white dark:bg-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-700/60'
                    } ${req.unread ? 'border-l-4 border-l-sky-500 pl-2' : ''}`}
                >
                  
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-wider truncate">
                      {project ? project.name : 'Genel'}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {req.unread && <span className="w-1.5 h-1.5 rounded-full bg-sky-500" title="Okunmadı" />}
                      <span className="text-[8px] text-slate-400 font-semibold">
                        {formatRequestDate(req.date)}
                      </span>
                    </div>
                  </div>

                  <h4 className={`text-xs leading-tight truncate w-full ${req.unread ? 'font-black text-slate-900 dark:text-white' : 'font-bold text-slate-800 dark:text-slate-200'}`}>
                    {req.title}
                  </h4>

                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate w-full leading-relaxed">
                    {req.description || 'Açıklama belirtilmemiş.'}
                  </p>

                  <div className="flex items-center justify-between w-full mt-0.5">
                    <span className="text-[9px] font-extrabold text-slate-700 truncate max-w-[120px]">
                      {senderName}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className={`w-1.5 h-1.5 rounded-full ${priorityColorPill}`} />
                      <span className={`text-[8px] font-extrabold px-1.5 py-0.5 border rounded uppercase ${req.status === 'pending' ? 'bg-amber-50 border-amber-200 text-amber-600' :
                        (req.status === 'approved' || req.status === 'accepted') ? 'bg-blue-50 border-blue-200 text-blue-600' :
                          req.status === 'converted' ? 'bg-emerald-50 border-emerald-200 text-emerald-600' :
                            'bg-slate-100 border-slate-200 text-slate-500'
                        }`}>
                        {req.status === 'pending' ? 'Bekleyen' :
                          (req.status === 'approved' || req.status === 'accepted') ? 'Onaylandı' :
                            req.status === 'converted' ? 'Dönüştü' : 'Reddedildi'}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <RequestDetailDrawer
          activeRequest={activeRequest}
          mobileView={mobileView}
          setMobileView={setMobileView}
          projects={projects}
          people={people}
          currentUser={currentUser}
          activeRole={activeRole}
          tabGroup={tabGroup}
          priorityColors={priorityColors}
          getPriorityLabel={getPriorityLabel}
          formatRequestDate={formatRequestDate}
          replyFile={replyFile}
          setReplyFile={setReplyFile}
          fileInputRef={fileInputRef}
          newCommentText={newCommentText}
          setNewCommentText={setNewCommentText}
          handleCommentSubmit={handleCommentSubmit}
          onDeleteRequest={onDeleteRequest}
          onRestoreFromTrash={onRestoreFromTrash}
          onDeletePermanently={onDeletePermanently}
          onArchiveRequest={onArchiveRequest}
          onDeclineRequest={onDeclineRequest}
          onAcceptRequest={onAcceptRequest}
          onOpenConversion={onOpenConversion}
          onMarkResponded={onMarkResponded}
          onRestoreRequest={onRestoreRequest}
          onForwardToPM={onForwardToPM}
        />
      </div>
    </div>
  );
}