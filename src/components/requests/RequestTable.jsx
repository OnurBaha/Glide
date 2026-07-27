import React, { useState, useEffect, useRef } from 'react';
import { Inbox, ChevronRight, X, Check, Sparkles, Plus, CheckCircle2, Clock, Archive, Search, Trash2, Send } from 'lucide-react';
import RequestDetailDrawer from './RequestDetailDrawer';
import RequestFilters from './RequestFilters';
import RequestStatsRow from './RequestStatsRow';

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

        <RequestFilters
          tabGroup={tabGroup}
          setTabGroup={setTabGroup}
          setStatusTab={setStatusTab}
          projectFilter={projectFilter}
          setProjectFilter={setProjectFilter}
          projects={projects}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          isSearchOpen={isSearchOpen}
          setIsSearchOpen={setIsSearchOpen}
          activeRole={activeRole}
        />

        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto xl:justify-end">
          <RequestStatsRow
            counts={counts}
            tabGroup={tabGroup}
            statusTab={statusTab}
            setStatusTab={setStatusTab}
          />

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