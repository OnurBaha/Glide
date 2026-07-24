import React, { useState } from 'react';
import { MessageCircle, Send, Pencil, Trash2, X, Check } from 'lucide-react';

export default function DocComments({
  activeDoc,
  commentText,
  setCommentText,
  onSubmitComment,
  currentUser,
  activeRole,
  onEditComment,
  onDeleteComment
}) {
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingText, setEditingText] = useState('');

  if (!activeDoc) return (
    <div className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-md rounded-3xl p-6 text-center text-slate-400 h-full min-h-[340px] flex items-center justify-center">
      <p className="text-xs font-semibold italic">Yorumları görmek için bir belge seçin.</p>
    </div>
  );

  const handleStartEdit = (comment) => {
    setEditingCommentId(comment.id);
    setEditingText(comment.text);
  };

  const handleSaveEdit = (commentId) => {
    if (!editingText.trim()) return;
    onEditComment(commentId, editingText.trim());
    setEditingCommentId(null);
    setEditingText('');
  };

  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditingText('');
  };

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-md rounded-3xl p-6 text-left flex flex-col justify-between h-full min-h-[340px]">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <MessageCircle size={16} className="text-indigo-600 dark:text-indigo-400" />
        <h3 className="text-xs font-black text-slate-900 dark:text-white tracking-wider uppercase">
          Sayfa Yorumları {activeDoc.comments && `(${activeDoc.comments.length})`}
        </h3>
      </div>

      <div className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1">
        {activeDoc.comments && activeDoc.comments.length > 0 ? (
          activeDoc.comments.map((comment) => {
            const isMyComment = (currentUser && currentUser.id === comment.userId) || (!currentUser && comment.userId === 'guest');
            const canEdit = isMyComment;
            const canDelete = isMyComment || activeRole === 'Admin';
            const isEditing = editingCommentId === comment.id;

            return (
              <div key={comment.id} className="flex gap-3 items-start text-left bg-slate-50/80 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
                <img
                  src={comment.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb'}
                  alt={comment.userName}
                  className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5 ring-1 ring-slate-200 dark:ring-slate-700"
                />
                {isEditing ? (
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                        {comment.userName}
                      </span>
                    </div>
                    <div className="flex gap-2 items-center">
                      <textarea
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="flex-1 px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-indigo-500 resize-none min-h-[44px] text-slate-800 dark:text-slate-100 font-medium"
                      />
                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(comment.id)}
                          disabled={!editingText.trim()}
                          className="text-emerald-600 hover:text-emerald-500 transition-colors p-1.5 bg-transparent border-none cursor-pointer disabled:opacity-50"
                          title="Kaydet"
                        >
                          <Check size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          className="text-slate-400 hover:text-rose-500 transition-colors p-1.5 bg-transparent border-none cursor-pointer"
                          title="İptal"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                        {comment.userName}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] text-slate-400 font-bold">
                          {comment.timestamp ? new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                        <div className="flex gap-1">
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => handleStartEdit(comment)}
                              className="text-slate-400 hover:text-indigo-600 transition-colors p-1 bg-transparent border-none cursor-pointer"
                              title="Düzenle"
                            >
                              <Pencil size={12} />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => onDeleteComment(comment.id)}
                              className="text-slate-400 hover:text-rose-500 transition-colors p-1 bg-transparent border-none cursor-pointer"
                              title="Sil"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-medium break-words">
                      {comment.text}
                    </p>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <p className="text-xs text-slate-400 font-medium italic text-center py-6">
            Henüz yorum yazılmamış. İlk yorumu siz yazın!
          </p>
        )}
      </div>

      <form onSubmit={onSubmitComment} className="flex gap-2 items-center pt-2 border-t border-slate-100 dark:border-slate-800">
        <input
          type="text"
          placeholder="Yorum yazın..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          className="flex-1 px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:border-indigo-500 transition-all placeholder-slate-400 text-slate-800 dark:text-slate-100 font-medium"
        />
        <button
          type="submit"
          disabled={!commentText.trim()}
          className="px-3.5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-2xl shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed border-none transition-all active:scale-95 shadow-md flex items-center justify-center"
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
}