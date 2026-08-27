import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { generateTaskBreakdown } from '../services/aiService';
import { createWorkItem } from '../store/slices/workItemsSlice';
import { createProject } from '../store/slices/projectsSlice';
import { createModule } from '../store/slices/modulesSlice';

export function useAiGenerators() {
  const dispatch = useDispatch();

  const generateAndCreateTasks = useCallback(async ({ prompt, selectedProjectId, projects, people }) => {
    try {
      const generated = await generateTaskBreakdown({ prompt, projects, people });
      if (!generated || !Array.isArray(generated)) return [];

      const createdTasks = [];
      for (const item of generated) {
        const res = await dispatch(createWorkItem({
          title: item.title,
          description: item.desc || '',
          projectId: item.projectId || selectedProjectId || projects[0]?.id || 'proj-1',
          assigneeId: item.assigneeId || people[0]?.id || 'usr-1',
          priority: item.priority || 'MEDIUM',
          status: 'todo',
          points: item.points || 2
        })).unwrap();
        createdTasks.push(res);
      }
      return createdTasks;
    } catch (err) {
      console.error('Failed to generate AI tasks:', err);
      throw err;
    }
  }, [dispatch]);

  const generateProjectStructure = useCallback(async ({ projectName, description, modules = [], tasks = [] }) => {
    try {
      const projRes = await dispatch(createProject({
        name: projectName || 'Yeni AI Projesi',
        description: description || 'AI tarafından kurgulanan proje.',
        status: 'active',
        health: 'on_track'
      })).unwrap();

      const newProjId = projRes.id;

      for (const mod of modules) {
        await dispatch(createModule({
          name: typeof mod === 'string' ? mod : mod.name || mod.title,
          projectId: newProjId,
          status: 'in_progress'
        }));
      }

      for (const task of tasks) {
        await dispatch(createWorkItem({
          title: task.title,
          description: task.desc || '',
          projectId: newProjId,
          priority: task.priority || 'MEDIUM',
          status: 'todo',
          points: task.points || 2
        }));
      }

      return projRes;
    } catch (err) {
      console.error('Failed to generate AI project structure:', err);
      throw err;
    }
  }, [dispatch]);

  return {
    generateAndCreateTasks,
    generateProjectStructure
  };
}
