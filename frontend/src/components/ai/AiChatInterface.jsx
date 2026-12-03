import React, { useState, useEffect, useRef } from 'react';
import { Send, History, Sparkles, User, Trash2, Bot, Zap } from 'lucide-react';
import { parseAgentAction, stripJsonBlocks } from '../../utils/aiParsers';
import { renderMarkdownText } from '../../utils/markdownRenderer';
import { SUGGESTION_CHIPS } from '../../constants/aiSuggestions';
import AgentActionCard from './AgentActionCard';

export default function AiChatInterface({
  messages = [],
  onSend,
  loading,
  promptHistory = [],
  projects = [],
  people = [],
  selectedProjId,
  onSelectProjId,
  autonomousMode,
  onToggleAutonomousMode,
  actionStates = {},
  onExecuteAction,
  onClearHistory,
  onLoadHistory,
  initialPrompt = ''
}) {
  const [inputText, setInputText] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (initialPrompt) {
      setInputText(initialPrompt);
    }
  }, [initialPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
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

  const visibleMessages = messages.filter((m) => !m.isInitial);

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[560px] rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0e1118] overflow-hidden text-left">
      {/* Slim Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-white/[0.015]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
            <Bot size={15} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
                Glide AI Agent
              </h2>
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                Ücretsiz OpenRouter
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Proje kurgular, görevleri iş yüküne göre ekibe dağıtır ve doğrudan veritabanına yazar.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Autonomous Auto-Execute Toggle */}
          <button
            type="button"
            onClick={onToggleAutonomousMode}
            title="Açıkken Agent ürettiği planı onay beklemeden otomatik olarak PostgreSQL'e uygular"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              autonomousMode
                ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-500/40'
                : 'bg-white dark:bg-[#11141c] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Zap size={12} className={autonomousMode ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'} />
            <span>Otonom Mod: {autonomousMode ? 'Açık' : 'Önizleme'}</span>
          </button>

          {/* Project Context Scope */}
          <select
            value={selectedProjId || 'all'}
            onChange={(e) => onSelectProjId && onSelectProjId(e.target.value)}
            className="text-xs font-medium bg-white dark:bg-[#11141c] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="all" className="dark:bg-slate-900">Tüm Workspace</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id} className="dark:bg-slate-900">
                {p.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            title="Sohbet Geçmişi"
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
              showHistory
                ? 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400'
                : 'bg-transparent border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <History size={14} />
          </button>

          {onClearHistory && (
            <button
              type="button"
              onClick={onClearHistory}
              title="Sohbeti Temizle"
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-slate-400 hover:text-rose-600 hover:border-rose-200 dark:hover:border-rose-500/30 transition-colors cursor-pointer"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Body + Optional History Drawer */}
      <div className="flex-1 flex overflow-hidden relative">
        <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 space-y-6">
          {visibleMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto text-center">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                <Sparkles size={20} />
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Ne planlayalım veya kime görev dağıtalım?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-lg leading-relaxed">
                Komut verin; ekip üyelerinin mevcut iş yükünü okuyup proje, sprint, doküman veya görevleri doğrudan ekibe dağıtayım.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full mt-6 text-left">
                {SUGGESTION_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => handleChipClick(chip)}
                    className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#11141c] hover:border-indigo-300 dark:hover:border-indigo-500/40 hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors cursor-pointer text-left"
                  >
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                      {chip.title}
                    </div>
                    <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                      {chip.subtitle}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            visibleMessages.map((msg, idx) => {
              const msgKey = msg.id || `msg-${idx}`;
              const isUser = msg.sender === 'user' || msg.role === 'user';
              const rawText = msg.text || msg.content || '';
              const agentAction = !isUser ? parseAgentAction(rawText) : null;
              const displayText = !isUser && agentAction ? stripJsonBlocks(rawText) : rawText;
              const actState = actionStates[msgKey] || { status: 'idle', summary: null };

              return (
                <div
                  key={msgKey}
                  className={`flex items-start gap-3 max-w-4xl ${isUser ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      isUser
                        ? 'bg-slate-900 dark:bg-slate-700 text-white'
                        : 'bg-indigo-600 text-white'
                    }`}
                  >
                    {isUser ? <User size={14} /> : <Bot size={14} />}
                  </div>

                  <div
                    className={`min-w-0 flex-1 ${
                      isUser
                        ? 'max-w-xl bg-slate-900 dark:bg-indigo-600 text-white rounded-xl px-4 py-2.5 text-[13px]'
                        : 'text-[13px] text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap leading-relaxed">{rawText}</p>
                    ) : (
                      <div>
                        <div className="prose-sm space-y-1">
                          {renderMarkdownText(displayText || (loading ? 'Düşünüyor...' : ''))}
                        </div>

                        {agentAction && (
                          <AgentActionCard
                            action={agentAction}
                            people={people}
                            projects={projects}
                            status={actState.status}
                            resultSummary={actState.summary}
                            onExecute={() => onExecuteAction && onExecuteAction(agentAction, msgKey)}
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {loading && (
            <div className="flex items-center gap-3 max-w-4xl">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Sparkles size={14} className="animate-pulse" />
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Agent çalışma alanı verilerini analiz ediyor ve aksiyon planı hazırlıyor...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* History Side Drawer */}
        {showHistory && (
          <div className="w-64 border-l border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0b0e14] p-4 overflow-y-auto shrink-0">
            <h4 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Geçmiş Komutlar
            </h4>
            {promptHistory.length === 0 ? (
              <p className="text-xs text-slate-400">Henüz kayıtlı komut yok.</p>
            ) : (
              <div className="space-y-1">
                {promptHistory.map((item, idx) => (
                  <button
                    key={item.id || idx}
                    type="button"
                    onClick={() => onLoadHistory && onLoadHistory(item)}
                    className="w-full text-left px-2.5 py-2 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/[0.05] truncate transition-colors bg-transparent border-0 cursor-pointer"
                  >
                    {item.prompt || item}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Clean Bottom Command Input */}
      <form
        onSubmit={handleSubmit}
        className="px-5 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0e1118]"
      >
        <div className="flex items-center gap-2 max-w-4xl mx-auto">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Komut yazın: örn. 'Ödeme projesi için 5 görev oluştur ve ekibe adil dağıt'..."
            disabled={loading}
            className="flex-1 bg-slate-50 dark:bg-[#11141c] border border-slate-200/90 dark:border-slate-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || loading}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer border-0 shrink-0"
          >
            <Send size={13} />
            <span className="hidden sm:inline">Gönder</span>
          </button>
        </div>
      </form>
    </div>
  );
}
