import { useState, useRef, useEffect } from 'react';
import { getTriggerLabel, getActionLabel } from '../utils/automationUtils';

export const useAutomationSimulator = ({ triggerToast }) => {
  const [simulationLogs, setSimulationLogs] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [triggerResult, setTriggerResult] = useState('Bekliyor');
  const [conditionResult, setConditionResult] = useState('Bekliyor');
  const [actionResult, setActionResult] = useState('Bekliyor');
  const [executionStatus, setExecutionStatus] = useState('Hazır');

  const consoleEndRef = useRef(null);

  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [simulationLogs]);

  const addLog = (message, type = 'info') => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setSimulationLogs((prev) => [...prev, { time, message, type }]);
  };

  const runTestSimulation = ({ selectedRuleForTest, selectedWorkItem }) => {
    if (!selectedRuleForTest || !selectedWorkItem) {
      if (triggerToast) triggerToast('Lütfen test edilecek bir kural ve görev seçin.', 'warning');
      return;
    }

    setIsSimulating(true);
    setSimulationLogs([]);
    setTriggerResult('Değerlendiriliyor...');
    setConditionResult('Değerlendiriliyor...');
    setActionResult('Değerlendiriliyor...');
    setExecutionStatus('Çalışıyor...');

    addLog(`>>> SIMÜLASYON BAŞLATILDI: "${selectedRuleForTest.title}"`, 'info');

    setTimeout(() => {
      addLog(`[TETİKLEYİCİ] Olay algılandı: "${getTriggerLabel(selectedRuleForTest.trigger)}"`, 'process');

      let triggerOk = false;
      let triggerMsg = "";

      if (selectedRuleForTest.trigger === 'due_date_approaching') {
        triggerOk = !!selectedWorkItem.dueDate;
        triggerMsg = triggerOk ? "Görev bitiş tarihi mevcut." : "Görevde bitiş tarihi tanımlanmamış!";
      } else if (selectedRuleForTest.trigger === 'item_stale') {
        triggerOk = !!selectedWorkItem.lastUpdated;
        triggerMsg = triggerOk ? "Görev son güncelleme bilgisi mevcut." : "Görev son güncelleme bilgisi bulunamadı!";
      } else if (selectedRuleForTest.trigger === 'state_changed') {
        triggerOk = !!selectedWorkItem.status;
        triggerMsg = triggerOk ? "Görev durum bilgisi mevcut." : "Görev durum bilgisi bulunamadı!";
      } else {
        triggerOk = true;
        triggerMsg = "Tetikleyici olay algılandı.";
      }

      if (triggerOk) {
        setTriggerResult('✔ Tetikleyici Sağlandı');
        addLog(`[TETİKLEYİCİ BAŞARILI] ${triggerMsg}`, 'success');
      } else {
        setTriggerResult('✖ Tetikleyici Sağlanamadı');
        setConditionResult('✖ Atlandı');
        setActionResult('✖ Atlandı');
        setExecutionStatus('✖ Koşul Sağlanamadı');
        addLog(`[TETİKLEYİCİ BAŞARISIZ] ${triggerMsg}`, 'warning');
        setIsSimulating(false);
        if (triggerToast) triggerToast('Tetikleyici koşulu sağlanamadı.', 'warning');
        return;
      }

      setTimeout(() => {
        addLog(`[VERİ OKUMA] Görev bilgileri okunuyor...`, 'process');
        addLog(`  > Başlık: "${selectedWorkItem.title}"`, 'info');
        addLog(`  > Durum: "${selectedWorkItem.status}"`, 'info');
        addLog(`  > Öncelik: "${selectedWorkItem.priority}"`, 'info');
        addLog(`  > Bitiş Tarihi: "${selectedWorkItem.dueDate || 'Belirtilmemiş'}"`, 'info');
        addLog(`  > Son Güncelleme: "${selectedWorkItem.lastUpdated || 'Belirtilmemiş'}"`, 'info');

        let conditionOk = false;
        let reasons = [];
        const referenceDate = new Date('2026-07-10');

        const priorityUpper = selectedWorkItem.priority ? selectedWorkItem.priority.toUpperCase() : 'MEDIUM';
        const statusVal = selectedWorkItem.status;

        const triggerType = selectedRuleForTest.trigger;
        const conditions = selectedRuleForTest.conditions || {};

        let triggerMatched = false;
        if (triggerType === 'due_date_approaching') {
          let daysDiff = 999;
          if (selectedWorkItem.dueDate) {
            const dueDate = new Date(selectedWorkItem.dueDate);
            const timeDiff = dueDate.getTime() - referenceDate.getTime();
            daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
          }
          triggerMatched = daysDiff >= 0 && daysDiff <= 2;
          reasons.push(`Bitiş tarihi yaklaşıyor mu (<=2 gün): ${triggerMatched ? 'Evet' : 'Hayır'}`);
        } else if (triggerType === 'item_stale') {
          let daysDiff = 0;
          if (selectedWorkItem.updatedAt || selectedWorkItem.lastUpdated) {
            const lastUpdated = new Date(selectedWorkItem.updatedAt || selectedWorkItem.lastUpdated);
            const timeDiff = referenceDate.getTime() - lastUpdated.getTime();
            daysDiff = Math.floor(timeDiff / (1000 * 3600 * 24));
          }
          triggerMatched = daysDiff > 5;
          reasons.push(`Görev hareketsiz mi (>5 gün): ${triggerMatched ? 'Evet' : 'Hayır'}`);
        } else if (triggerType === 'state_changed') {
          triggerMatched = true; // For simulation, assume state just changed to current state
          reasons.push(`Durum değişikliği algılandı (Simüle edildi).`);
        } else {
          triggerMatched = true;
        }

        let conditionMatched = true;
        if (conditions.high_priority_only) {
          const isHigh = priorityUpper === 'HIGH';
          conditionMatched = conditionMatched && isHigh;
          reasons.push(`Öncelik Yüksek mi: ${isHigh ? 'Evet' : 'Hayır'}`);
        }
        if (conditions.in_progress_only) {
          const isProg = statusVal === 'in_progress';
          conditionMatched = conditionMatched && isProg;
          reasons.push(`Durum Devam Ediyor mu: ${isProg ? 'Evet' : 'Hayır'}`);
        }
        if (conditions.status_done) {
          const isDone = statusVal === 'done';
          conditionMatched = conditionMatched && isDone;
          reasons.push(`Durum Tamamlandı mı: ${isDone ? 'Evet' : 'Hayır'}`);
        }
        if (conditions.status_todo) {
          const isTodo = statusVal === 'todo';
          conditionMatched = conditionMatched && isTodo;
          reasons.push(`Durum Yapılacak mı: ${isTodo ? 'Evet' : 'Hayır'}`);
        }

        conditionOk = triggerMatched && conditionMatched;

        reasons.forEach((r) => addLog(`[KOŞUL DEĞERLENDİRME] ${r}`, 'info'));

        if (conditionOk) {
          setConditionResult('✔ Koşul Sağlandı');
          addLog(`[KOŞUL BAŞARILI] Tüm kural koşulları sağlandı.`, 'success');
        } else {
          setConditionResult('✖ Koşul Sağlanamadı');
          setActionResult('✖ Atlandı');
          setExecutionStatus('✖ Koşul Sağlanamadı');
          addLog(`[KOŞUL BAŞARISIZ] Kural koşulları karşılanmadı!`, 'warning');
          setIsSimulating(false);
          if (triggerToast) triggerToast('Otomasyon koşulları sağlanamadı.', 'warning');
          return;
        }

        setTimeout(() => {
          addLog(`[EYLEM YÜRÜTÜLÜYOR] Eylem tipi çözümlendi: "${getActionLabel(selectedRuleForTest.action?.type || selectedRuleForTest.action, selectedRuleForTest)}"`, 'process');

          let actionMsg = "";
          if (selectedRuleForTest.id === 'auto-p2-1') {
            actionMsg = `Project Manager (PM) için e-posta ve push bildirimi kuyruğa eklendi.`;
          } else if (selectedRuleForTest.id === 'auto-p2-2') {
            actionMsg = `Göreve "STALE" etiketi iliştirildi ve PM'e Slack kanalı üzerinden bildirim tetiklendi.`;
          } else if (selectedRuleForTest.id === 'auto-p2-3') {
            actionMsg = `Yönetici inceleme ataması yapıldı, görev altına yorum yazıldı: "Review bekleniyor."`;
          } else if (selectedRuleForTest.id === 'auto-p3-1') {
            actionMsg = `Görevin atanan kişisine ve PM'e acil teslim uyarısı iletildi.`;
          } else if (selectedRuleForTest.id === 'auto-p3-2') {
            actionMsg = `Göreve "STALE" etiketi basıldı, PM'e bildirim atıldı, yorum eklendi: "Görev gecikmiştir."`;
          } else if (selectedRuleForTest.id === 'auto-p3-3') {
            actionMsg = `Göreve "Review" etiketi iliştirildi, yorum yazıldı: "Tasarım tamamlandı. Geliştirmeye geçilebilir."`;
          } else if (selectedRuleForTest.id === 'auto-p4-1') {
            actionMsg = `Göreve "QA Review" etiketi iliştirildi, PM'e raporlandı ve yorum girildi: "Görev tamamlandı. QA doğrulaması bekleniyor."`;
          } else if (selectedRuleForTest.id === 'auto-p4-2') {
            actionMsg = `Göreve "Release Ready" etiketi eklendi ve sürüm yöneticisine bildirim gönderildi.`;
          } else if (selectedRuleForTest.id === 'auto-p4-3') {
            actionMsg = `Göreve "Documentation Required" etiketi atandı, yorum yazıldı: "Lütfen kullanıcı dokümantasyonunu güncelleyin."`;
          } else {
            actionMsg = `Belirlenen otomasyon eylemleri simüle edildi.`;
          }

          setActionResult('✔ Eylemler Simüle Edildi');
          addLog(`[EYLEM BAŞARILI] ${actionMsg}`, 'success');

          setTimeout(() => {
            addLog(`>>> SIMÜLASYON BAŞARIYLA TAMAMLANDI.`, 'success');
            setExecutionStatus('✔ Otomasyon başarıyla yürütüldü');
            setIsSimulating(false);
            if (triggerToast) triggerToast(`"${selectedRuleForTest.title}" simülasyonu başarıyla tamamlandı.`, 'success');
          }, 800);
        }, 1200);
      }, 1200);
    }, 800);
  };

  return {
    simulationLogs,
    isSimulating,
    triggerResult,
    conditionResult,
    actionResult,
    executionStatus,
    consoleEndRef,
    runTestSimulation,
    setTriggerResult,
    setConditionResult,
    setActionResult,
    setExecutionStatus
  };
};
