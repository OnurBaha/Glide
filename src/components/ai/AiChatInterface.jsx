import React, { useState, useEffect, useRef } from 'react';
import { Send, History, Plus, Sparkles, User, Trash, BookmarkCheck, Check, X } from 'lucide-react';

const TypewriterText = ({ text, speed = 30 }) => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    let i = 0;
    setDisplayedText('');
    const timer = setInterval(() => {
      if (i < text.length) {
        setDisplayedText((prev) => prev + text.charAt(i));
        i++;
      } else {
        clearInterval(timer);
      }
    }, speed);
    return () => clearInterval(timer);
  }, [text, speed]);

  return <span>{displayedText}</span>;
};

const extractJsonBlock = (text) => {
  const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (match) return match[1];
  const rawMatch = text.match(/(\{\s*"type"\s*:\s*"(?:CREATE_TASK|CREATE_PROJECT_PLAN)"[\s\S]*\})/);
  if (rawMatch) return rawMatch[1];
  // Check for array of tasks
  const arrayMatch = text.match(/(\[\s*\{\s*"type"\s*:\s*"CREATE_TASK"[\s\S]*\])/);
  if (arrayMatch) return arrayMatch[1];
  return null;
};

const safeParseTask = (text) => {
  try {
    const jsonStr = extractJsonBlock(text);
    if (!jsonStr) return null;
    const parsed = JSON.parse(jsonStr.trim());
    if (parsed && parsed.type === 'CREATE_TASK') return parsed;
    if (Array.isArray(parsed) && parsed[0]?.type === 'CREATE_TASK') return parsed[0];
  } catch (e) {}
  return null;
};

const safeParseProjectPlan = (text) => {
  try {
    const jsonStr = extractJsonBlock(text);
    if (!jsonStr) return null;
    const parsed = JSON.parse(jsonStr.trim());
    if (parsed && parsed.type === 'CREATE_PROJECT_PLAN' && parsed.project) return parsed;
  } catch (e) {}
  return null;
};

const renderMarkdown = (text) => {
  if (!text) return null;
  
  let cleanText = text;

  // Make reasoning models' <think> tags beautiful
  cleanText = cleanText.replace(/<think>\n?/gi, '### 🧠 Düşünme Süreci\n');
  cleanText = cleanText.replace(/<\/think>\n?/gi, '\n### 💡 Yanıt\n');

  // Strip out completed and incomplete JSON blocks from the text to be rendered
  cleanText = cleanText.replace(/```(?:json)?\s*[\s\S]*?```/gi, '');
  cleanText = cleanText.replace(/```(?:json)?\s*[\s\S]*$/gi, '');
  
  cleanText = cleanText.replace(/\{\s*"type"\s*:\s*"(?:CREATE_TASK|CREATE_PROJECT_PLAN)"[\s\S]*\}/gi, '');
  cleanText = cleanText.replace(/\[\s*\{\s*"type"\s*:\s*"CREATE_TASK"[\s\S]*\]/gi, '');
  
  if (!cleanText.trim()) return null; // If it was ONLY JSON, don't render empty space

  const lines = cleanText.split("\n");

  return lines.map((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("### ")) {
      return <h4 key={i} className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-2 mb-1">{trimmed.substring(4)}</h4>;
    }
    if (trimmed.startsWith("## ")) {
      return <h3 key={i} className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-3 mb-1.5">{trimmed.substring(3)}</h3>;
    }
    if (trimmed.startsWith("# ")) {
      return <h2 key={i} className="text-base font-bold text-slate-900 dark:text-white mt-4 mb-2">{trimmed.substring(2)}</h2>;
    }
    if (trimmed.startsWith("- ")) {
      return <li key={i} className="ml-4 list-disc text-slate-600 dark:text-slate-300 text-xs my-0.5">{trimmed.substring(2)}</li>;
    }
    if (trimmed === "") {
      return <div key={i} className="h-1" />;
    }

    const parts = trimmed.split("**");
    return (
      <p key={i} className="text-slate-700 dark:text-slate-300 text-xs my-1 leading-relaxed">
        {parts.map((part, idx) => idx % 2 === 1 ? <strong key={idx} className="font-bold text-slate-900 dark:text-white">{part}</strong> : part)}
      </p>);

  });
};

export default function AiChatInterface({
  chatMessages = [],
  isLoading = false,
  promptInput = '',
  setPromptInput,
  promptHistory = [],
  onSendPrompt,
  savedOutputs = [],
  onDeleteSavedOutput,
  onSaveOutput,
  selectedProjName = 'Tüm Workspace',
  onLoadHistoryItem,
  onApproveTask,
  onApproveProjectPlan,
  onClearChat
}) {
  const [showSaved, setShowSaved] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(chatMessages.length <= 1);
  const [actedMessages, setActedMessages] = useState({});
  const [confirmMessages, setConfirmMessages] = useState({});
  const containerRef = useRef(null);

  useEffect(() => {
    if (chatMessages.length > 1) setShowSuggestions(false);
  }, [chatMessages.length]);

  const scrollToBottom = () => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, isLoading]);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
  };

  const suggestionChips = [
  {
    label: "Proje Yol Haritası Kurgula",
    desc: "Sıfırdan bir projenin hedeflerini, modüllerini ve görevlerini planlar.",
    text: "Sıfırdan yeni bir proje başlatmak istiyorum. Bana proje adı, 3 adet modül (epic), 2 adet sprint ve bunlara bağlı görevleri içeren detaylı bir proje başlangıç yol haritası kurgula.",
    icon: "🚀"
  },
  {
    label: "Yeni Sprint Planlaması",
    desc: "Kapasite tahmini ile yeni döngü ve hedefler planlar.",
    text: selectedProjName === 'Tüm Workspace' ?
    "Bir sonraki sprint için örnek hedefler, puan dağılımı ve kapasite planlama rehberi oluştur." :
    `"${selectedProjName}" projesinin bir sonraki sprinti için örnek hedefler, puan dağılımı ve kapasite planlama rehberi oluştur.`,
    icon: "📅"
  },
  {
    label: "Yapay Zeka ile Görev Öner",
    desc: "Projeye otomatik eklenebilecek yeni görev önerileri üretir.",
    text: selectedProjName === 'Tüm Workspace' ?
    "Mevcut projelere eklenebilecek yeni, detaylı 3 adet iş öğesi (görev) öner." :
    `"${selectedProjName}" projesine eklenebilecek yeni, detaylı 3 adet iş öğesi (görev) öner.`,
    icon: "✨"
  },
  {
    label: "Proje Durum Analizi",
    desc: "Seçili projenin güncel sağlık ve ilerleme durumunu özetler.",
    text: selectedProjName === 'Tüm Workspace' ?
    "Tüm Workspace genel durum analizi ve ilerleme özetini çıkart." :
    `"${selectedProjName}" projesinin güncel ilerleme durumunu ve genel sağlık analizini çıkart.`,
    icon: "📊"
  },
  {
    label: "Haftalık İlerleme Raporu",
    desc: "Tamamlanan ve aktif işlerden haftalık rapor üretir.",
    text: selectedProjName === 'Tüm Workspace' ?
    "Tüm Workspace için tamamlanan ve aktif işlerden haftalık ilerleme raporu hazırla." :
    `"${selectedProjName}" projesi için tamamlanan ve aktif işlerden haftalık ilerleme raporu hazırla.`,
    icon: "📝"
  },
  {
    label: "Darboğaz & Risk Analizi",
    desc: "Süresi yaklaşan ve geciken işleri, riskleri analiz eder.",
    text: selectedProjName === 'Tüm Workspace' ?
    "Tüm Workspace genelindeki gecikme risklerini, darboğazları ve kritik görevleri tespit et." :
    `"${selectedProjName}" projesindeki gecikme risklerini, darboğazları ve kritik görevleri tespit et.`,
    icon: "⚠️"
  }];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full font-sans text-left items-stretch">
      <div className="lg:col-span-9 flex flex-col h-full">
        <div className="premium-card flex flex-col h-[75vh] min-h-[600px] max-h-[850px] overflow-hidden justify-between relative p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl rounded-3xl">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 flex items-center justify-center">
                <Sparkles size={16} className="text-indigo-500 animate-pulse" />
              </div>
              <div>
                <span className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider block">AI Asistan Sohbet Ekranı</span>
                <span className="text-[10px] text-slate-400">Aktif kapsam: {selectedProjName}</span>
              </div>
            </div>
            {onClearChat && (
              <button 
                type="button"
                onClick={() => {
                  setActedMessages({});
                  setConfirmMessages({});
                  onClearChat();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px] font-bold rounded-lg border border-slate-200 dark:border-slate-700 transition-all cursor-pointer">
                🧹 Yeni Sohbet
              </button>
            )}
          </div>

          <div
            ref={containerRef}
            className="flex-1 overflow-y-auto pr-1 space-y-4 mb-4 text-left scrollbar-thin"
            id="chat-messages-container">
            
            {chatMessages.map((msg, i) => {
              const isUser = msg.sender === 'user';

              if (!isUser && !msg.text.trim()) return null;

              return (
                <div key={i} className={`flex gap-3.5 w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
                  {!isUser &&
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-sky-500 flex items-center justify-center shrink-0 shadow-sm">
                      <Sparkles size={14} className="text-white animate-pulse" />
                    </div>
                  }
                  <div className={`flex flex-col max-w-[95%] ${isUser ? 'items-end' : 'items-start'}`}>
                    <div className={`p-4 rounded-2xl text-xs leading-relaxed shadow-3xs transition-all ${
                    isUser ?
                    'bg-gradient-to-tr from-indigo-500 to-indigo-600 dark:from-indigo-600 dark:to-indigo-700 text-white rounded-tr-none' :
                    'bg-slate-55/90 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 rounded-tl-none border border-slate-200/50 dark:border-slate-700/50'}`
                    }>
                      {isUser ?
                      <div className="whitespace-pre-wrap font-medium">{msg.text}</div> :

                      msg.isInitial ?
                      <div className="font-medium"><TypewriterText text={msg.text} /></div> :

                      (() => {
                        let conversationalText = msg.text;
                        // Hızlı regex ile json kısımlarını temizleyelim ki karta dönüştürüldüğünde ekranda kalmasın
                        conversationalText = conversationalText.replace(/```(?:json)?[\s\S]*?```/gi, '');
                        conversationalText = conversationalText.replace(/```(?:json)?[\s\S]*/gi, '');
                        conversationalText = conversationalText.replace(/\{\s*"type"\s*:\s*"(?:CREATE_TASK|CREATE_PROJECT_PLAN)"[\s\S]*\}/gi, '');
                        conversationalText = conversationalText.replace(/\[\s*\{\s*"type"\s*:\s*"CREATE_TASK"[\s\S]*\]/gi, '');
                        
                        const taskData = safeParseTask(msg.text);
                        if (taskData) {
                          return (
                            <div className="flex flex-col gap-3 w-full">
                              {conversationalText.trim() && <div>{renderMarkdown(conversationalText)}</div>}
                              <div className="border border-slate-200/80 dark:border-slate-700 rounded-2xl p-4 bg-white dark:bg-slate-900 mt-1 shadow-md w-full min-w-[280px]">
                                <div className="text-[10px] font-black text-indigo-500 dark:text-indigo-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                                  <Sparkles size={12} className="animate-spin-slow" /> Yeni Görev Önerisi
                                </div>
                                <div className="font-extrabold text-slate-800 dark:text-slate-100 text-sm mb-1.5">{taskData.title}</div>
                                <div className="text-slate-600 dark:text-slate-350 text-xs mb-4 whitespace-pre-wrap leading-relaxed">{taskData.description}</div>
                                <div className="flex gap-2">
                                  <span className="px-2.5 py-0.5 bg-slate-50 dark:bg-slate-800 text-slate-650 dark:text-slate-300 rounded-lg text-[9px] font-black border border-slate-200/60 dark:border-slate-700/60">
                                    Öncelik: {taskData.priority || 'MEDIUM'}
                                  </span>
                                </div>
                                <div className="mt-4 flex gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                                  {actedMessages[i] ? (
                                    <div className={`flex-1 py-1.5 text-[10px] font-black rounded-lg border flex items-center justify-center gap-1 ${actedMessages[i] === 'approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                                      {actedMessages[i] === 'approved' ? <><Check size={12} /> Görev Onaylandı</> : <><X size={12} /> İptal Edildi</>}
                                    </div>
                                  ) : confirmMessages[i] ? (
                                    <div className="flex-1 flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/50 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
                                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 px-2">Emin misiniz?</span>
                                      <div className="flex gap-1">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            onApproveTask && onApproveTask(taskData);
                                            setActedMessages(prev => ({...prev, [i]: 'approved'}));
                                            setConfirmMessages(prev => { const newC = {...prev}; delete newC[i]; return newC; });
                                          }}
                                          className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-black rounded-lg flex items-center justify-center transition-all shadow-sm">
                                          Evet, Onayla
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setActedMessages(prev => ({...prev, [i]: 'rejected'}));
                                            setConfirmMessages(prev => { const newC = {...prev}; delete newC[i]; return newC; });
                                          }}
                                          className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-100 text-[10px] font-black rounded-lg flex items-center justify-center transition-all">
                                          Vazgeç
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmMessages(prev => ({...prev, [i]: 'approve_task'}))}
                                        className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 text-white hover:scale-105 text-[10px] font-black rounded-xl flex items-center justify-center gap-1 transition-all shadow-sm">
                                        <Check size={12} /> Onayla
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmMessages(prev => ({...prev, [i]: 'reject_task'}))}
                                        className="flex-1 py-2 bg-rose-50 text-rose-600 hover:bg-rose-100 text-[10px] font-black rounded-xl border border-rose-100 flex items-center justify-center gap-1 transition-all">
                                        <X size={12} /> Reddet
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        }

                        const planData = safeParseProjectPlan(msg.text);
                        if (planData && planData.project) {
                          return (
                            <div className="flex flex-col gap-3 w-full">
                              {conversationalText.trim() && <div>{renderMarkdown(conversationalText)}</div>}
                              <div className="border border-slate-200/80 dark:border-slate-700 rounded-2xl p-4 bg-white dark:bg-slate-900 mt-1 shadow-md w-full min-w-[280px]">
                              <div className="text-[10px] font-black text-indigo-500 dark:text-indigo-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                                <Sparkles size={12} className="animate-spin-slow" /> Proje Yol Haritası Önerisi
                              </div>
                              <div className="font-extrabold text-slate-800 dark:text-slate-100 text-sm mb-1.5">{planData.project.name}</div>
                              <div className="text-slate-600 dark:text-slate-350 text-xs mb-3 leading-relaxed">{planData.project.description}</div>
                              
                              <div className="grid grid-cols-3 gap-2 mb-4">
                                <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-2 text-center border border-slate-200/60 dark:border-slate-700/60">
                                  <div className="text-[14px] font-black text-indigo-600 dark:text-indigo-400">{planData.project.modules?.length || 0}</div>
                                  <div className="text-[8px] font-bold text-slate-500 uppercase">Modül</div>
                                </div>
                                <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-2 text-center border border-slate-200/60 dark:border-slate-700/60">
                                  <div className="text-[14px] font-black text-emerald-600 dark:text-emerald-400">{planData.project.cycles?.length || 0}</div>
                                  <div className="text-[8px] font-bold text-slate-500 uppercase">Sprint</div>
                                </div>
                                <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-2 text-center border border-slate-200/60 dark:border-slate-700/60">
                                  <div className="text-[14px] font-black text-amber-600 dark:text-amber-400">{planData.project.workItems?.length || 0}</div>
                                  <div className="text-[8px] font-bold text-slate-500 uppercase">Görev</div>
                                </div>
                              </div>

                              {planData.project.workItems && planData.project.workItems.length > 0 && (
                                <div className="mb-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200/50 dark:border-slate-700/50 overflow-hidden">
                                  <div className="text-[9px] font-black uppercase text-slate-500 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 border-b border-slate-200/50 dark:border-slate-700/50 flex justify-between">
                                    <span>Planlanan Görevler</span>
                                    <span>{planData.project.workItems.length} Adet</span>
                                  </div>
                                  <div className="max-h-[140px] overflow-y-auto p-2 space-y-1.5 scrollbar-thin">
                                    {planData.project.workItems.map((item, idx) => (
                                      <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700/50 rounded-lg p-2 text-left shadow-3xs">
                                        <div className="text-[10px] font-bold text-slate-800 dark:text-slate-200 truncate">{item.title}</div>
                                        {item.description && <div className="text-[9px] text-slate-500 line-clamp-2 mt-0.5">{item.description}</div>}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              <div className="mt-4 flex gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                                  {actedMessages[i] ? (
                                    <div className={`flex-1 py-1.5 text-[10px] font-black rounded-lg border flex items-center justify-center gap-1 ${actedMessages[i] === 'approved' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                                      {actedMessages[i] === 'approved' ? <><Check size={12} /> Plan Onaylandı</> : <><X size={12} /> Plan İptal Edildi</>}
                                    </div>
                                  ) : confirmMessages[i] ? (
                                    <div className="flex-1 flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/50 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
                                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 px-2">Planı başlatmaya emin misiniz?</span>
                                      <div className="flex gap-1">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            onApproveProjectPlan && onApproveProjectPlan(planData);
                                            setActedMessages(prev => ({...prev, [i]: 'approved'}));
                                            setConfirmMessages(prev => { const newC = {...prev}; delete newC[i]; return newC; });
                                          }}
                                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black rounded-lg flex items-center justify-center transition-all shadow-sm">
                                          Evet, Başlat
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setActedMessages(prev => ({...prev, [i]: 'rejected'}));
                                            setConfirmMessages(prev => { const newC = {...prev}; delete newC[i]; return newC; });
                                          }}
                                          className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-100 text-[10px] font-black rounded-lg flex items-center justify-center transition-all">
                                          Vazgeç
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmMessages(prev => ({...prev, [i]: 'approve_plan'}))}
                                        className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white hover:scale-105 text-[10px] font-black rounded-xl flex items-center justify-center gap-1 transition-all shadow-sm">
                                        <Check size={12} /> Planı Onayla ve Başlat
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmMessages(prev => ({...prev, [i]: 'reject_plan'}))}
                                        className="flex-1 py-2 bg-rose-50 text-rose-600 hover:bg-rose-100 text-[10px] font-black rounded-xl border border-rose-100 flex items-center justify-center gap-1 transition-all">
                                        <X size={12} /> İptal Et
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        }

                        const hasJson = /```(?:json)?/i.test(msg.text) || /\{\s*"type"\s*:\s*"(?:CREATE_TASK|CREATE_PROJECT_PLAN)"/i.test(msg.text);
                        if (hasJson && !planData && !taskData) {
                          return (
                            <div className="flex flex-col gap-3 w-full">
                              {conversationalText.trim() && <div>{renderMarkdown(conversationalText)}</div>}
                              
                              {isLoading ? (
                                <div className="border border-indigo-200/50 dark:border-indigo-500/30 rounded-2xl p-4 bg-indigo-50/30 dark:bg-indigo-900/10 mt-1 flex items-center justify-center gap-3 w-full shadow-3xs">
                                  <div className="w-4 h-4 rounded-full border-2 border-indigo-500/30 border-t-indigo-500 animate-spin"></div>
                                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Veri oluşturuluyor, lütfen bekleyin...</span>
                                </div>
                              ) : (
                                <div className="border border-rose-200/80 dark:border-rose-800/50 rounded-2xl p-4 bg-rose-50/50 dark:bg-rose-950/20 mt-1 flex flex-col items-center justify-center gap-2 w-full text-center shadow-3xs">
                                  <span className="text-rose-500"><X size={20} /></span>
                                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400">Yapay Zeka planı oluştururken bir format hatası yaptı.</span>
                                  <span className="text-[10px] text-rose-500/70">JSON çok uzun olduğu için yarım kesilmiş veya bozuk üretilmiş olabilir. Lütfen işlemi tekrarlayın.</span>
                                </div>
                              )}
                            </div>
                          );
                        }

                        return renderMarkdown(msg.text);
                      })()

                      }
                    </div>
                    {!isUser && msg.text && !msg.isInitial && !safeParseTask(msg.text) && !safeParseProjectPlan(msg.text) &&
                    <div className="flex gap-2 mt-1.5 px-1 items-center">
                        <button
                        type="button"
                        onClick={() => onSaveOutput(msg.text)}
                        className="px-2.5 py-1 text-[9px] font-black bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 dark:border-emerald-500/30 rounded-lg transition-all cursor-pointer shadow-3xs">
                        
                          💾 Onayla ve Kaydet
                        </button>
                        <button
                        type="button"
                        onClick={() => handleCopy(msg.text)}
                        className="px-2.5 py-1 text-[9px] font-black bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-350 hover:bg-slate-200/70 border border-slate-200 dark:border-slate-700 rounded-lg transition-all cursor-pointer shadow-3xs">
                        
                          📋 Kopyala
                        </button>
                        <span className="text-[9px] text-slate-400 ml-1.5 font-medium">{msg.timestamp}</span>
                      </div>
                    }
                  </div>
                  {isUser &&
                  <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                      <User size={14} className="text-slate-600 dark:text-slate-300" />
                    </div>
                  }
                </div>);

            })}

            {isLoading && (!chatMessages[chatMessages.length - 1]?.text || chatMessages[chatMessages.length - 1]?.sender !== 'ai') &&
            <div className="flex gap-3 justify-start w-full mt-2 animate-pulse">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles size={14} className="text-indigo-500" />
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200/50 dark:border-slate-700/50 px-4 py-3 rounded-2xl rounded-tl-none text-xs flex items-center gap-2.5">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">Yapay zeka analiz ediyor...</span>
                </div>
              </div>
            }
          </div>

          <div className="mb-4 text-left border-t border-slate-100 dark:border-slate-800/50 pt-3">
            <div className="flex justify-between items-center mb-2.5 px-1">
              <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Önerilen Hızlı AI Eylemleri</span>
              <button 
                type="button" 
                onClick={() => setShowSuggestions(!showSuggestions)}
                className="text-[10px] font-bold text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-1 rounded-lg transition-colors flex items-center gap-1">
                {showSuggestions ? <><X size={10}/> Gizle</> : <><Plus size={10}/> Göster</>}
              </button>
            </div>
            
            {showSuggestions && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {suggestionChips.map((chip, idx) =>
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setPromptInput(chip.text);
                    setShowSuggestions(false);
                  }}
                  className="p-2.5 text-left bg-slate-50/70 hover:bg-indigo-50/40 dark:bg-slate-800/30 dark:hover:bg-indigo-950/10 border border-slate-200/60 dark:border-slate-800 rounded-2xl transition-all duration-200 hover:scale-[1.02] flex items-start gap-2.5 shadow-3xs hover:shadow-xs group cursor-pointer">
                  
                    <span className="text-base bg-white dark:bg-slate-800 p-1.5 rounded-xl border border-slate-200/50 dark:border-slate-700/50 group-hover:scale-110 transition-transform">{chip.icon}</span>
                    <div className="min-w-0">
                      <div className="text-[9px] font-black text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{chip.label}</div>
                      <div className="text-[8px] text-slate-450 dark:text-slate-500 leading-normal mt-0.5 line-clamp-2">{chip.desc}</div>
                    </div>
                  </button>
                )}
              </div>
            )}
          </div>

          <form onSubmit={onSendPrompt} className="flex gap-2.5">
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="AI asistanına bir şey sorun veya önerilen hızlı eylemlerden seçin..."
              className="flex-1 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-xs outline-none bg-slate-50 dark:bg-slate-800/50 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-700 dark:text-slate-200 shadow-2xs"
              disabled={isLoading} />
            
            <button
              type="submit"
              className="px-5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-105 border-none shadow-md"
              disabled={isLoading || !promptInput.trim()}>
              
              <Send size={14} />
            </button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-3 flex flex-col gap-5 h-full">
        <div className="premium-card flex flex-col h-[280px] p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-md text-left justify-between">
          <div>
            <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3.5 flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <BookmarkCheck size={14} className="text-emerald-500" /> Onaylanan Çıktılar ({savedOutputs.length})
            </h3>
            <div className="space-y-2 overflow-y-auto max-h-[175px] pr-1 scrollbar-thin">
              {savedOutputs.length === 0 ?
              <div className="text-[10px] text-slate-400 italic text-center py-10">Kayıtlı çıktı bulunmuyor.</div> :

              savedOutputs.map((item) =>
              <div key={item.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-700/50 flex justify-between items-start gap-2 shadow-3xs transition-all hover:border-emerald-500/30">
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-black text-slate-800 dark:text-slate-150 truncate">{item.title}</div>
                      <p className="text-[9px] text-slate-505 dark:text-slate-400 line-clamp-3 mt-1 whitespace-pre-wrap leading-relaxed">{item.content}</p>
                    </div>
                    <button
                  type="button"
                  onClick={() => onDeleteSavedOutput(item.id)}
                  className="text-slate-400 hover:text-rose-500 p-1 rounded-lg transition-colors cursor-pointer">
                  
                      <Trash size={12} />
                    </button>
                  </div>
              )
              }
            </div>
          </div>
          {savedOutputs.length > 0 &&
          <button
            type="button"
            onClick={() => setShowSaved(!showSaved)}
            className="w-full py-2 mt-2 text-[9px] font-black bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 border border-emerald-250 dark:border-emerald-500/20 rounded-xl transition-all cursor-pointer text-center">
            
              Tam Listeyi Gör
            </button>
          }
        </div>

        <div className="premium-card flex flex-col h-[280px] p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-md text-left">
          <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <History size={14} className="text-indigo-500" /> Sohbet Geçmişi
          </h3>
          <div className="space-y-2 overflow-y-auto max-h-[200px] pr-1 scrollbar-thin">
            {promptHistory.length === 0 ?
            <div className="text-[10px] text-slate-400 italic text-center py-12">Sohbet geçmişi bulunmuyor.</div> :

            promptHistory.map((hist, idx) =>
            <div
              key={idx}
              onClick={() => onLoadHistoryItem && onLoadHistoryItem(hist)}
              className="flex items-center justify-between text-[10px] font-bold px-3 py-2.5 rounded-xl bg-slate-55/70 hover:bg-indigo-50 dark:bg-slate-800/40 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50 cursor-pointer text-slate-650 dark:text-slate-300 transition-all hover:text-indigo-600 dark:hover:text-indigo-400 shadow-3xs hover:scale-102">
              
                  <span className="truncate max-w-[90%]">{hist.prompt}</span>
                  <Plus size={10} className="opacity-40" />
                </div>
            )
            }
          </div>
        </div>
      </div>
    </div>);

}