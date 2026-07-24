import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAiInteractions, addAiInteractionAsync, addLocalUserMessage, startAiStreamMessage, updateCurrentAiMessageText, clearChatHistory, loadHistoryInteraction } from '../../store/slices/aiSlice';
import { fetchCycles } from '../../store/slices/cyclesSlice';
import { fetchModules } from '../../store/slices/modulesSlice';
import { createWorkItem, fetchWorkItems } from '../../store/slices/workItemsSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { fetchPeople } from '../../store/slices/peopleSlice';
import { Sparkles } from 'lucide-react';
import AiChatInterface from '../../components/ai/AiChatInterface';

export default function AIAssistantView() {
  const dispatch = useDispatch();

  const [selectedProjId, setSelectedProjId] = useState('all');
  const [promptInput, setPromptInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: '', type: '' });
  const [savedOutputs, setSavedOutputs] = useState(() => {
    const saved = localStorage.getItem('plane_ai_saved_outputs');
    return saved ? JSON.parse(saved) : [];
  });

  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);
  const rawProjects = useSelector((state) => state.projects?.list) || [];

  const projects = rawProjects.filter(p => {
    if (activeRole === 'Admin') return true;
    return p.members?.includes(currentUser?.id) || p.ownerId === currentUser?.id;
  });

  const rawWorkItems = useSelector((state) => state.workItems?.list) || [];
  const workItems = rawWorkItems.filter(t => {
    if (activeRole === 'Admin') return true;
    if (activeRole === 'Project Manager') return projects.some(p => p.id === t.projectId);
    if (activeRole === 'Member') return t.assigneeId === currentUser?.id;
    return projects.some(p => p.id === t.projectId);
  });

  const people = useSelector((state) => state.people?.list) || [];
  const rawCycles = useSelector((state) => state.cycles?.list) || [];
  const rawModules = useSelector((state) => state.modules?.list) || [];
  const chatMessages = useSelector((state) => state.ai?.chatMessages) || [];
  const promptHistory = useSelector((state) => state.ai?.promptHistory) || [];

  useEffect(() => {
    dispatch(fetchAiInteractions());
    dispatch(fetchCycles());
    dispatch(fetchModules());
    dispatch(fetchWorkItems());
    dispatch(fetchProjects());
    dispatch(fetchPeople());

    return () => {
      dispatch(clearChatHistory());
    };
  }, [dispatch]);

  useEffect(() => {
    dispatch(clearChatHistory());
  }, [selectedProjId, dispatch]);

  useEffect(() => {
    localStorage.setItem('plane_ai_saved_outputs', JSON.stringify(savedOutputs));
  }, [savedOutputs]);

  useEffect(() => {
    if (toast.message) {
      const timer = setTimeout(() => setToast({ message: '', type: '' }), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleSendPrompt = (e) => {
    e.preventDefault();
    if (!promptInput.trim() || loading) return;

    const promptValue = promptInput.trim();
    dispatch(addLocalUserMessage({ text: promptValue }));
    dispatch(startAiStreamMessage());
    setPromptInput('');
    setLoading(true);

    const selectedProj = projects.find(p => p.id === selectedProjId);
    let focusInstructions = "";
    let dataContext = "";

    if (selectedProjId && selectedProjId !== 'all') {
      
      const projectTasks = workItems.filter(t => t.projectId === selectedProjId);
      const projectCycles = rawCycles.filter(c => c.projectId === selectedProjId);
      const projectModules = rawModules.filter(m => m.projectId === selectedProjId);

      focusInstructions = `Şu anda sadece seçili olan "${selectedProj?.name}" (ID: ${selectedProjId}) projesine ve onun altındaki tüm görev listesine odaklanıyorsun. Sana sağlanan veriler doğrudan bu projeye aittir. Nokta atışı risk analizi, geciken işleri ve sprint durumunu detaylandır.`;

      dataContext = `SEÇİLİ PROJE VERİLERİ (${selectedProj?.name}):
- Proje Detayı: ${JSON.stringify({ name: selectedProj?.name, status: selectedProj?.status, health: selectedProj?.health })}
- Döngüler (Cycles): ${JSON.stringify(projectCycles.map(c => ({ name: c.name, status: c.status })))}
- Modüller (Modules): ${JSON.stringify(projectModules.map(m => ({ name: m.name, status: m.status })))}
- Tüm Görev Listesi (Minimal Ham Veri): ${JSON.stringify(projectTasks.map(t => ({ title: t.title, status: t.status, priority: t.priority, dueDate: t.dueDate })))}
- Ekip Üyeleri: ${JSON.stringify(people.map(p => ({ name: p.name, role: p.role })))}`;

    } else {
      
      focusInstructions = `Şu anda tüm "Workspace" genelinde makro düzeyde bir üst yönetici analizi yapıyorsun. Sana sağlanan akıllı metrik özetlerini, proje bazlı görev sayılarını ve kritik riskli aktif görevleri inceleyerek darboğazları tespit et.`;

      const todoCount = workItems.filter(t => t.status === 'todo').length;
      const inProgressCount = workItems.filter(t => t.status === 'in_progress').length;
      const doneCount = workItems.filter(t => t.status === 'done').length;

      const highPriorityCount = workItems.filter(t => t.priority === 'HIGH' && t.status !== 'done').length;
      const overdueCount = workItems.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length;

      const criticalTasksSummary = workItems
        .filter(t => t.status === 'in_progress' || (t.priority === 'HIGH' && t.status !== 'done'))
        .slice(0, 12)
        .map(t => `- ${t.title} [Durum: ${t.status}, Öncelik: ${t.priority}]`)
        .join('\n');

      const projectBreakdown = projects.map(p => {
        const pTasks = workItems.filter(t => t.projectId === p.id);
        return `- 💼 ${p.name}: Toplam ${pTasks.length} Görev [Bekleyen: ${pTasks.filter(t => t.status === 'todo').length}, Aktif: ${pTasks.filter(t => t.status === 'in_progress').length}, Biten: ${pTasks.filter(t => t.status === 'done').length}]`;
      }).join('\n');

      dataContext = `WORKSPACE GENEL ÖZET METRİKLERİ:
- Proje Dağılımı: Toplam ${projects.length} Proje Listesi: ${JSON.stringify(projects.map(p => ({ name: p.name, status: p.status, health: p.health })))}
- Görev Genel Dağılımı: Toplam ${workItems.length} [Bekleyen(Todo): ${todoCount}, Devam Eden(In Progress): ${inProgressCount}, Tamamlanan(Done): ${doneCount}]
- Risk Durumları: Açık Yüksek Öncelikli İş: ${highPriorityCount} | Süresi Geçmiş Teslimat: ${overdueCount}

PROJE BAZLI GÖREV DAĞILIMLARI (PROJECT BREAKDOWN):
${projectBreakdown}

TAKİP EDİLMESI GEREKEN AKTİF GÖREV RİSKLERİ:
${criticalTasksSummary || "- Şu anda kritik düzeyde risk barındıran aktif görev bulunmamaktadır."}`;
    }

    const systemPrompt = `Sen Glide Proje Yönetim Asistanısın.
Yalnızca şu konularda yardımcı olabilirsin: Projects, Work Items, Modules, Cycles, Intake, Wiki, Sprint, Scrum, Agile, Kanban, Haftalık rapor, Proje özeti, Görev kırılımı, Toplantı notlarını analiz etme, Action Item üretme, Yazılım proje yönetimi, Yol haritası (Roadmap), İş yükü (Workload), Proje Sağlığı (Project Health), Risk Analizi.
Bu konular dışındaki her soruya yalnızca şu cevabı ver:
"Ben yalnızca proje yönetimi ile ilgili yardımcı olabilirim."

ÖZEL KURAL (GÖREV OLUŞTURMA): Kullanıcı senden yeni bir görev (work item) oluşturmanı veya eklemeni isterse, metin cevabı YERİNE sadece aşağıdaki formatta bir JSON döndür. Asla başka bir açıklama veya markdown ekleme:
\`\`\`json
{
  "type": "CREATE_TASK",
  "title": "Görev başlığı",
  "description": "Görev detayı",
  "priority": "HIGH"
}
\`\`\`

Kapsam: ${focusInstructions}
Veriler: ${dataContext}
Cevabını KESİNLİKLE Türkçe olarak ver. Asla İngilizce veya başka bir dilde yanıt yazma. Kısaca açıkla (maks. 250 kelime).
Cevabın sonuna ekle: "*Bu cevap hatalı olabilir, kaydetmeden önce kontrol edin.*"`;

    const messageHistory = chatMessages.slice(-6).map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.text
    }));

    const messages = [
      { role: "system", content: systemPrompt },
      ...messageHistory,
      { role: "user", content: promptValue }
    ];

    let accumulatedResponse = "";

    streamChatCompletion({
      messages,
      onChunk: (chunk) => {
        accumulatedResponse += chunk;

        let cleanText = accumulatedResponse
          .replace(/User Safety: safe\n*/gi, '')
          .replace(/Response Safety: safe\n*/gi, '');

        dispatch(updateCurrentAiMessageText(cleanText.trimStart() || "..."));
      },
      onDone: () => {
        setLoading(false);
        const finalCleanText = accumulatedResponse.replace(/User Safety: safe\n*/gi, '').replace(/Response Safety: safe\n*/gi, '').trimStart();
        dispatch(addAiInteractionAsync({
          userId: currentUser?.id || 'u-1',
          projectId: selectedProjId || projects[0]?.id || 'p-1',
          prompt: promptValue,
          response: finalCleanText,
          actionType: 'chat',
          accepted: true,
          isStreaming: true
        }));
      },
      onError: (friendlyError) => {
        setLoading(false);
        dispatch(updateCurrentAiMessageText(friendlyError));
        dispatch(addAiInteractionAsync({
          userId: currentUser?.id || 'u-1',
          projectId: selectedProjId || projects[0]?.id || 'p-1',
          prompt: promptValue,
          response: friendlyError,
          actionType: 'chat',
          accepted: false,
          isStreaming: true
        }));
      }
    });
  };

  const handleLoadHistoryItem = (item) => {
    dispatch(loadHistoryInteraction(item));
  };

  const handleSaveOutput = (text) => {
    let type = "AI Çıktısı";
    let title = "Sohbet Raporu";
    if (text.toLowerCase().includes("rapor")) type = "AI Rapor";
    if (text.toLowerCase().includes("özet")) type = "AI Özet";

    const newSave = {
      id: `save-${Date.now()}`,
      type,
      savedAt: new Date().toLocaleString('tr-TR'),
      title: `${projects.find(p => p.id === selectedProjId)?.name || 'Genel'} - ${title}`,
      content: text
    };

    setSavedOutputs(prev => [newSave, ...prev]);
    setToast({ message: 'Çıktı arşive kaydedildi!', type: 'success' });
  };

  const handleDeleteSavedOutput = (id) => {
    setSavedOutputs(prev => prev.filter(item => item.id !== id));
    setToast({ message: 'AI çıktısı silindi.', type: 'info' });
  };

  const handleApproveTask = (taskData) => {
    dispatch(createWorkItem({
      title: taskData.title,
      desc: taskData.description,
      priority: taskData.priority || 'MEDIUM',
      projectId: selectedProjId === 'all' ? (projects[0]?.id || 'p-1') : selectedProjId,
      assigneeId: currentUser?.id,
      status: 'todo'
    }));
    
    setToast({ message: 'Görev başarıyla eklendi!', type: 'success' });
    
    dispatch(updateCurrentAiMessageText("Görev başarıyla eklendi ve projeye dâhil edildi. Başka nasıl yardımcı olabilirim?"));
  };

  return (
    <div className="view-container font-sans text-left pb-10">
      {toast.message && (
        <div className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-xs text-white transition-all ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-slate-700'
          }`}>
          <span>✨</span>
          <span className="font-bold">{toast.message}</span>
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-bold text-brand-blue flex items-center gap-2">
            <Sparkles size={20} className="text-brand-teal animate-pulse" />
            <span>AI Asistan & Canlı Üretken Panel</span>
          </h2>
          <p className="text-xs text-slate-400">Seçili projenizin veritabanı kayıtlarını analiz edin, raporlar derleyin ve görev kırılımları yapın.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-left">
        <div>
          <label htmlFor="project-select" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Analiz Edilecek Proje Seçimi
          </label>
          <select
            id="project-select"
            value={selectedProjId}
            onChange={(e) => setSelectedProjId(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-brand-teal/20 focus:border-brand-teal transition-all min-w-[240px] cursor-pointer"
          >
            <option value="all">🌐 Tüm Workspace (Genel Analiz)</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                💼 {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="text-right hidden md:block">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Seçili Kapsam</span>
          <span className="text-xs font-semibold text-slate-600">
            {selectedProjId === 'all' ? (
              
              `${workItems.length} Görev • ${rawCycles.length} Döngü • ${rawModules.length} Modül`
            ) : (
              
              `${workItems.filter(t => t.projectId === selectedProjId).length} Görev • ${rawCycles.filter(c => c.projectId === selectedProjId).length
              } Döngü • ${rawModules.filter(m => m.projectId === selectedProjId).length} Modül`
            )}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-12">
          <AiChatInterface
            chatMessages={chatMessages}
            isLoading={loading}
            promptInput={promptInput}
            setPromptInput={setPromptInput}
            promptHistory={promptHistory}
            onSendPrompt={handleSendPrompt}
            savedOutputs={savedOutputs}
            onDeleteSavedOutput={handleDeleteSavedOutput}
            onSaveOutput={handleSaveOutput}
            selectedProjName={selectedProjId === 'all' ? 'Tüm Workspace' : projects.find(p => p.id === selectedProjId)?.name}
            onLoadHistoryItem={handleLoadHistoryItem}
            onApproveTask={handleApproveTask}
          />
        </div>
      </div>
    </div>
  );
}