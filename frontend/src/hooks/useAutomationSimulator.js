import { useState, useCallback, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { toggleAutomationActive, deleteAutomationRule } from '../store/slices/automationsSlice';

export function useAutomationSimulator({ triggerToast } = {}) {
  const dispatch = useDispatch();
  const consoleEndRef = useRef(null);

  const [simulationLogs, setSimulationLogs] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedRuleId, setSelectedRuleId] = useState(null);
  const [triggerResult, setTriggerResult] = useState('Bekliyor');
  const [conditionResult, setConditionResult] = useState('Bekliyor');
  const [actionResult, setActionResult] = useState('Bekliyor');
  const [executionStatus, setExecutionStatus] = useState('Hazır');

  const nowTime = () =>
    new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const appendLog = useCallback((message, type = 'info') => {
    setSimulationLogs((prev) => [...prev, { time: nowTime(), message, type }]);
  }, []);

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

  const runTestSimulation = useCallback(({ selectedRuleForTest, selectedWorkItem } = {}) => {
    if (!selectedRuleForTest) return;

    setIsSimulating(true);
    setTriggerResult('Kontrol ediliyor...');
    setConditionResult('Bekliyor');
    setActionResult('Bekliyor');
    setExecutionStatus('Çalışıyor...');

    appendLog(`Simülasyon başlatıldı: "${selectedRuleForTest.title}"`, 'process');
    if (selectedWorkItem) {
      appendLog(`Hedef görev yüklendi: ${selectedWorkItem.title} [${selectedWorkItem.priority || 'MEDIUM'}]`, 'info');
    }

    setTimeout(() => {
      if (!selectedRuleForTest.active) {
        setTriggerResult('✖ Kural Pasif');
        setConditionResult('Atlandı');
        setActionResult('Atlandı');
        setExecutionStatus('✖ Durduruldu');
        appendLog('Kural şu an devre dışı olduğu için tetikleyici atlandı.', 'warning');
        setIsSimulating(false);
        return;
      }

      setTriggerResult('✔ Tetiklendi');
      appendLog(`Tetikleyici eşleşti (${selectedRuleForTest.trigger || 'event'})`, 'success');

      setTimeout(() => {
        setConditionResult('✔ Koşul Sağlandı');
        appendLog('Kural koşulları doğrulandı.', 'success');

        setTimeout(() => {
          setActionResult('✔ Eylem Yürütüldü');
          setExecutionStatus('✔ Tamamlandı');
          appendLog('Eylem simülasyonu başarıyla tamamlandı.', 'success');
          setIsSimulating(false);
          if (triggerToast) {
            triggerToast(`"${selectedRuleForTest.title}" simülasyonu başarıyla tamamlandı.`, 'success');
          }
        }, 350);
      }, 350);
    }, 350);
  }, [appendLog, triggerToast]);

  const clearLogs = useCallback(() => {
    setSimulationLogs([]);
  }, []);

  return {
    simulationLogs,
    setSimulationLogs,
    isSimulating,
    selectedRuleId,
    setSelectedRuleId,
    triggerResult,
    setTriggerResult,
    conditionResult,
    setConditionResult,
    actionResult,
    setActionResult,
    executionStatus,
    setExecutionStatus,
    consoleEndRef,
    handleToggleRule,
    handleDeleteRule,
    runSimulation: (rule) => runTestSimulation({ selectedRuleForTest: rule }),
    runTestSimulation,
    clearLogs
  };
}
