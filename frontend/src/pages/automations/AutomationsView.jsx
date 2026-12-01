import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Sparkles,
  Calendar,
  Search,
  Download,
  FileText,
  X,
  ArrowRight
} from 'lucide-react';
import {
  fetchAutomations,
  addAutomation,
  toggleAutomationActive,
  deleteAutomationRule
} from '../../store/slices/automationsSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { fetchWorkItems } from '../../store/slices/workItemsSlice';
import { fetchPeople } from '../../store/slices/peopleSlice';

import AutomationList from '../../components/automations/AutomationList';
import AutomationSimulator from '../../components/automations/AutomationSimulator';
import CreateAutomationForm from '../../components/automations/CreateAutomationForm';
import { useToast } from '../../contexts/ToastContext';
import { useAutomationActions } from '../../hooks/useAutomationActions';
import { useAutomationSimulator } from '../../hooks/useAutomationSimulator';
import { triggersList, actionsList, getConditionsForTrigger } from '../../utils/automationConfig';
import { getTriggerLabel, getConditionLabel, getActionLabel, getActionIcon } from '../../utils/automationUtils';

export default function AutomationsView() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast: triggerToast } = useToast();

  useEffect(() => {
    dispatch(fetchAutomations());
    dispatch(fetchProjects());
    dispatch(fetchWorkItems());
    dispatch(fetchPeople());
  }, [dispatch]);

  const automations = useSelector((state) => state.automations?.list || []);
  const people = useSelector((state) => state.people?.list || []);
  const rawProjects = useSelector((state) => state.projects?.list || []);
  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);
  const workItems = useSelector((state) => state.workItems?.list || []);
  const requests = useSelector((state) => state.requests?.list || []);

  const projects = useMemo(() => {
    return rawProjects.filter((p) => {
      if (activeRole === 'Admin') return true;
      return p.members?.includes(currentUser?.id) || p.ownerId === currentUser?.id;
    });
  }, [rawProjects, activeRole, currentUser]);

  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedTargetItemId, setSelectedTargetItemId] = useState('');
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [pdfBlobUrl, setPdfBlobUrl] = useState('');

  const { handleFreezeOverdue, handleGenerateAIReport } = useAutomationActions({
    workItems,
    selectedProjectId,
    projects,
    people,
    dispatch,
    triggerToast,
    setPdfBlobUrl,
    setShowPdfModal
  });

  const [isCreating, setIsCreating] = useState(false);
  const [selectedRuleForTest, setSelectedRuleForTest] = useState(null);

  const [ruleTitle, setRuleTitle] = useState('');
  const [selectedTrigger, setSelectedTrigger] = useState('');
  const [selectedCondition, setSelectedCondition] = useState('');
  const [selectedAction, setSelectedAction] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [currentStep, setCurrentStep] = useState(1);

  const [slackChannel, setSlackChannel] = useState('#yazilim-ekibi');
  const [assignedPmId, setAssignedPmId] = useState('');
  const [selectedWorkItem, setSelectedWorkItem] = useState(null);

  const {
    simulationLogs,
    setSimulationLogs,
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
  } = useAutomationSimulator({ triggerToast });

  const filteredAutomations = automations.filter((a) => !selectedProjectId || a.projectId === selectedProjectId);

  useEffect(() => {
    setSelectedTargetItemId('');
  }, [selectedRuleForTest, selectedProjectId]);

  useEffect(() => {
    if (projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  useEffect(() => {
    const projectRules = automations.filter((a) => !selectedProjectId || a.projectId === selectedProjectId);
    if (projectRules.length > 0) {
      setSelectedRuleForTest((prev) =>
        prev && projectRules.some((r) => r.id === prev.id) ? prev : projectRules[0]
      );
    } else {
      setSelectedRuleForTest(null);
    }
  }, [selectedProjectId, automations]);

  useEffect(() => {
    const projectTasks = workItems.filter((w) => w.projectId === selectedProjectId);
    setSelectedWorkItem(projectTasks[0] || null);
  }, [selectedProjectId, workItems]);

  useEffect(() => {
    setTriggerResult('Bekliyor');
    setConditionResult('Bekliyor');
    setActionResult('Bekliyor');
    setExecutionStatus('Hazır');
  }, [selectedRuleForTest, selectedWorkItem, setTriggerResult, setConditionResult, setActionResult, setExecutionStatus]);

  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [simulationLogs, consoleEndRef]);

  useEffect(() => {
    if (people && people.length > 0) {
      const pm = people.find((p) => p.role === 'Project Manager') || people[0];
      setAssignedPmId(pm.id);
    }
  }, [people]);

  const handleToggleActive = (id) => {
    const rule = automations.find((a) => a.id === id);
    if (rule) {
      const nextActiveState = !rule.active;
      dispatch(toggleAutomationActive({ id, active: nextActiveState }));
      triggerToast(
        `"${rule.title}" kuralı ${nextActiveState ? 'aktifleştirildi' : 'devre dışı bırakıldı'}.`,
        nextActiveState ? 'success' : 'info'
      );

      if (selectedRuleForTest && selectedRuleForTest.id === id) {
        setSelectedRuleForTest((prev) => ({ ...prev, active: nextActiveState }));
      }
    }
  };

  const handleDeleteRule = (id) => {
    const rule = automations.find((a) => a.id === id);
    dispatch(deleteAutomationRule(id));
    if (selectedRuleForTest && selectedRuleForTest.id === id) {
      setSelectedRuleForTest(null);
    }
    if (rule) {
      triggerToast(`"${rule.title}" kuralı silindi.`, 'success');
    }
  };

  const handleSaveRule = () => {
    const errors = {};
    if (!ruleTitle.trim()) errors.title = 'Kural adı boş bırakılamaz.';
    if (!selectedAction) errors.action = 'Bir aksiyon işlemi seçmelisiniz.';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    let finalActionParams = {};
    if (selectedAction === 'send_slack_notification') {
      finalActionParams = { channel: slackChannel };
    } else if (selectedAction === 'assign_to_pm') {
      const pm = people.find((p) => p.id === assignedPmId) || people[0];
      finalActionParams = { pmId: assignedPmId, pmName: pm?.name };
    }

    dispatch(addAutomation({
      projectId: selectedProjectId || projects[0]?.id,
      title: ruleTitle.trim(),
      trigger: selectedTrigger,
      conditions: { [selectedCondition]: true },
      action: { type: selectedAction, params: finalActionParams },
      active: true
    }));

    triggerToast(`"${ruleTitle.trim()}" kuralı oluşturuldu.`, 'success');

    setRuleTitle('');
    setSelectedTrigger('');
    setSelectedCondition('');
    setSelectedAction('');
    setFormErrors({});
    setCurrentStep(1);
    setIsCreating(false);
  };

  const handleMyTasksToday = () => {
    navigate('/is-ogeleri?filter=mine');
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
            Otomasyonlar
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Proje bazlı kural motoru, tetikleyici akışları ve canlı test simülatörü.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {!isCreating && (
            <>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="text-xs font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-[#11141c] border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 cursor-pointer"
              >
                {projects.map((proj) => (
                  <option key={proj.id} value={proj.id} className="dark:bg-slate-900">
                    {proj.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setIsCreating(true);
                  setCurrentStep(1);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer border-0"
              >
                <Plus size={14} />
                <span>Yeni Kural</span>
              </button>
            </>
          )}
        </div>
      </div>

      {!isCreating ? (
        <div className="space-y-6">
          {/* Quick Actions Horizontal Bar (flat, no neon gradients) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={handleFreezeOverdue}
              className="group flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#11141c] hover:border-rose-300 dark:hover:border-rose-500/40 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Calendar size={15} className="text-rose-500 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                    Geciken İşleri Dondur
                  </div>
                  <div className="text-[11px] text-slate-400">Admin kısayolu</div>
                </div>
              </div>
              <ArrowRight size={13} className="text-slate-300 group-hover:text-rose-500 transition-colors shrink-0" />
            </button>

            <button
              type="button"
              onClick={handleGenerateAIReport}
              className="group flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#11141c] hover:border-amber-300 dark:hover:border-amber-500/40 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Sparkles size={15} className="text-amber-500 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                    Durum Raporu Üret (PDF)
                  </div>
                  <div className="text-[11px] text-slate-400">PM kısayolu</div>
                </div>
              </div>
              <ArrowRight size={13} className="text-slate-300 group-hover:text-amber-500 transition-colors shrink-0" />
            </button>

            <button
              type="button"
              onClick={handleMyTasksToday}
              className="group flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#11141c] hover:border-indigo-300 dark:hover:border-indigo-500/40 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Search size={15} className="text-indigo-500 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                    Bana Atanan Görevler
                  </div>
                  <div className="text-[11px] text-slate-400">Hızlı filtre</div>
                </div>
              </div>
              <ArrowRight size={13} className="text-slate-300 group-hover:text-indigo-500 transition-colors shrink-0" />
            </button>
          </div>

          {/* Two-Column Rules + Simulator */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7">
              <AutomationList
                automations={filteredAutomations}
                selectedRuleForTest={selectedRuleForTest}
                onSelectRuleForTest={setSelectedRuleForTest}
                onToggleActive={handleToggleActive}
                onDeleteRule={handleDeleteRule}
                getTriggerLabel={getTriggerLabel}
                getConditionLabel={getConditionLabel}
                getActionLabel={getActionLabel}
                getActionIcon={getActionIcon}
              />
            </div>

            <div className="lg:col-span-5">
              <AutomationSimulator
                selectedRuleForTest={selectedRuleForTest}
                selectedWorkItem={selectedWorkItem}
                setSelectedWorkItem={setSelectedWorkItem}
                projectTasks={workItems.filter((w) => w.projectId === selectedProjectId)}
                triggerResult={triggerResult}
                conditionResult={conditionResult}
                actionResult={actionResult}
                executionStatus={executionStatus}
                isSimulating={isSimulating}
                simulationLogs={simulationLogs}
                consoleEndRef={consoleEndRef}
                onClearConsole={() => setSimulationLogs([])}
                onRunSimulation={() => runTestSimulation({ selectedRuleForTest, selectedWorkItem })}
                getTriggerLabel={getTriggerLabel}
                workItems={workItems.filter((w) => w.projectId === selectedProjectId)}
                requests={requests.filter((r) => r.projectId === selectedProjectId)}
                selectedTargetItemId={selectedTargetItemId}
                setSelectedTargetItemId={setSelectedTargetItemId}
              />
            </div>
          </div>
        </div>
      ) : (
        <CreateAutomationForm
          currentStep={currentStep}
          setCurrentStep={setCurrentStep}
          setIsCreating={setIsCreating}
          selectedTrigger={selectedTrigger}
          setSelectedTrigger={setSelectedTrigger}
          selectedCondition={selectedCondition}
          setSelectedCondition={setSelectedCondition}
          selectedAction={selectedAction}
          setSelectedAction={setSelectedAction}
          ruleTitle={ruleTitle}
          setRuleTitle={setRuleTitle}
          slackChannel={slackChannel}
          setSlackChannel={setSlackChannel}
          assignedPmId={assignedPmId}
          setAssignedPmId={setAssignedPmId}
          people={people}
          formErrors={formErrors}
          setFormErrors={setFormErrors}
          triggersList={triggersList}
          actionsList={actionsList}
          getConditionsForTrigger={getConditionsForTrigger}
          onSaveRule={handleSaveRule}
        />
      )}

      {showPdfModal && pdfBlobUrl && (
        <>
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] z-[100]"
            onClick={() => setShowPdfModal(false)}
          />
          <div className="fixed inset-x-4 top-[8%] bottom-[8%] md:inset-x-20 lg:inset-x-40 bg-white dark:bg-[#11141c] border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-[101] flex flex-col justify-between overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <FileText className="text-indigo-500" size={16} />
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  Durum Raporu (PDF Önizleme)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowPdfModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer border-0 bg-transparent"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 bg-slate-100 dark:bg-slate-950 p-3">
              <iframe src={pdfBlobUrl} className="w-full h-full border-0 rounded-lg" title="AI Rapor PDF" />
            </div>

            <div className="px-5 py-3 border-t border-slate-200/80 dark:border-slate-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPdfModal(false)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium cursor-pointer bg-transparent"
              >
                Kapat
              </button>
              <a
                href={pdfBlobUrl}
                download="durum-raporu.pdf"
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium inline-flex items-center gap-1.5"
              >
                <Download size={13} />
                <span>PDF İndir</span>
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
