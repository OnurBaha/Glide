import React, { useState, useEffect, useRef } from 'react';
import { Send, History, Plus, Sparkles, User, Trash, BookmarkCheck, Check } from 'lucide-react';
import { safeParseTask, safeParseProjectPlan } from '../../utils/aiParsers';
import { renderMarkdownText } from '../../utils/markdownRenderer';
import { SUGGESTION_CHIPS } from '../../constants/aiSuggestions';
import TaskSuggestionCard from './TaskSuggestionCard';
import ProjectPlanCard from './ProjectPlanCard';
import { useAiChatUI } from '../../hooks/useAiChatUI';

export default function AiChatInterface({
  messages = [],
  onSend,
  loading,
  promptHistory = [],
  projects = [],
  selectedProjId,
  onSelectProjId,
  onClearHistory,
  onLoadHistory
}) {
  const [inputText, setInputText] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef(null);

  const { actedMessages, toast, handleApproveTask, handleApprovePlan } = useAiChatUI();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;
    onSend(inputText.trim());
    setInputText('');
  };

  const handleChipClick = (chip) => {
    if (loading) return;
    onSend(chip.prompt);
  };

  return (
    <div className="flex flex-col h-[700px] bg-white dark:bg-[#080c17] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xl overflow-hidden relative">
      
      {/* Toast Notification */}
      {toast.message && (
        <div className={`absolute top-4 right-4 z-50 px-4 py-2 rounded-xl text-xs font-semibold shadow-lg transition-all ${
          toast.type === 'error'
            ? 'bg-rose-500 text-white'
            : 'bg-emerald-600 text-white'
        }`}>
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl text-white shadow-md shadow-indigo-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Glide AI Proje Asistanı
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Gerçek zamanlı çalışma alanı analitiği ve otonom proje kurgulama
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Project Focus Filter */}
          <select
            value={selectedProjId || 'all'}
            onChange={(e) => onSelectProjId && onSelectProjId(e.target.value)}
            className="text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          >
            <option value="all">🌐 Tüm Çalışma Alanı</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>📁 {p.name}</option>
            ))}
          </select>

          <button
            onClick={() => setShowHistory(!showHistory)}
            title="Sohbet Geçmişi"
            className="p-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <History className="w-4 h-4" />
          </button>

          {onClearHistory && (
            <button
              onClick={onClearHistory}
              title="Temizle"
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
            >
              <Trash className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Chat Body & History Drawer */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto">
              <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl mb-4">
                <Sparkles className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-1">
                Size nasıl yardımcı olabilirim?
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
                Çalışma alanınızdaki görevleri analiz edebilir, sıfırdan proje mimarisi kurgulayabilir veya sprint performans raporları oluşturabilirim.
              </p>

              {/* Suggestion Chips */}
              <div className="grid grid-cols-1 gap-2 w-full">
                {SUGGESTION_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    onClick={() => handleChipClick(chip)}
                    className="p-3 text-left bg-slate-50 hover:bg-indigo-50/70 dark:bg-slate-900/60 dark:hover:bg-indigo-950/40 border border-slate-200/80 dark:border-slate-800 rounded-xl transition-all group"
                  >
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                      {chip.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isUser = msg.sender === 'user' || msg.role === 'user';
              const textContent = msg.text || msg.content || '';
              const taskSuggestion = !isUser ? safeParseTask(textContent) : null;
              const planSuggestion = !isUser ? safeParseProjectPlan(textContent) : null;
              const isActed = actedMessages[msg.id || idx];

              return (
                <div
                  key={msg.id || idx}
                  className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-white shadow-sm ${
                    isUser
                      ? 'bg-slate-700 dark:bg-slate-600'
                      : 'bg-gradient-to-br from-indigo-500 to-purple-600'
                  }`}>
                    {isUser ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                  </div>

                  <div className={`max-w-[82%] rounded-2xl p-4 text-sm shadow-sm ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'bg-slate-50 dark:bg-slate-900/80 text-slate-800 dark:text-slate-200 border border-slate-200/60 dark:border-slate-800 rounded-tl-none'
                  }`}>
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{textContent}</p>
                    ) : (
                      <>
                        {renderMarkdownText(textContent)}
                        
                        {/* Strategy Card Renderers */}
                        {taskSuggestion && (
                          <TaskSuggestionCard
                            task={taskSuggestion}
                            isActed={isActed}
                            onApprove={(t) => handleApproveTask(t, msg.id || idx, selectedProjId)}
                          />
                        )}

                        {planSuggestion && (
                          <ProjectPlanCard
                            plan={planSuggestion}
                            isActed={isActed}
                            onApprove={(p) => handleApprovePlan(p, msg.id || idx)}
                          />
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center">
                <Sparkles className="w-4 h-4 animate-spin" />
              </div>
              <div className="bg-slate-100 dark:bg-slate-900 px-4 py-2.5 rounded-2xl rounded-tl-none border border-slate-200/60 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <span>AI yanıt üretiyor...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* History Drawer */}
        {showHistory && (
          <div className="w-64 border-l border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/95 p-4 overflow-y-auto">
            <h4 className="font-bold text-xs text-slate-500 uppercase tracking-wider mb-3">
              Geçmiş Sorular
            </h4>
            {promptHistory.length === 0 ? (
              <p className="text-xs text-slate-400 italic">Geçmiş bulunmuyor.</p>
            ) : (
              <div className="space-y-2">
                {promptHistory.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => onLoadHistory && onLoadHistory(item)}
                    className="w-full text-left p-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-600 truncate transition-colors"
                  >
                    {item.prompt || item}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="p-4 bg-white dark:bg-[#080c17] border-t border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Bir soru sorun veya 'Yeni e-ticaret projesi kurgula' yazın..."
            disabled={loading}
            className="flex-1 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || loading}
            className="p-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl shadow-md transition-all active:scale-95 shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>

    </div>
  );
}