import React, { useState } from 'react';
import { X, Calendar, User, Tag, Clock, Send, MessageSquare, Shield, Folder } from 'lucide-react';
import { useSelector } from 'react-redux';
import { priorityColors } from '../../utils/workItemUtils';

export default function WorkItemDetailModal({
  isOpen,
  onClose,
  item,
  onAddComment,
  statuses = []
}) {
  const projects = useSelector((state) => state.projects.list);
  const people = useSelector((state) => state.people.list);
  const cycles = useSelector((state) => state.cycles.list);
  const modules = useSelector((state) => state.modules.list);
  const currentUser = useSelector((state) => state.auth.currentUser);

  const [commentText, setCommentText] = useState('');

  if (!isOpen || !item) return null;

  const project = projects.find((p) => p.id === item.projectId);
  const assignee = people.find((p) => p.id === item.assigneeId);
  const cycle = cycles.find((c) => c.id === item.cycleId);
  const mMod = modules.find((m) => m.id === item.moduleId);
  const statusObj = statuses.find((s) => s.id === item.status);

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(item.id, commentText.trim());
    setCommentText('');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="glass-panel w-full max-w-2xl rounded-2xl p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 bg-white text-left border border-slate-100 flex flex-col max-h-[85vh] overflow-hidden">
        
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer border-none bg-transparent">
          
          <X size={18} />
        </button>

        <div className="flex items-start gap-3.5 mb-5 border-b border-slate-100 pb-4 pr-6">
          <div
            className="w-10 h-10 rounded-xl text-white flex items-center justify-center font-bold text-lg shadow-inner shrink-0"
            style={{ backgroundColor: project?.color || '#7c3aed' }}>
            
            {item.key ? item.key.split('-')[0] : 'TASK'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.key || 'GÖREV'}</span>
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${priorityColors[item.priority] || priorityColors.MEDIUM}`}>
                {item.priority === 'HIGH' ? 'Yüksek Öncelik' : item.priority === 'MEDIUM' ? 'Orta Öncelik' : 'Düşük Öncelik'}
              </span>
            </div>
            <h3 className="text-sm font-bold text-brand-blue mt-1 leading-snug">{item.title}</h3>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-1 flex flex-col md:flex-row gap-6">
          
          <div className="flex-1 flex flex-col gap-6">
            
            <div>
              <h4 className="text-[10px] font-bold text-brand-teal uppercase tracking-wider mb-2">AÇIKLAMA</h4>
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 text-xs text-slate-600 font-light leading-relaxed min-h-[100px] whitespace-pre-wrap">
                {item.desc || 'Açıklama girilmemiş.'}
              </div>
            </div>

            <div className="flex-1 flex flex-col">
              <h4 className="text-[10px] font-bold text-brand-teal uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <MessageSquare size={12} /> YORUMLAR ({item.comments?.length || 0})
              </h4>
              
              <form onSubmit={handleCommentSubmit} className="flex gap-2 mb-4">
                <input
                  type="text"
                  placeholder="Yorum yazın..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-brand-teal text-slate-600" />
                
                <button
                  type="submit"
                  className="px-3 bg-brand-teal hover:bg-brand-teal/90 text-white rounded-xl border-none cursor-pointer flex items-center justify-center transition-colors animate-duration-150">
                  
                  <Send size={12} />
                </button>
              </form>

              <div className="flex flex-col gap-3 overflow-y-auto max-h-[200px] pb-4">
                {!item.comments || item.comments.length === 0 ?
                <div className="text-center py-6 text-[11px] text-slate-400 font-light">
                    Henüz yorum yapılmamış. İlk yorumu siz yazın!
                  </div> :

                [...item.comments].reverse().map((comment) =>
                <div key={comment.id} className="bg-slate-50/50 border border-slate-100 rounded-xl p-3 flex gap-2.5">
                      {comment.avatar ?
                  <img
                    src={comment.avatar}
                    alt={comment.userName}
                    className="w-6 h-6 rounded-full object-cover shrink-0" /> :

                  <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-500 shrink-0 uppercase">
                          {comment.userName.charAt(0)}
                        </div>
                  }
                      <div className="flex-1">
                        <div className="flex justify-between items-baseline mb-1">
                          <span className="text-[10px] font-bold text-brand-blue">{comment.userName}</span>
                          <span className="text-[8px] text-slate-400">{new Date(comment.timestamp).toLocaleDateString('tr-TR')} {new Date(comment.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 font-light leading-normal">{comment.text}</p>
                      </div>
                    </div>
                )
                }
              </div>
            </div>
          </div>

          <div className="w-full md:w-56 bg-slate-50/70 border border-slate-100 rounded-2xl p-4 flex flex-col gap-4.5 h-fit shrink-0">
            
            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1"><Folder size={9} /> Proje</span>
              <span className="text-xs font-semibold text-brand-blue leading-normal">{project?.name || '-'}</span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Durum</span>
              <div className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${statusObj?.id === 'done' ? 'bg-emerald-500' : statusObj?.id === 'in_progress' ? 'bg-blue-500' : 'bg-gray-400'}`} />
                <span className="text-xs font-bold text-slate-600">{statusObj?.name || '-'}</span>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1"><User size={9} /> Atanan Kişi</span>
              {assignee ?
              <div className="flex items-center gap-2">
                  {assignee.avatar ?
                <img src={assignee.avatar} alt={assignee.name} className="w-5 h-5 rounded-full object-cover border border-white" /> :

                <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-500 uppercase">{assignee.name.charAt(0)}</div>
                }
                  <span className="text-xs font-medium text-slate-700">{assignee.name}</span>
                </div> :

              <span className="text-xs text-slate-400 font-light">Atanmamış</span>
              }
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1"><Clock size={9} /> Döngü / Sprint</span>
              <span className="text-xs font-medium text-slate-700">{cycle?.name || 'Seçilmedi'}</span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1"><Shield size={9} /> Modül</span>
              <span className="text-xs font-medium text-slate-700">{mMod?.name || 'Seçilmedi'}</span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1"><Calendar size={9} /> Bitiş Tarihi</span>
              <span className="text-xs font-semibold text-brand-blue">{item.dueDate ? new Date(item.dueDate).toLocaleDateString('tr-TR') : 'Girilmedi'}</span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1"><Tag size={9} /> Etiketler</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {!item.tags || item.tags.length === 0 ?
                <span className="text-[11px] text-slate-400 font-light">Etiket yok</span> :

                item.tags.map((t, idx) =>
                <span key={idx} className="text-[9px] font-semibold bg-white border border-slate-200/60 px-2 py-0.5 rounded text-slate-500 shadow-2xs">
                      {t}
                    </span>
                )
                }
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>);

}