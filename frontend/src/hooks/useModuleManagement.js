import { useState, useMemo, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { createModule, updateModule, deleteModule } from '../store/slices/modulesSlice';

export function useModuleManagement(modules = [], selectedProjectId) {
  const dispatch = useDispatch();

  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredModules = useMemo(() => {
    return modules.filter((m) => {
      if (selectedProjectId && m.projectId !== selectedProjectId) return false;
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const nameMatch = m.name?.toLowerCase().includes(q);
        const descMatch = m.description?.toLowerCase().includes(q);
        if (!nameMatch && !descMatch) return false;
      }
      return true;
    });
  }, [modules, selectedProjectId, statusFilter, searchQuery]);

  const activeModule = useMemo(() => {
    if (selectedModuleId) {
      return modules.find((m) => m.id === selectedModuleId) || filteredModules[0] || null;
    }
    return filteredModules[0] || null;
  }, [modules, selectedModuleId, filteredModules]);

  const handleCreateModule = useCallback(async (data) => {
    try {
      const res = await dispatch(createModule(data)).unwrap();
      setSelectedModuleId(res.id);
      return res;
    } catch (err) {
      console.error('Failed to create module:', err);
    }
  }, [dispatch]);

  const handleUpdateModule = useCallback(async (data) => {
    try {
      await dispatch(updateModule(data)).unwrap();
    } catch (err) {
      console.error('Failed to update module:', err);
    }
  }, [dispatch]);

  const handleDeleteModule = useCallback(async (id) => {
    try {
      await dispatch(deleteModule(id)).unwrap();
      if (selectedModuleId === id) {
        setSelectedModuleId('');
      }
    } catch (err) {
      console.error('Failed to delete module:', err);
    }
  }, [dispatch, selectedModuleId]);

  return {
    selectedModuleId,
    setSelectedModuleId,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    filteredModules,
    activeModule,
    handleCreateModule,
    handleUpdateModule,
    handleDeleteModule
  };
}
