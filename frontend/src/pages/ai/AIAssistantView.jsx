import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import {
  fetchAiInteractions,
  addAiInteractionAsync,
  addLocalUserMessage,
  startAiStreamMessage,
  updateCurrentAiMessageText,
  clearChatHistory,
  loadHistoryInteraction
} from '../../store/slices/aiSlice';
import { fetchCycles, createCycle } from '../../store/slices/cyclesSlice';
import { fetchModules, createModule } from '../../store/slices/modulesSlice';
import { createWorkItem, updateWorkItem, fetchWorkItems } from '../../store/slices/workItemsSlice';
import { fetchProjects, createProject, addProjectMember } from '../../store/slices/projectsSlice';
import { fetchPeople } from '../../store/slices/peopleSlice';
import { createDocAsync, fetchDocs } from '../../store/slices/docsSlice';
import AiChatInterface from '../../components/ai/AiChatInterface';
import { streamChatCompletion } from '../../services/aiService';
import { buildAgentSystemPrompt } from '../../utils/aiPromptUtils';
import { parseAgentAction } from '../../utils/aiParsers';

export default function AIAssistantView() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  const [selectedProjId, setSelectedProjId] = useState('all');
  const [initialPrompt, setInitialPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [autonomousMode, setAutonomousMode] = useState(false);
  const [actionStates, setActionStates] = useState({});
  const [toast, setToast] = useState({ message: '', type: '' });

  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);
  const rawProjects = useSelector((state) => state.projects?.list) || [];
  const rawWorkItems = useSelector((state) => state.workItems?.list) || [];
  const people = useSelector((state) => state.people?.list) || [];
  const rawCycles = useSelector((state) => state.cycles?.list) || [];
  const rawModules = useSelector((state) => state.modules?.list) || [];
  const chatMessages = useSelector((state) => state.ai?.chatMessages) || [];
  const promptHistory = useSelector((state) => state.ai?.promptHistory) || [];

  const projects = useMemo(() => {
    return rawProjects.filter((p) => {
      if (activeRole === 'Admin') return true;
      return p.members?.includes(currentUser?.id) || p.ownerId === currentUser?.id;
    });
  }, [rawProjects, activeRole, currentUser]);

  const workItems = useMemo(() => {
    return rawWorkItems.filter((t) => {
      if (activeRole === 'Admin') return true;
      if (activeRole === 'Project Manager') return projects.some((p) => p.id === t.projectId);
      if (activeRole === 'Member') return t.assigneeId === currentUser?.id;
      return projects.some((p) => p.id === t.projectId);
    });
  }, [rawWorkItems, activeRole, projects, currentUser]);

  const assignableMembers = useMemo(() => {
    return people.filter((p) => {
      const r = (p.role || '').toLowerCase();
      return r !== 'guest' && r !== 'misafir';
    });
  }, [people]);

  useEffect(() => {
    if (searchParams.get('mode') === 'analysis') {
      setInitialPrompt('Tüm çalışma alanındaki projelerin güncel durumunu, geciken görevleri ve darboğazları özetle.');
    }
  }, [searchParams]);

  useEffect(() => {
    dispatch(fetchAiInteractions());
    dispatch(fetchCycles());
    dispatch(fetchModules());
    dispatch(fetchWorkItems());
    dispatch(fetchProjects());
    dispatch(fetchPeople());
  }, [dispatch]);

  useEffect(() => {
    if (toast.message) {
      const timer = setTimeout(() => setToast({ message: '', type: '' }), 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Workload-aware smart assignee resolver (never dumps everything onto one person)
  const buildAssigneePicker = useCallback(() => {
    const loadMap = new Map();
    for (const m of assignableMembers) {
      const activeCount = rawWorkItems.filter((w) => w.assigneeId === m.id && w.status !== 'done').length;
      loadMap.set(m.id, activeCount);
    }

    return (requestedId, requestedName) => {
      if (assignableMembers.length === 0) return currentUser?.id || null;

      let chosen = null;
      if (requestedId) {
        chosen = assignableMembers.find((m) => m.id === requestedId);
      }
      if (!chosen && requestedName) {
        const lower = requestedName.toLowerCase();
        chosen = assignableMembers.find((m) => m.name?.toLowerCase().includes(lower));
      }
      if (!chosen) {
        // Pick the least-loaded active team member
        chosen = [...assignableMembers].sort((a, b) => (loadMap.get(a.id) || 0) - (loadMap.get(b.id) || 0))[0];
      }

      if (chosen) {
        loadMap.set(chosen.id, (loadMap.get(chosen.id) || 0) + 1);
        return chosen.id;
      }
      return currentUser?.id || null;
    };
  }, [assignableMembers, rawWorkItems, currentUser]);

  const executeAgentAction = useCallback(async (action, msgKey) => {
    if (!action) return;

    setActionStates((prev) => ({
      ...prev,
      [msgKey]: { status: 'running', summary: null }
    }));

    const pickAssignee = buildAssigneePicker();
    const assignedCounts = {};
    const recordAssignment = (uid) => {
      const person = assignableMembers.find((m) => m.id === uid);
      const name = person?.name || 'Ekip Üyesi';
      assignedCounts[name] = (assignedCounts[name] || 0) + 1;
    };

    try {
      let summary = '';

      if (action.type === 'CREATE_PROJECT_PLAN') {
        const p = action.project;
        const cleanKey = (p.name || 'PRJ').replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase() || 'PRJ';
        const projRes = await dispatch(createProject({
          name: p.name,
          desc: p.description || '',
          key: cleanKey,
          color: p.color || '#4f46e5',
          ownerId: currentUser?.id,
          status: 'On Track'
        })).unwrap();

        const targetProjectId = projRes.id;

        // Add active team members to the new project
        for (const member of assignableMembers) {
          if (member.id !== currentUser?.id) {
            try {
              await dispatch(addProjectMember({ projectId: targetProjectId, userId: member.id, role: 'developer' })).unwrap();
            } catch {
              // ignore if already member
            }
          }
        }

        const moduleMap = {};
        for (const [idx, m] of (p.modules || []).entries()) {
          const modRes = await dispatch(createModule({
            name: m.name,
            desc: m.description || '',
            projectId: targetProjectId,
            status: 'planned'
          })).unwrap();
          moduleMap[idx] = modRes.id;
        }

        const cycleMap = {};
        for (const [idx, c] of (p.cycles || []).entries()) {
          const duration = Number(c.durationDays) || 14;
          const startDate = new Date(Date.now() + idx * duration * 86400000);
          const endDate = new Date(startDate.getTime() + duration * 86400000);
          const cycRes = await dispatch(createCycle({
            name: c.name,
            projectId: targetProjectId,
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString()
          })).unwrap();
          cycleMap[idx] = cycRes.id;
        }

        let createdTaskCount = 0;
        for (const t of p.workItems || []) {
          const assigneeId = pickAssignee(t.assigneeId, t.assigneeName);
          await dispatch(createWorkItem({
            title: t.title,
            desc: t.description || '',
            projectId: targetProjectId,
            priority: t.priority || 'MEDIUM',
            moduleId: t.moduleIndex !== undefined ? moduleMap[t.moduleIndex] : null,
            cycleId: t.cycleIndex !== undefined ? cycleMap[t.cycleIndex] : (cycleMap[0] || null),
            status: 'todo',
            assigneeId,
            dueDate: t.dueDate || null,
            tags: t.tags || []
          })).unwrap();
          createdTaskCount++;
          recordAssignment(assigneeId);
        }

        const distText = Object.entries(assignedCounts)
          .map(([name, count]) => `${name} (${count})`)
          .join(', ');

        summary = `"${p.name}" projesi, ${Object.keys(moduleMap).length} modül, ${Object.keys(cycleMap).length} sprint ve ${createdTaskCount} görev oluşturuldu. Dağıtım: ${distText}.`;
      } else if (action.type === 'CREATE_TASKS') {
        const targetProjectId =
          (action.projectId && projects.some((p) => p.id === action.projectId) ? action.projectId : null) ||
          (selectedProjId !== 'all' ? selectedProjId : null) ||
          projects[0]?.id;

        if (!targetProjectId) {
          throw new Error('Görev oluşturmak için geçerli bir proje bulunamadı.');
        }

        const activeCycle = rawCycles.find((c) => c.projectId === targetProjectId && c.status === 'active');

        let count = 0;
        for (const t of action.tasks || []) {
          const assigneeId = pickAssignee(t.assigneeId, t.assigneeName);
          await dispatch(createWorkItem({
            title: t.title,
            desc: t.description || '',
            projectId: targetProjectId,
            cycleId: t.cycleId || action.cycleId || activeCycle?.id || null,
            priority: t.priority || 'MEDIUM',
            status: 'todo',
            assigneeId,
            dueDate: t.dueDate || null,
            tags: t.tags || []
          })).unwrap();
          count++;
          recordAssignment(assigneeId);
        }

        const distText = Object.entries(assignedCounts)
          .map(([name, c]) => `${name} (${c})`)
          .join(', ');

        summary = `${count} görev oluşturuldu ve ekibe dağıtıldı: ${distText}.`;
      } else if (action.type === 'REASSIGN_TASKS') {
        let updatedCount = 0;
        for (const u of action.updates || []) {
          const existing =
            rawWorkItems.find((w) => w.id === u.taskId) ||
            rawWorkItems.find((w) => u.taskTitle && w.title?.toLowerCase().includes(u.taskTitle.toLowerCase()));
          if (!existing) continue;

          const newAssigneeId = u.assigneeId || u.assigneeName ? pickAssignee(u.assigneeId, u.assigneeName) : existing.assigneeId;
          await dispatch(updateWorkItem({
            ...existing,
            assigneeId: newAssigneeId,
            priority: u.priority || existing.priority,
            status: u.status || existing.status
          })).unwrap();
          updatedCount++;
          recordAssignment(newAssigneeId);
        }

        if (updatedCount === 0) {
          throw new Error('Eşleşen açık görev bulunamadı.');
        }

        const distText = Object.entries(assignedCounts)
          .map(([name, c]) => `${name} (${c})`)
          .join(', ');
        summary = `${updatedCount} görev yeniden dağıtıldı: ${distText}.`;
      } else if (action.type === 'CREATE_DOC') {
        const targetProjectId =
          (action.projectId && projects.some((p) => p.id === action.projectId) ? action.projectId : null) ||
          (selectedProjId !== 'all' ? selectedProjId : null) ||
          projects[0]?.id ||
          null;

        await dispatch(createDocAsync({
          title: action.title || 'Teknik Doküman',
          content: action.content || '',
          projectId: targetProjectId
        })).unwrap();
        summary = `"${action.title}" dokümanı Bilgi Bankası'na kaydedildi.`;
      }

      // Refresh workspace slices so every page reflects changes immediately
      dispatch(fetchProjects());
      dispatch(fetchWorkItems());
      dispatch(fetchCycles());
      dispatch(fetchModules());
      dispatch(fetchDocs());

      setActionStates((prev) => ({
        ...prev,
        [msgKey]: { status: 'done', summary }
      }));
      setToast({ message: summary, type: 'success' });
    } catch (err) {
      const errMsg = err?.message || 'Aksiyon uygulanırken hata oluştu.';
      setActionStates((prev) => ({
        ...prev,
        [msgKey]: { status: 'error', summary: errMsg }
      }));
      setToast({ message: errMsg, type: 'error' });
    }
  }, [dispatch, buildAssigneePicker, assignableMembers, currentUser, projects, selectedProjId, rawCycles, rawWorkItems]);

  const handleSendPrompt = (promptValue) => {
    if (!promptValue.trim() || loading) return;

    // Predict the index/key of the AI response message for autonomous execution
    const visibleCountBefore = chatMessages.filter((m) => !m.isInitial).length;
    const expectedAiMsgKey = `msg-${visibleCountBefore + 1}`;

    dispatch(addLocalUserMessage({ text: promptValue }));
    dispatch(startAiStreamMessage());
    setLoading(true);

    const systemPrompt = buildAgentSystemPrompt({
      selectedProjId,
      projects,
      workItems,
      cycles: rawCycles,
      modules: rawModules,
      people
    });

    const messageHistory = chatMessages
      .filter((m) => !m.isInitial)
      .slice(-6)
      .map((msg) => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text
      }));

    const messages = [
      { role: 'system', content: systemPrompt },
      ...messageHistory,
      { role: 'user', content: promptValue }
    ];

    let accumulatedResponse = '';

    streamChatCompletion({
      messages,
      onChunk: (chunk) => {
        accumulatedResponse += chunk;
        const cleanText = accumulatedResponse
          .replace(/User Safety: safe\n*/gi, '')
          .replace(/Response Safety: safe\n*/gi, '');
        dispatch(updateCurrentAiMessageText(cleanText.trimStart() || '...'));
      },
      onDone: (finalRaw) => {
        setLoading(false);
        const finalCleanText = (finalRaw || accumulatedResponse)
          .replace(/User Safety: safe\n*/gi, '')
          .replace(/Response Safety: safe\n*/gi, '')
          .trimStart();

        const parsedAction = parseAgentAction(finalCleanText);

        dispatch(addAiInteractionAsync({
          userId: currentUser?.id,
          projectId: selectedProjId !== 'all' ? selectedProjId : projects[0]?.id || null,
          prompt: promptValue,
          response: finalCleanText,
          actionType: parsedAction?.type || 'chat',
          accepted: true,
          isStreaming: true
        }));

        if (autonomousMode && parsedAction) {
          executeAgentAction(parsedAction, expectedAiMsgKey);
        }
      },
      onError: (friendlyError) => {
        setLoading(false);
        dispatch(updateCurrentAiMessageText(`⚠️ ${friendlyError}`));
        setToast({ message: friendlyError, type: 'error' });
      }
    });
  };

  return (
    <div className="space-y-4 text-left">
      {toast.message && (
        <div
          className={`fixed bottom-5 right-5 z-50 max-w-md px-4 py-2.5 rounded-lg shadow-lg text-xs font-medium text-white ${
            toast.type === 'error' ? 'bg-rose-600' : 'bg-slate-900 dark:bg-emerald-600'
          }`}
        >
          {toast.message}
        </div>
      )}

      <AiChatInterface
        messages={chatMessages}
        onSend={handleSendPrompt}
        loading={loading}
        promptHistory={promptHistory}
        projects={projects}
        people={people}
        selectedProjId={selectedProjId}
        onSelectProjId={setSelectedProjId}
        autonomousMode={autonomousMode}
        onToggleAutonomousMode={() => setAutonomousMode((v) => !v)}
        actionStates={actionStates}
        onExecuteAction={executeAgentAction}
        onClearHistory={() => {
          dispatch(clearChatHistory());
          setActionStates({});
        }}
        onLoadHistory={(item) => {
          dispatch(loadHistoryInteraction(item));
          setActionStates({});
        }}
        initialPrompt={initialPrompt}
      />
    </div>
  );
}
