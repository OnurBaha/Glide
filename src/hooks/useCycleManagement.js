import { useState, useMemo, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { createCycle, updateCycle, deleteCycle } from '../store/slices/cyclesSlice';

export function useCycleManagement(cycles = [], selectedProjectId) {
  const dispatch = useDispatch();

  const [selectedCycleId, setSelectedCycleId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredCycles = useMemo(() => {
    return cycles.filter((c) => {
      if (selectedProjectId && c.projectId !== selectedProjectId) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const nameMatch = c.name?.toLowerCase().includes(q);
        const descMatch = c.description?.toLowerCase().includes(q);
        if (!nameMatch && !descMatch) return false;
      }
      return true;
    });
  }, [cycles, selectedProjectId, statusFilter, searchQuery]);

  const activeCycle = useMemo(() => {
    if (selectedCycleId) {
      return cycles.find((c) => c.id === selectedCycleId) || filteredCycles[0] || null;
    }
    return filteredCycles[0] || null;
  }, [cycles, selectedCycleId, filteredCycles]);

  const handleCreateCycle = useCallback(async (data) => {
    try {
      const res = await dispatch(createCycle(data)).unwrap();
      setSelectedCycleId(res.id);
      return res;
    } catch (err) {
      console.error('Failed to create cycle:', err);
    }
  }, [dispatch]);

  const handleUpdateCycle = useCallback(async (data) => {
    try {
      await dispatch(updateCycle(data)).unwrap();
    } catch (err) {
      console.error('Failed to update cycle:', err);
    }
  }, [dispatch]);

  const handleDeleteCycle = useCallback(async (id) => {
    try {
      await dispatch(deleteCycle(id)).unwrap();
      if (selectedCycleId === id) {
        setSelectedCycleId('');
      }
    } catch (err) {
      console.error('Failed to delete cycle:', err);
    }
  }, [dispatch, selectedCycleId]);

  return {
    selectedCycleId,
    setSelectedCycleId,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    filteredCycles,
    activeCycle,
    handleCreateCycle,
    handleUpdateCycle,
    handleDeleteCycle
  };
}
