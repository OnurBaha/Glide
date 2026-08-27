import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Zap,
  Plus,
  Sparkles,
  Calendar,
  Search,
  Download
} from 'lucide-react';
import {
  addAutomation,
  toggleAutomationActive,
  deleteAutomationRule
} from
  '../../store/slices/automationsSlice';

import AutomationList from '../../components/automations/AutomationList';
import AutomationSimulator from '../../components/automations/AutomationSimulator';
import CreateAutomationForm from '../../components/automations/CreateAutomationForm';
import { useAutomationActions } from '../../hooks/useAutomationActions';
import { useAutomationSimulator } from '../../hooks/useAutomationSimulator';
import { triggersList, actionsList, getConditionsForTrigger } from '../../utils/automationConfig';
import { getTriggerLabel, getConditionLabel, getActionLabel, getActionIcon } from '../../utils/automationUtils';

export default function AutomationsView() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const automations = useSelector((state) => state.automations.list);
  const people = useSelector((state) => state.people.list);
  const rawProjects = useSelector((state) => state.projects.list);
  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);
  const workItems = useSelector((state) => state.workItems.list);
  const requests = useSelector((state) => state.requests.list) || [];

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
  const [toastMessage, setToastMessage] = useState(null);

  const triggerToast = (msg, type = 'success') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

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

  const filteredAutomations = automations.filter((a) => a.projectId === selectedProjectId);



  useEffect(() => {
    setSelectedTargetItemId('');
  }, [selectedRuleForTest, selectedProjectId]);

  useEffect(() => {
    if (projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  useEffect(() => {
    const projectRules = automations.filter((a) => a.projectId === selectedProjectId);
    if (projectRules.length > 0) {
      setSelectedRuleForTest(projectRules[0]);
    } else {
      setSelectedRuleForTest(null);
    }
  }, [selectedProjectId, automations]);

  useEffect(() => {
    const projectTasks = workItems.filter((w) => w.projectId === selectedProjectId);
    if (projectTasks.length > 0) {
      setSelectedWorkItem(projectTasks[0]);
    } else {
      setSelectedWorkItem(null);
    }
  }, [selectedProjectId, workItems]);

  useEffect(() => {
    setTriggerResult('Bekliyor');
    setConditionResult('Bekliyor');
    setActionResult('Bekliyor');
    setExecutionStatus('Hazır');
  }, [selectedRuleForTest, selectedWorkItem]);

  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [simulationLogs]);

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
      triggerToast(`"${rule.title}" kuralı başarıyla silindi.`, 'success');
    }
  };

  const handleSaveRule = () => {
    let errors = {};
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
      id: `rule-${Date.now()}`,
      projectId: selectedProjectId,
      title: ruleTitle.trim(),
      trigger: selectedTrigger,
      conditions: {
        [selectedCondition]: true
      },
      action: {
        type: selectedAction,
        params: finalActionParams
      },
      active: true
    }));

    triggerToast(`"${ruleTitle.trim()}" kuralı başarıyla oluşturuldu.`, 'success');

    setRuleTitle('');
    setSelectedTrigger('');
    setSelectedCondition('');
    setSelectedAction('');
    setFormErrors({});
    setCurrentStep(1);
    setIsCreating(false);
  };



  const handleMyTasksToday = () => {
    if (currentUser) {
      navigate(`/is-ogeleri?assignee=${currentUser.id}`);
    } else {
      navigate('/is-ogeleri');
    }
  };



  return (
    <div className="view-container relative pb-10">

      <div className="flex justify-between items-center mb-6">
        <div className="text-left">
          <h2 className="text-xl font-bold text-brand-blue flex items-center gap-2">
            <Zap size={20} className="text-brand-teal fill-brand-teal/10" />
            <span>Süreç Otomasyon Motoru</span>
          </h2>
          <p className="text-xs text-slate-400">
            Seçili Proje: <span className="font-bold text-brand-teal">{projects.find((p) => p.id === selectedProjectId)?.name || 'Proje Seçilmedi'}</span>
          </p>
        </div>

        {!isCreating &&
          <button
            onClick={() => {
              setIsCreating(true);
              setCurrentStep(1);
            }}
            className="premium-btn text-xs py-2 shadow-sm">

            <Plus size={14} />
            <span>Yeni Kural Oluştur</span>
          </button>
        }
      </div>

      {!isCreating ?

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          <div className="lg:col-span-3 flex flex-col gap-4">

            <div className="flex flex-col gap-3">
              <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-left">
                <h3 className="text-xs font-bold text-brand-blue uppercase tracking-wider mb-1">PROJELER</h3>
                <p className="text-[10px] text-slate-400 font-light font-mono">Bugün: 10 Temmuz 2026</p>
              </div>

              <div className="flex flex-col gap-2">
                {projects.map((proj) => {
                  const isSelected = selectedProjectId === proj.id;
                  const projectRulesCount = automations.filter((a) => a.projectId === proj.id).length;

                  return (
                    <div
                      key={proj.id}
                      onClick={() => setSelectedProjectId(proj.id)}
                      className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer text-left relative flex flex-col gap-1.5 ${isSelected ?
                        'bg-slate-50 border-brand-teal shadow-xs' :
                        'bg-white border-slate-100 hover:border-slate-200'}`
                      }>

                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold text-white"
                            style={{ backgroundColor: proj.color || '#3b82f6' }}>

                            {proj.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-xs font-bold text-slate-700 truncate max-w-[120px]">{proj.name}</span>
                        </div>
                        <span className="bg-slate-100 text-slate-500 text-[8px] font-bold px-1.5 py-0.5 rounded-full">
                          {projectRulesCount} Kural
                        </span>
                      </div>
                    </div>);

                })}
              </div>
            </div>

            <div className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm text-left flex flex-col gap-3">
              <div>
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Sparkles size={13} className="text-amber-500 fill-amber-500/10" />
                  <span>Hızlı Kısayollar</span>
                </h3>
                <p className="text-[10px] text-slate-400 font-light">Rol bazlı panel hızlı kısayol butonları.</p>
              </div>

              <div className="flex flex-col gap-2.5 mt-1">
                <button
                  onClick={handleFreezeOverdue}
                  className="w-full text-left py-3 px-4 rounded-xl border-none text-white bg-gradient-to-r from-rose-500 to-rose-400 hover:from-rose-600 hover:to-rose-500 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-xs font-semibold transition-all flex items-center justify-between cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Calendar size={15} className="opacity-90" />
                    <span>[Admin] Geciken İşleri Dondur</span>
                  </div>
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                    <span className="text-[10px] font-bold">&gt;</span>
                  </div>
                </button>

                <button
                  onClick={handleGenerateAIReport}
                  className="w-full text-left py-3 px-4 rounded-xl border-none text-white bg-gradient-to-r from-amber-500 to-orange-400 hover:from-amber-600 hover:to-orange-500 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-xs font-semibold transition-all flex items-center justify-between cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Sparkles size={15} className="opacity-90" />
                    <span>[PM] AI Durum Raporu Üret</span>
                  </div>
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                    <span className="text-[10px] font-bold">&gt;</span>
                  </div>
                </button>

                <button
                  onClick={handleMyTasksToday}
                  className="w-full text-left py-3 px-4 rounded-xl border-none text-white bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-xs font-semibold transition-all flex items-center justify-between cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Search size={15} className="opacity-90" />
                    <span>[Member] Bugün Ne İşim Var?</span>
                  </div>
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                    <span className="text-[10px] font-bold">&gt;</span>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <AutomationList
              automations={filteredAutomations}
              selectedRuleForTest={selectedRuleForTest}
              onSelectRuleForTest={setSelectedRuleForTest}
              onToggleActive={handleToggleActive}
              onDeleteRule={handleDeleteRule}
              getTriggerLabel={getTriggerLabel}
              getConditionLabel={getConditionLabel}
              getActionLabel={getActionLabel}
              getActionIcon={getActionIcon} />

          </div>

          <div className="lg:col-span-4">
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
              setSelectedTargetItemId={setSelectedTargetItemId} />

          </div>
        </div> :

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
          onSaveRule={handleSaveRule} />

      }

      {showPdfModal && pdfBlobUrl &&
        <>
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] transition-opacity duration-300" onClick={() => setShowPdfModal(false)} />
          <div className="fixed inset-x-4 top-[10%] bottom-[10%] md:inset-x-20 md:top-[8%] md:bottom-[8%] lg:inset-x-40 bg-white rounded-3xl shadow-2xl z-[101] flex flex-col justify-between overflow-hidden animate-in zoom-in-95 duration-200">

            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="text-left">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <FileText className="text-brand-teal" size={18} />
                  <span>AI Durum Raporu (PDF Önizleme)</span>
                </h3>
                <p className="text-[10px] text-slate-400 font-light">Proje durum analizi ve geciken işler listesi.</p>
              </div>
              <button
                onClick={() => setShowPdfModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer border-none">

                <X size={16} />
              </button>
            </div>

            <div className="flex-1 bg-slate-100 p-4">
              <iframe
                src={pdfBlobUrl}
                className="w-full h-full border-none rounded-2xl shadow-sm"
                title="AI Rapor PDF" />

            </div>

            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50/50">
              <button
                onClick={() => setShowPdfModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold transition-all cursor-pointer bg-white">

                Kapat
              </button>
              <a
                href={pdfBlobUrl}
                download="ai-durum-raporu.pdf"
                className="px-4 py-2 rounded-xl bg-brand-teal hover:bg-brand-teal/95 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm">

                <Download size={13} />
                <span>PDF İndir</span>
              </a>
            </div>
          </div>
        </>
      }
    </div>);

}