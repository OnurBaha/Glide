import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Tag,
  GitPullRequest,
  Settings,
  FolderKanban,
  Cpu,
  CheckCircle2,
  Building
} from 'lucide-react';
import {
  addWorkflowState,
  removeWorkflowState,
  addLabel,
  removeLabel,
  updateApiKey,
  updateWorkspaceSettings,
  updateMockSettings,
  fetchSettings
} from '../../store/slices/settingsSlice';
import { updateProject, fetchProjects, deleteProject } from '../../store/slices/projectsSlice';

import WorkspaceSettingsTab from '../../components/settings/WorkspaceSettingsTab';
import ProjectSettingsTab from '../../components/settings/ProjectSettingsTab';
import WorkflowStatesTab from '../../components/settings/WorkflowStatesTab';
import LabelsTab from '../../components/settings/LabelsTab';
import ApiMockSettingsTab from '../../components/settings/ApiMockSettingsTab';
import ConfirmModal from '../../components/common/ConfirmModal';

export default function SettingsView() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchSettings());
    dispatch(fetchProjects());
  }, [dispatch]);

  const settings = useSelector((state) => state.settings);
  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);

  const rawProjects = useSelector((state) => state.projects.list);
  const projects = useMemo(() => {
    return rawProjects.filter(p => {
      if (activeRole === 'Admin') return true;
      return p.members?.includes(currentUser?.id) || p.ownerId === currentUser?.id;
    });
  }, [rawProjects, activeRole, currentUser]);

  const [activeTab, setActiveTab] = useState('workspace');

  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const triggerToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  };

  const [workspaceForm, setWorkspaceForm] = useState({
    workspaceName: settings.workspaceName || 'Plane Workspace',
    workspaceSlug: settings.workspaceSlug || 'plane-workspace',
    workspaceOrg: settings.workspaceOrg || 'Plane A.Ş.'
  });

  useEffect(() => {
    setWorkspaceForm({
      workspaceName: settings.workspaceName || 'Plane Workspace',
      workspaceSlug: settings.workspaceSlug || 'plane-workspace',
      workspaceOrg: settings.workspaceOrg || 'Plane A.Ş.'
    });
  }, [settings.workspaceName, settings.workspaceSlug, settings.workspaceOrg]);

  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [projectForm, setProjectForm] = useState({
    name: '',
    org: '',
    status: 'On Track',
    dueDate: '',
    desc: ''
  });

  const selectedProj = projects.find((p) => p.id === selectedProjectId);

  useEffect(() => {
    if (selectedProj) {
      setProjectForm({
        name: selectedProj.name || '',
        org: selectedProj.org || '',
        status: selectedProj.status || 'On Track',
        dueDate: selectedProj.dueDate || '',
        desc: selectedProj.desc || ''
      });
    } else {
      setProjectForm({
        name: '',
        org: '',
        status: 'On Track',
        dueDate: '',
        desc: ''
      });
    }
  }, [selectedProjectId, projects]);

  const [newStateName, setNewStateName] = useState('');
  const stateColors = [
    { name: 'Gri', class: 'bg-slate-100 text-slate-800 border-slate-200' },
    { name: 'Mavi', class: 'bg-blue-100 text-blue-800 border-blue-200' },
    { name: 'Yeşil', class: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    { name: 'Sarı', class: 'bg-amber-100 text-amber-800 border-amber-200' },
    { name: 'Kırmızı', class: 'bg-rose-100 text-rose-800 border-rose-200' },
    { name: 'Mor', class: 'bg-purple-100 text-purple-800 border-purple-200' },
    { name: 'Turkuaz', class: 'bg-cyan-100 text-cyan-800 border-cyan-200' }
  ];
  const [selectedStateColor, setSelectedStateColor] = useState(stateColors[0].class);

  const [newLabelName, setNewLabelName] = useState('');

  const [apiKeyInput, setApiKeyInput] = useState(settings.apiKey || '');
  const [showApiKey, setShowApiKey] = useState(false);

  const [mockForm, setMockForm] = useState({
    mockEnabled: settings.mockEnabled || false,
    mockDelay: settings.mockDelay || 300,
    mockUrl: settings.mockUrl || 'https://api.mock.glide.so/v1',
    mockWebhookUrl: settings.mockWebhookUrl || 'https://webhooks.mock.glide.so/receive'
  });

  useEffect(() => {
    setMockForm({
      mockEnabled: settings.mockEnabled || false,
      mockDelay: settings.mockDelay || 300,
      mockUrl: settings.mockUrl || 'https://api.mock.glide.so/v1',
      mockWebhookUrl: settings.mockWebhookUrl || 'https://webhooks.mock.glide.so/receive'
    });
    setApiKeyInput(settings.apiKey || '');
  }, [settings.mockEnabled, settings.mockDelay, settings.mockUrl, settings.mockWebhookUrl, settings.apiKey]);

  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: '',
    type: 'danger',
    onConfirm: null
  });

  const handleWorkspaceSubmit = (e) => {
    e.preventDefault();
    dispatch(updateWorkspaceSettings(workspaceForm));
    triggerToast('Çalışma alanı ayarları başarıyla güncellendi!');
  };

  const handleProjectSubmit = (e) => {
    e.preventDefault();
    if (!selectedProjectId) {
      triggerToast('Lütfen önce bir proje seçin!', 'warning');
      return;
    }
    dispatch(updateProject({ id: selectedProjectId, ...projectForm }));
    triggerToast(`${projectForm.name} projesi başarıyla güncellendi!`);
  };

  const handleArchiveProject = (id) => {
    setConfirmModal({
      isOpen: true,
      title: 'Projeyi Arşivle',
      message: 'Bu projeyi arşivlemek istediğinize emin misiniz? Arşivlenen projeler listelerde görünmez, ancak verileri korunur.',
      confirmText: 'Projeyi Arşivle',
      type: 'warning',
      onConfirm: () => {
        dispatch(updateProject({ id, status: 'Paused', archived: true }));
        setSelectedProjectId('');
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        triggerToast('Proje başarıyla arşivlendi.', 'info');
      }
    });
  };

  const handleDeleteProject = (id) => {
    setConfirmModal({
      isOpen: true,
      title: 'Projeyi Sil',
      message: 'Bu projeyi ve projeye ait tüm verileri KALICI OLARAK silmek istediğinize emin misiniz? Bu işlem geri alınamaz.',
      confirmText: 'Kalıcı Olarak Sil',
      type: 'danger',
      onConfirm: () => {
        dispatch(deleteProject(id));
        setSelectedProjectId('');
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        triggerToast('Proje başarıyla silindi.', 'info');
      }
    });
  };

  const handleAddState = (e) => {
    e.preventDefault();
    if (!newStateName.trim()) return;

    dispatch(addWorkflowState({
      name: newStateName.trim(),
      color: selectedStateColor
    }));

    setNewStateName('');
    triggerToast('İş akışı durumu başarıyla eklendi.');
  };

  const handleRemoveState = (id) => {
    setConfirmModal({
      isOpen: true,
      title: 'Durum Kolonunu Kaldır',
      message: 'Bu durum kolonunu kaldırmak istediğinize emin misiniz? Bu durumdaki tüm görevler varsayılan duruma geri dönecektir.',
      confirmText: 'Evet, Kaldır',
      type: 'danger',
      onConfirm: () => {
        dispatch(removeWorkflowState(id));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        triggerToast('Durum kolonu kaldırıldı.', 'info');
      }
    });
  };

  const handleAddLabel = (e) => {
    e.preventDefault();
    if (!newLabelName.trim()) return;

    if ((settings.labels || []).includes(newLabelName.trim())) {
      triggerToast('Bu etiket zaten tanımlı!', 'warning');
      return;
    }

    dispatch(addLabel(newLabelName.trim()));
    setNewLabelName('');
    triggerToast('Etiket başarıyla eklendi.');
  };

  const handleRemoveLabel = (labelName) => {
    setConfirmModal({
      isOpen: true,
      title: 'Etiketi Sil',
      message: `"${labelName}" etiketini silmek istediğinize emin misiniz?`,
      confirmText: 'Evet, Sil',
      type: 'danger',
      onConfirm: () => {
        dispatch(removeLabel(labelName));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        triggerToast('Etiket silindi.', 'info');
      }
    });
  };

  const handleApiKeySubmit = (e) => {
    e.preventDefault();
    dispatch(updateApiKey(apiKeyInput.trim()));
    triggerToast('API belirteci başarıyla güncellendi.');
  };

  const handleMockSubmit = (e) => {
    e.preventDefault();
    dispatch(updateMockSettings(mockForm));
    triggerToast('Mock entegrasyon ayarları başarıyla kaydedildi.');
  };

  const testMockConnection = () => {
    setIsTestingConnection(true);
    setTimeout(() => {
      setIsTestingConnection(false);
      triggerToast('Bağlantı başarılı! Mock sunucu aktif (200 OK)');
    }, 1200);
  };

  return (
    <div className="view-container">
      
      {toast.show && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce glass-panel px-4 py-3 rounded-xl border border-brand-teal/30 bg-white/95 shadow-xl flex items-center gap-2">
          <CheckCircle2 size={16} className="text-brand-teal" />
          <span className="text-xs font-semibold text-brand-blue">{toast.message}</span>
        </div>
      )}

      <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-3 text-left">
        <Settings className="text-[#0f4c5c]" size={20} />
        <div>
          <h2 className="text-xl font-bold text-brand-blue">Yönetici Kontrol Paneli</h2>
          <p className="text-xs text-slate-400">Çalışma alanı genel ayarlarını, iş akışlarını, etiketleri ve entegrasyonları yönetin.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        <div className="lg:col-span-3 flex flex-col gap-2 bg-slate-50 p-2.5 rounded-2xl border border-slate-100 text-left">
          <button
            onClick={() => setActiveTab('workspace')}
            className={`w-full px-4 py-3 text-xs font-bold rounded-xl flex items-center gap-2.5 transition-all cursor-pointer border-none bg-transparent ${activeTab === 'workspace'
                ? 'bg-white text-brand-teal shadow-xs font-extrabold'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
          >
            <Building size={14} />
            <span>Çalışma Alanı Bilgileri</span>
          </button>

          <button
            onClick={() => setActiveTab('projects')}
            className={`w-full px-4 py-3 text-xs font-bold rounded-xl flex items-center gap-2.5 transition-all cursor-pointer border-none bg-transparent ${activeTab === 'projects'
                ? 'bg-white text-brand-teal shadow-xs font-extrabold'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
          >
            <FolderKanban size={14} />
            <span>Proje Detayları</span>
          </button>

          <button
            onClick={() => setActiveTab('workflow')}
            className={`w-full px-4 py-3 text-xs font-bold rounded-xl flex items-center gap-2.5 transition-all cursor-pointer border-none bg-transparent ${activeTab === 'workflow'
                ? 'bg-white text-brand-teal shadow-xs font-extrabold'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
          >
            <GitPullRequest size={14} />
            <span>İş Akışı Durumları</span>
          </button>

          <button
            onClick={() => setActiveTab('labels')}
            className={`w-full px-4 py-3 text-xs font-bold rounded-xl flex items-center gap-2.5 transition-all cursor-pointer border-none bg-transparent ${activeTab === 'labels'
                ? 'bg-white text-brand-teal shadow-xs font-extrabold'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
          >
            <Tag size={14} />
            <span>Görev Etiketleri</span>
          </button>

          <button
            onClick={() => setActiveTab('api_mock')}
            className={`w-full px-4 py-3 text-xs font-bold rounded-xl flex items-center gap-2.5 transition-all cursor-pointer border-none bg-transparent ${activeTab === 'api_mock'
                ? 'bg-white text-brand-teal shadow-xs font-extrabold'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
          >
            <Cpu size={14} />
            <span>API & Entegrasyonlar</span>
          </button>
        </div>

        <div className="lg:col-span-9 premium-card p-6 md:p-8 min-h-[420px]">
          {activeTab === 'workspace' && (
            <WorkspaceSettingsTab
              workspaceForm={workspaceForm}
              setWorkspaceForm={setWorkspaceForm}
              onSubmit={handleWorkspaceSubmit}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectSettingsTab
              projects={projects}
              selectedProjectId={selectedProjectId}
              setSelectedProjectId={setSelectedProjectId}
              projectForm={projectForm}
              setProjectForm={setProjectForm}
              onSubmit={handleProjectSubmit}
              onArchiveProject={handleArchiveProject}
              onDeleteProject={handleDeleteProject}
            />
          )}

          {activeTab === 'workflow' && (
            <WorkflowStatesTab
              states={settings.states || []}
              newStateName={newStateName}
              setNewStateName={setNewStateName}
              selectedStateColor={selectedStateColor}
              setSelectedStateColor={setSelectedStateColor}
              stateColors={stateColors}
              onAddState={handleAddState}
              onRemoveState={handleRemoveState}
            />
          )}

          {activeTab === 'labels' && (
            <LabelsTab
              labels={settings.labels || []}
              newLabelName={newLabelName}
              setNewLabelName={setNewLabelName}
              onAddLabel={handleAddLabel}
              onRemoveLabel={handleRemoveLabel}
            />
          )}

          {activeTab === 'api_mock' && (
            <ApiMockSettingsTab
              apiKeyInput={apiKeyInput}
              setApiKeyInput={setApiKeyInput}
              showApiKey={showApiKey}
              setShowApiKey={setShowApiKey}
              mockForm={mockForm}
              setMockForm={setMockForm}
              isTestingConnection={isTestingConnection}
              onApiKeySubmit={handleApiKeySubmit}
              onMockSubmit={handleMockSubmit}
              onTestConnection={testMockConnection}
            />
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText={confirmModal.confirmText}
        type={confirmModal.type}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
