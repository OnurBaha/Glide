import { useState, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { createWorkItem } from '../store/slices/workItemsSlice';
import { createProject } from '../store/slices/projectsSlice';
import { createModule } from '../store/slices/modulesSlice';

export function useAiChatUI() {
  const dispatch = useDispatch();

  const [actedMessages, setActedMessages] = useState({});
  const [toast, setToast] = useState({ message: '', type: '' });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: '', type: '' }), 3500);
  }, []);

  const handleApproveTask = useCallback(async (task, msgId, selectedProjId) => {
    try {
      await dispatch(createWorkItem({
        title: task.title,
        description: task.desc || '',
        projectId: task.projectId || selectedProjId || 'proj-1',
        assigneeId: task.assigneeId || 'usr-1',
        priority: task.priority || 'MEDIUM',
        status: 'todo',
        type: 'feature',
        points: task.points || 3
      })).unwrap();

      setActedMessages((prev) => ({ ...prev, [msgId]: true }));
      showToast('Görev başarıyla projeye eklendi!', 'success');
    } catch (err) {
      showToast('Görev eklenirken hata oluştu', 'error');
    }
  }, [dispatch, showToast]);

  const handleApprovePlan = useCallback(async (plan, msgId) => {
    try {
      const projRes = await dispatch(createProject({
        name: plan.projectName || 'Yeni AI Projesi',
        description: plan.description || 'AI tarafından otomatik kurgulanan proje.',
        status: 'active',
        health: 'on_track'
      })).unwrap();

      const newProjId = projRes.id;

      if (plan.modules && Array.isArray(plan.modules)) {
        for (const mod of plan.modules) {
          await dispatch(createModule({
            name: typeof mod === 'string' ? mod : mod.name || mod.title,
            projectId: newProjId,
            status: 'in_progress'
          }));
        }
      }

      if (plan.tasks && Array.isArray(plan.tasks)) {
        for (const t of plan.tasks) {
          await dispatch(createWorkItem({
            title: t.title,
            description: t.desc || '',
            projectId: newProjId,
            priority: t.priority || 'MEDIUM',
            status: 'todo',
            type: 'feature',
            points: t.points || 2
          }));
        }
      }

      setActedMessages((prev) => ({ ...prev, [msgId]: true }));
      showToast(`"${plan.projectName}" projesi ve modülleri başarıyla oluşturuldu!`, 'success');
    } catch (err) {
      showToast('Proje kurgulanırken hata oluştu', 'error');
    }
  }, [dispatch, showToast]);

  return {
    actedMessages,
    toast,
    showToast,
    handleApproveTask,
    handleApprovePlan
  };
}
