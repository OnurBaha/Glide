import { useState, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { toggleAutomationActive, deleteAutomationRule } from '../store/slices/automationsSlice';

export function useAutomationSimulator(automations = []) {
  const dispatch = useDispatch();

  const [simulationLogs, setSimulationLogs] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedRuleId, setSelectedRuleId] = useState(null);

  const handleToggleRule = useCallback(async (id, currentActive) => {
    try {
      await dispatch(toggleAutomationActive({ id, active: !currentActive })).unwrap();
    } catch (err) {
      console.error('Failed to toggle automation rule:', err);
    }
  }, [dispatch]);

  const handleDeleteRule = useCallback(async (id) => {
    try {
      await dispatch(deleteAutomationRule(id)).unwrap();
    } catch (err) {
      console.error('Failed to delete automation rule:', err);
    }
  }, [dispatch]);

  const runSimulation = useCallback((rule) => {
    setIsSimulating(true);
    const newLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString('tr-TR'),
      ruleName: rule?.name || 'Tetiklenen Kural',
      status: 'success',
      details: 'Kural koşulları doğrulandı ve eylem başarıyla yürütüldü.'
    };

    setTimeout(() => {
      setSimulationLogs((prev) => [newLog, ...prev]);
      setIsSimulating(false);
    }, 800);
  }, []);

  const clearLogs = useCallback(() => {
    setSimulationLogs([]);
  }, []);

  return {
    simulationLogs,
    isSimulating,
    selectedRuleId,
    setSelectedRuleId,
    handleToggleRule,
    handleDeleteRule,
    runSimulation,
    clearLogs
  };
}
