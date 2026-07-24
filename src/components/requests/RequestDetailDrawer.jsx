import React from 'react';
import { Paperclip, Send, Trash2, Clock, Archive, X, Check, Sparkles, Plus, CheckCircle2 } from 'lucide-react';

export default function RequestDetailDrawer({
  activeRequest,
  mobileView,
  setMobileView,
  projects = [],
  people = [],
  currentUser,
  activeRole,
  tabGroup,
  priorityColors = {},
  getPriorityLabel,
  formatRequestDate,
  replyFile,
  setReplyFile,
  fileInputRef,
  newCommentText,
  setNewCommentText,
  handleCommentSubmit,
  onDeleteRequest,
  onRestoreFromTrash,
  onDeletePermanently,
  onArchiveRequest,
  onDeclineRequest,
  onAcceptRequest,
  onOpenConversion,
  onMarkResponded,
  onRestoreRequest,
  onForwardToPM
}) {
  if (!activeRequest) {
    return (
      <div className={`md:col-span-7 flex-col h-full bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 p-5 text-left relative overflow-y-auto ${mobileView === 'detail' ? 'flex' : 'hidden md:flex'}`}>
        <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2 my-auto">
          <p className="text-xs font-semibold">Detaylarını görmek istediğiniz talebi seçin.</p>
        </div>
      </div>
    );
  }

  const project = projects.find(p => p.id === activeRequest.projectId);
  const requesterUser = people.find(p => p.id === activeRequest.requester);
  const creator = people.find(p => p.id === activeRequest.createdBy);
  const senderName = creator ? creator.name : (activeRequest.requesterName || 'Gizli Talep Eden');
  const senderEmail = creator ? creator.email : (activeRequest.email || 'e-posta belirtilmemiş');
  const avatarUrl = creator?.avatar || requesterUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=60';

  return (
    <div className={`md:col-span-7 flex-col h-full bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 p-5 text-left relative overflow-y-auto ${mobileView === 'detail' ? 'flex' : 'hidden md:flex'}`}>
      <div className="flex flex-col gap-4 text-left">
        <button
          type="button"
          onClick={() => setMobileView('list')}
          className="md:hidden flex items-center gap-1.5 text-slate-500 hover:text-slate-700 font-extrabold text-xs bg-transparent border-none cursor-pointer mb-2 p-0 text-left"
        >
          ← Taleplere Geri Dön
        </button>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/50 dark:border-slate-700/50 pb-3">
          <div className="flex items-center gap-2">
            {project && (
              <span
                className="text-[9px] font-extrabold px-2 py-0.5 rounded-sm text-white shadow-2xs"
                style={{ backgroundColor: project.color }}
              >
                {project.name}
              </span>
            )}
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-sm border ${priorityColors[activeRequest.priority || 'MEDIUM']}`}>
              Öncelik: {getPriorityLabel ? getPriorityLabel(activeRequest.priority || 'MEDIUM') : activeRequest.priority}
            </span>
          </div>

          <span className="text-[9px] text-slate-400 font-semibold">
            Gönderim Tarihi: {formatRequestDate(activeRequest.date)}
          </span>
        </div>

        <h3 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
          {activeRequest.title}
        </h3>

        <div className="flex items-center gap-3 p-3 bg-white dark:bg-slate-800/60 rounded-xl border border-slate-200/50 dark:border-slate-700/50 shadow-3xs">
          <img
            src={avatarUrl}
            alt={senderName}
            className="w-8 h-8 rounded-full border border-slate-100 dark:border-slate-700 object-cover shadow-2xs"
          />
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {senderName}
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium leading-none mt-0.5">
              {senderEmail}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 mt-2">
          <label className="text-[10px] font-bold text-sky-400 uppercase tracking-wider">Açıklama / Detaylar</label>
          <div className="p-4 rounded-xl border border-slate-200/60 dark:border-slate-700/60 bg-white dark:bg-slate-800/60 text-xs text-slate-700 dark:text-slate-200 font-medium leading-relaxed whitespace-pre-line">
            {activeRequest.desc || 'Talep detay açıklaması belirtilmemiştir.'}
          </div>
        </div>

        {activeRequest.attachments && activeRequest.attachments.length > 0 && (
          <div className="flex flex-col gap-1.5 mt-3">
            <label className="text-[10px] font-bold text-brand-teal uppercase tracking-wider">Ekteki Belgeler ({activeRequest.attachments.length})</label>
            <div className="flex flex-wrap gap-2">
              {activeRequest.attachments.map(file => (
                <a
                  key={file.id}
                  href={file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/60 px-3 py-2 rounded-xl text-[10px] font-bold text-slate-600 transition-colors shadow-2xs hover:shadow-xs decoration-none"
                >
                  <Paperclip size={12} className="text-slate-400" />
                  <span>{file.name}</span>
                  <span className="text-[8px] text-slate-400 font-normal">({file.size})</span>
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3 mt-4 border-t border-slate-100 pt-4 text-left">
          <label className="text-[10px] font-bold text-brand-teal uppercase tracking-wider">Cevaplar & Yazışmalar</label>

          <div className="flex flex-col gap-3 max-h-60 overflow-y-auto pr-1">
            {(!activeRequest.comments || activeRequest.comments.length === 0) ? (
              <p className="text-[10px] text-slate-400 italic">Henüz bir yanıt verilmemiş.</p>
            ) : (
              activeRequest.comments.map((comment) => {
                const isMe = comment.userId === currentUser?.id;
                return (
                  <div key={comment.id} className={`flex items-start gap-2.5 max-w-[85%] ${isMe ? 'self-end flex-row-reverse text-right' : 'self-start'}`}>
                    <img
                      src={comment.userAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=60'}
                      alt={comment.userName}
                      className="w-6 h-6 rounded-full object-cover shrink-0"
                    />
                    <div className="flex flex-col gap-0.5">
                      <div className={`flex items-center gap-1.5 ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <span className="text-[9px] font-bold text-slate-700">{comment.userName}</span>
                        <span className="text-[8px] text-slate-400 font-semibold">{formatRequestDate(comment.date)}</span>
                      </div>
                      <div className={`p-2.5 rounded-2xl text-[11px] leading-relaxed whitespace-pre-line text-left ${isMe ? 'bg-brand-teal text-white rounded-tr-none' : 'bg-slate-100 text-slate-700 rounded-tl-none'}`}>
                        {comment.text}
                        {comment.attachment && (
                          <a
                            href={comment.attachment.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex items-center gap-2 mt-2 p-2 rounded-xl border text-[10px] font-bold decoration-none transition-colors ${isMe
                                ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600'
                              }`}
                          >
                            <Paperclip size={10} className={isMe ? 'text-white' : 'text-slate-400'} />
                            <span className="truncate max-w-[120px]">{comment.attachment.name}</span>
                            <span className={`text-[8px] font-normal ${isMe ? 'text-white/70' : 'text-slate-400'}`}>({comment.attachment.size})</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {replyFile && (
            <div className="flex items-center justify-between gap-1.5 bg-slate-50 border border-slate-100 text-[10px] text-slate-600 px-3 py-1.5 rounded-lg font-medium self-start mb-2">
              <div className="flex items-center gap-1.5">
                <Paperclip size={10} className="text-slate-400" />
                <span className="truncate max-w-[180px]">{replyFile.name}</span>
                <span className="text-[8px] text-slate-400">({replyFile.size})</span>
              </div>
              <button
                type="button"
                onClick={() => setReplyFile(null)}
                className="text-slate-400 hover:text-rose-500 transition-colors border-none bg-transparent cursor-pointer font-bold ml-1 text-xs"
              >
                ✕
              </button>
            </div>
          )}

          <form onSubmit={handleCommentSubmit} className="flex gap-2 mt-1 items-center w-full">
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  const file = e.target.files[0];
                  setReplyFile({
                    name: file.name,
                    size: (file.size / 1024).toFixed(1) + ' KB',
                    url: URL.createObjectURL(file)
                  });
                }
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-700 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0"
            >
              <Paperclip size={14} />
            </button>
            <textarea
              rows={1}
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              placeholder="Cevabınızı buraya yazın..."
              className="flex-1 px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none resize-none focus:border-brand-cyan transition-all text-slate-700"
            />
            <button
              type="submit"
              disabled={!newCommentText.trim() && !replyFile}
              className="p-2 bg-brand-teal hover:bg-brand-teal-hover text-white rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center shrink-0 border-none"
            >
              <Send size={14} />
            </button>
          </form>
        </div>

        {activeRequest.status === 'declined' && activeRequest.declineReason && (
          <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-700 font-medium text-left mt-2 flex flex-col gap-1">
            <span className="font-extrabold uppercase text-[9px] tracking-wider text-rose-800">❌ Talebin Reddedilme Gerekçesi</span>
            <p className="font-light leading-relaxed whitespace-pre-line">{activeRequest.declineReason}</p>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 mt-4">
          {(activeRole === 'Admin' || activeRole === 'Project Manager') ? (
            <>
              {tabGroup !== 'trash' && onDeleteRequest && (
                <button
                  type="button"
                  onClick={() => onDeleteRequest(activeRequest.id)}
                  className="flex items-center gap-1 bg-white border border-rose-200 text-rose-500 hover:bg-rose-50 font-bold text-[10px] px-3.5 py-1.5 rounded-xl transition-all active:scale-[0.98] cursor-pointer mr-auto"
                >
                  <Trash2 size={12} className="text-rose-500" />
                  <span>Talebi Sil</span>
                </button>
              )}

              {tabGroup === 'trash' ? (
                <>
                  {onRestoreFromTrash && (
                    <button
                      type="button"
                      onClick={() => onRestoreFromTrash(activeRequest.id)}
                      className="flex items-center gap-1 bg-brand-teal text-white hover:bg-brand-teal/90 font-bold text-[10px] px-3.5 py-1.5 rounded-xl transition-all active:scale-[0.98] cursor-pointer border-none shadow-3xs mr-auto"
                    >
                      <Clock size={12} />
                      <span>Geri Yükle</span>
                    </button>
                  )}
                  {onDeletePermanently && (
                    <button
                      type="button"
                      onClick={() => onDeletePermanently(activeRequest.id)}
                      className="flex items-center gap-1 bg-rose-600 text-white hover:bg-rose-700 font-bold text-[10px] px-3.5 py-1.5 rounded-xl transition-all active:scale-[0.98] cursor-pointer border-none shadow-3xs"
                    >
                      <Trash2 size={12} />
                      <span>Kalıcı Olarak Sil</span>
                    </button>
                  )}
                </>
              ) : tabGroup === 'archive' ? (
                <>
                  <span className={`text-[9px] font-extrabold px-2 py-1 border rounded uppercase mr-auto ${activeRequest.status === 'pending' ? 'bg-amber-50 border-amber-200 text-amber-600' :
                    (activeRequest.status === 'approved' || activeRequest.status === 'accepted') ? 'bg-blue-50 border-blue-200 text-blue-600' :
                      activeRequest.status === 'converted' ? 'bg-emerald-50 border-emerald-200 text-emerald-600' :
                        'bg-slate-100 border-slate-200 text-slate-500'
                    }`}>
                    {activeRequest.status === 'pending' ? 'Bekleyen' :
                      (activeRequest.status === 'approved' || activeRequest.status === 'accepted') ? 'Onaylandı' :
                        activeRequest.status === 'converted' ? 'Dönüştü' : 'Reddedildi'}
                  </span>
                  {onArchiveRequest && (
                    <button
                      type="button"
                      onClick={() => onArchiveRequest(activeRequest.id, false)}
                      className="flex items-center gap-1 bg-brand-teal text-white hover:bg-brand-teal/90 font-bold text-[10px] px-3.5 py-1.5 rounded-xl transition-all active:scale-[0.98] cursor-pointer border-none shadow-3xs"
                    >
                      <Archive size={12} />
                      <span>Arşivden Çıkar</span>
                    </button>
                  )}
                </>
              ) : (
                <>
                  {(tabGroup === 'inbox' && (activeRequest.status === 'converted' || activeRequest.status === 'declined')) && onArchiveRequest && (
                    <button
                      type="button"
                      onClick={() => onArchiveRequest(activeRequest.id, true)}
                      className="flex items-center gap-1 bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 font-bold text-[10px] px-3 py-1.5 rounded-xl transition-all active:scale-[0.98] cursor-pointer"
                    >
                      <Archive size={12} />
                      <span>Arşivle</span>
                    </button>
                  )}

                  {tabGroup === 'outbox' && activeRequest.status === 'pending' ? (
                    <>
                      {activeRequest.customerResponded ? (
                        <>
                          <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-1.5 rounded-lg mr-2 uppercase">
                            ✓ Müşteri Dönüş Yaptı
                          </span>
                          {onDeclineRequest && (
                            <button
                              type="button"
                              onClick={() => onDeclineRequest(activeRequest)}
                              className="flex items-center gap-1 bg-white border border-rose-200 text-rose-500 hover:bg-rose-50 font-bold text-[10px] px-3 py-1.5 rounded-xl transition-all active:scale-[0.98] cursor-pointer"
                            >
                              <X size={12} />
                              <span>Reddet</span>
                            </button>
                          )}
                          {onAcceptRequest && (
                            <button
                              type="button"
                              onClick={() => onAcceptRequest(activeRequest.id)}
                              className="flex items-center gap-1 bg-white border border-blue-200 text-blue-600 hover:bg-blue-50 font-bold text-[10px] px-3 py-1.5 rounded-xl transition-all active:scale-[0.98] cursor-pointer"
                            >
                              <Check size={12} />
                              <span>Kabul Et</span>
                            </button>
                          )}
                          {onOpenConversion && (
                            <button
                              type="button"
                              onClick={() => onOpenConversion(activeRequest)}
                              className="flex items-center gap-1 bg-brand-teal text-white hover:bg-brand-teal/90 font-bold text-[10px] px-3.5 py-1.5 rounded-xl transition-all active:scale-[0.98] shadow-3xs cursor-pointer border-none"
                            >
                              <Sparkles size={11} />
                              <span>Kabul Et & Dönüştür</span>
                            </button>
                          )}
                        </>
                      ) : (
                        <>
                          <span className="text-[9px] font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-lg uppercase mr-2">
                            ⏳ Yanıt Bekleniyor
                          </span>
                          {onMarkResponded && (
                            <button
                              type="button"
                              onClick={() => onMarkResponded(activeRequest.id)}
                              className="flex items-center gap-1 bg-brand-teal hover:bg-brand-teal/90 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-xl transition-all active:scale-[0.98] cursor-pointer border-none shadow-3xs"
                            >
                              <Check size={12} />
                              <span>Müşteri Dönüşü Alındı</span>
                            </button>
                          )}
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      {activeRequest.status === 'pending' && (
                        <>
                          {onDeclineRequest && (
                            <button
                              type="button"
                              onClick={() => onDeclineRequest(activeRequest)}
                              className="flex items-center gap-1 bg-white border border-rose-200 text-rose-500 hover:bg-rose-50 font-bold text-[10px] px-3 py-1.5 rounded-xl transition-all active:scale-[0.98] cursor-pointer"
                            >
                              <X size={12} />
                              <span>Reddet</span>
                            </button>
                          )}
                          {onAcceptRequest && (
                            <button
                              type="button"
                              onClick={() => onAcceptRequest(activeRequest.id)}
                              className="flex items-center gap-1 bg-white border border-blue-200 text-blue-600 hover:bg-blue-50 font-bold text-[10px] px-3 py-1.5 rounded-xl transition-all active:scale-[0.98] cursor-pointer"
                            >
                              <Check size={12} />
                              <span>Kabul Et</span>
                            </button>
                          )}
                          {onOpenConversion && (
                            <button
                              type="button"
                              onClick={() => onOpenConversion(activeRequest)}
                              className="flex items-center gap-1 bg-brand-teal text-white hover:bg-brand-teal/90 font-bold text-[10px] px-3.5 py-1.5 rounded-xl transition-all active:scale-[0.98] shadow-3xs cursor-pointer border-none"
                            >
                              <Sparkles size={11} />
                              <span>Kabul Et & Dönüştür</span>
                            </button>
                          )}
                        </>
                      )}

                      {(activeRequest.status === 'approved' || activeRequest.status === 'accepted') && (
                        <>
                          {onDeclineRequest && (
                            <button
                              type="button"
                              onClick={() => onDeclineRequest(activeRequest)}
                              className="flex items-center gap-1 bg-white border border-rose-200 text-rose-500 hover:bg-rose-50 font-bold text-[10px] px-3 py-1.5 rounded-xl transition-all active:scale-[0.98] cursor-pointer"
                            >
                              <X size={12} />
                              <span>Reddet</span>
                            </button>
                          )}
                          {onOpenConversion && (
                            <button
                              type="button"
                              onClick={() => onOpenConversion(activeRequest)}
                              className="flex items-center gap-1 bg-brand-teal text-white hover:bg-brand-teal/90 font-bold text-[10px] px-4 py-1.5 rounded-xl transition-all active:scale-[0.98] shadow-3xs cursor-pointer border-none"
                            >
                              <Plus size={12} />
                              <span>Göreve Dönüştür</span>
                            </button>
                          )}
                        </>
                      )}
                    </>
                  )}

                  {activeRequest.status === 'converted' && (
                    <span className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-100 text-emerald-700 font-extrabold text-[10px] px-3.5 py-2 rounded-xl">
                      <CheckCircle2 size={12} className="text-emerald-500" />
                      <span>Backlog Öğesi: {activeRequest.workItemId}</span>
                    </span>
                  )}

                  {activeRequest.status === 'declined' && onRestoreRequest && (
                    <button
                      type="button"
                      onClick={() => onRestoreRequest(activeRequest.id)}
                      className="flex items-center gap-1 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-[10px] px-3 py-1.5 rounded-xl transition-all active:scale-[0.98] cursor-pointer"
                    >
                      <Clock size={12} />
                      <span>Yeniden Değerlendir</span>
                    </button>
                  )}
                </>
              )}
            </>
          ) : activeRole === 'Member' ? (
            <>
              {activeRequest.status === 'converted' && (
                <span className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-100 text-emerald-700 font-extrabold text-[10px] px-3.5 py-2 rounded-xl">
                  <CheckCircle2 size={12} className="text-emerald-500" />
                  <span>Kabul Edildi: {activeRequest.workItemId}</span>
                </span>
              )}
              {activeRequest.status === 'declined' && (
                <span className="text-[10px] font-bold text-rose-500 uppercase bg-rose-50 px-2.5 py-1 rounded-md border border-rose-100">Reddedildi</span>
              )}
              {(activeRequest.status === 'approved' || activeRequest.status === 'accepted') && (
                <span className="text-[10px] font-bold text-blue-500 uppercase bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">Karşılandı</span>
              )}
              {activeRequest.status === 'pending' && (
                <div className="flex gap-2">
                  {activeRequest.forwardedToPM ? (
                    <span className="text-[10px] font-bold text-blue-500 uppercase bg-blue-50 px-2.5 py-1.5 rounded-xl border border-blue-100 flex items-center gap-1">
                      <Check size={12} />
                      <span>Proje Yöneticisine Yönlendirildi</span>
                    </span>
                  ) : (
                    <>
                      {onForwardToPM && (
                        <button
                          type="button"
                          onClick={() => onForwardToPM(activeRequest.id)}
                          className="flex items-center gap-1 bg-white border border-rose-200 text-rose-500 hover:bg-rose-50 font-bold text-[10px] px-3 py-1.5 rounded-xl transition-all active:scale-[0.98] cursor-pointer"
                        >
                          <X size={12} />
                          <span>Proje Yöneticisine Yönlendir</span>
                        </button>
                      )}
                      {onAcceptRequest && (
                        <button
                          type="button"
                          onClick={() => onAcceptRequest(activeRequest.id)}
                          className="flex items-center gap-1 bg-brand-teal text-white hover:bg-brand-teal/90 font-bold text-[10px] px-3.5 py-1.5 rounded-xl transition-all active:scale-[0.98] cursor-pointer border-none shadow-3xs"
                        >
                          <Check size={12} />
                          <span>Talebi Karşıla</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </>
          ) : (
            <>
              {activeRequest.status === 'converted' && (
                <span className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-100 text-emerald-700 font-extrabold text-[10px] px-3.5 py-2 rounded-xl">
                  <CheckCircle2 size={12} className="text-emerald-500" />
                  <span>Kabul Edildi: {activeRequest.workItemId}</span>
                </span>
              )}
              {activeRequest.status === 'declined' && (
                <span className="text-[10px] font-bold text-rose-500 uppercase bg-rose-50 px-2.5 py-1 rounded-md border border-rose-100">Reddedildi</span>
              )}
              {(activeRequest.status === 'approved' || activeRequest.status === 'accepted') && (
                <span className="text-[10px] font-bold text-blue-500 uppercase bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">Kabul Edildi</span>
              )}
              {activeRequest.status === 'pending' && (
                <span className="text-[10px] font-bold text-amber-500 uppercase bg-amber-50 px-2.5 py-1 rounded-md border border-amber-100">
                  {activeRequest.forwardedToPM ? 'Yönetici Değerlendiriyor' : 'Değerlendiriliyor'}
                </span>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
