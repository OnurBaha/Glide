import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { fetchPeople } from '../../store/slices/peopleSlice';
import {
  Plus,
  LayoutGrid,
  List,
  Search,
  ArrowLeft,
  FolderKanban,
  Sparkles
} from 'lucide-react';
import { createProject, updateProject, deleteProject, addProjectMember, removeProjectMember } from '../../store/slices/projectsSlice';

import { getStatusBadge, calculateProgress } from '../../utils/projectUtils';
import ProjectCard from '../../components/projects/ProjectCard';
import ProjectTable from '../../components/projects/ProjectTable';
import CreateProjectModal from '../../components/projects/CreateProjectModal';
import ConfirmModal from '../../components/common/ConfirmModal';
import ProjectOverviewTab from '../../components/projects/ProjectOverviewTab';
import ProjectMembersTab from '../../components/projects/ProjectMembersTab';
import ProjectSettingsTab from '../../components/projects/ProjectEditTab';

export default function ProjectsView() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchPeople());
  }, [dispatch]);

  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);

  const rawProjects = useSelector((state) => state.projects.list);
  const workItems = useSelector((state) => state.workItems.list);
  const people = useSelector((state) => state.people.list);

  const projects = rawProjects.filter(p => {
    if (activeRole === 'Admin') return true;
    return p.members?.includes(currentUser?.id);
  });

  const [viewType, setViewType] = useState('grid'); 
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); 
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const createParam = searchParams.get('create');
  useEffect(() => {
    if (createParam === 'true') {
      setIsCreateModalOpen(true);
      setSearchParams(prev => {
        const next = new URLSearchParams(prev);
        next.delete('create');
        return next;
      }, { replace: true });
    }
  }, [createParam, setSearchParams]);
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', onConfirm: null, type: 'danger', showCancel: true });

  const [newProject, setNewProject] = useState({
    name: '',
    org: '',
    desc: '',
    ownerId: '',
    startDate: '',
    dueDate: '',
    color: '#0f4c5c'
  });

  useEffect(() => {
    const managers = people.filter(p => p.role !== 'Guest' && p.role !== 'guest');
    if (managers.length > 0 && !newProject.ownerId) {
      setNewProject(prev => ({ ...prev, ownerId: managers[0].id }));
    }
  }, [people, newProject.ownerId]);

  const [editProject, setEditProject] = useState(null);
  const [memberToAdd, setMemberToAdd] = useState('');

  const activeProject = projects.find((p) => p.id === selectedProjectId);

  const colorOptions = [
    { name: 'Teal', value: '#0f4c5c' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Rose', value: '#ea4335' },
    { name: 'Purple', value: '#7c3aed' },
    { name: 'Amber', value: '#f59e0b' },
    { name: 'Emerald', value: '#10b981' }
  ];

  const filteredProjects = projects.filter((p) => {
    if (p.archived) return false;
    const nameMatch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const orgMatch = p.org && p.org.toLowerCase().includes(searchQuery.toLowerCase());
    return nameMatch || orgMatch;
  });

  const handleOpenDetails = (projectId) => {
    setSelectedProjectId(projectId);
    setActiveTab('overview');
    const proj = projects.find((p) => p.id === projectId);
    if (proj) {
      setEditProject({ ...proj });
    }
  };

  const generateProjectKey = (name) => {
    const clean = name.replace(/[^a-zA-Z0-9\s]/g, '').trim();
    const words = clean.split(/\s+/);
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return clean.slice(0, 3).toUpperCase() || 'PRJ';
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newProject.name.trim()) return;

    const projectKey = generateProjectKey(newProject.name);

    await dispatch(createProject({
      name: newProject.name,
      key: projectKey,
      org: newProject.org || 'Marmara Tech Hub',
      desc: newProject.desc,
      ownerId: newProject.ownerId || currentUser?.id || 'u-unknown',
      startDate: newProject.startDate || new Date().toISOString().split('T')[0],
      dueDate: newProject.dueDate || '',
      color: newProject.color || '#0f4c5c',
      status: 'On Track',
      members: [newProject.ownerId || currentUser?.id].filter(Boolean)
    }));

    setNewProject({
      name: '',
      org: '',
      desc: '',
      ownerId: people[0]?.id || '',
      startDate: '',
      dueDate: '',
      color: '#0f4c5c'
    });

    setIsCreateModalOpen(false);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editProject || !editProject.name.trim()) return;

    await dispatch(updateProject(editProject));
    setSelectedProjectId(editProject.id);
  };

  const handleAddMember = () => {
    if (!activeProject || !memberToAdd) return;

    if (activeProject.members.includes(memberToAdd)) {
      setConfirmModal({
        isOpen: true,
        title: 'Uyarı',
        message: 'Bu üye zaten projede kayıtlı.',
        type: 'warning',
        showCancel: false,
        onConfirm: () => setConfirmModal(prev => ({ ...prev, isOpen: false }))
      });
      return;
    }

    dispatch(addProjectMember({
      projectId: activeProject.id,
      userId: memberToAdd,
      role: 'developer'
    }));

    setMemberToAdd('');
  };

  const handleRemoveMember = (memberId) => {
    if (!activeProject) return;

    dispatch(removeProjectMember({
      projectId: activeProject.id,
      userId: memberId
    }));
  };

  const handleDeleteProject = () => {
    if (!activeProject) return;
    const projectIdToDelete = activeProject.id;
    setConfirmModal({
      isOpen: true,
      title: 'Proje Silme İşlemini Onayla',
      message: `"${activeProject.name}" projesini silmek istediğinize emin misiniz? Bu işlem geri alınamaz!`,
      type: 'danger',
      showCancel: true,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        await dispatch(deleteProject(projectIdToDelete));
        setSelectedProjectId(null);
      }
    });
  };

  if (selectedProjectId && activeProject) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 text-left space-y-6">
        
        {/* Project Detail Header */}
        <div className="world-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSelectedProjectId(null)}
              className="p-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl transition-all text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Projelere Dön"
            >
              <ArrowLeft size={16} />
            </button>
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-2xl text-white flex items-center justify-center font-black text-xl shadow-md"
                style={{ backgroundColor: activeProject.color || '#0ea5e9' }}
              >
                {activeProject.icon || activeProject.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white leading-none">{activeProject.name}</h2>
                  {getStatusBadge(activeProject.status)}
                </div>
                <p className="text-xs font-semibold text-slate-400 mt-1">{activeProject.org || 'Kişisel'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Project Sub Tabs */}
        <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 text-xs font-black rounded-xl transition-all cursor-pointer border-none ${
              activeTab === 'overview' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Genel Bakış
          </button>
          <button
            onClick={() => setActiveTab('members')}
            className={`px-4 py-2 text-xs font-black rounded-xl transition-all cursor-pointer border-none ${
              activeTab === 'members' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Ekip Üyeleri ({activeProject.members?.length || 0})
          </button>
          {(activeRole === 'Admin' || activeRole === 'Project Manager') && (
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-4 py-2 text-xs font-black rounded-xl transition-all cursor-pointer border-none ${
                activeTab === 'settings' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Proje Ayarları
            </button>
          )}
        </div>

        <div className="flex-1 min-h-[300px]">
          {activeTab === 'overview' && (
            <ProjectOverviewTab
              activeProject={activeProject}
              workItems={workItems}
              people={people}
            />
          )}

          {activeTab === 'members' && (
            <ProjectMembersTab
              activeProject={activeProject}
              people={people}
              activeRole={activeRole}
              memberToAdd={memberToAdd}
              setMemberToAdd={setMemberToAdd}
              onAddMember={handleAddMember}
              onRemoveMember={handleRemoveMember}
            />
          )}

          {activeTab === 'settings' && (
            <ProjectSettingsTab
              editProject={editProject}
              setEditProject={setEditProject}
              people={people}
              colorOptions={colorOptions}
              onSubmit={handleEditSubmit}
              onDeleteProject={handleDeleteProject}
            />
          )}
        </div>
        <ConfirmModal
          isOpen={confirmModal.isOpen}
          title={confirmModal.title}
          message={confirmModal.message}
          confirmText={confirmModal.confirmText}
          type={confirmModal.type}
          showCancel={confirmModal.showCancel}
          onConfirm={confirmModal.onConfirm || (() => setConfirmModal(prev => ({ ...prev, isOpen: false })))}
          onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
        />
      </div>
    );
  }

  return (
    <div className="glide-projects-container">
      
      {/* Top Header & Action Button (Fixed Clipping & High Z-Index) */}
      <div className="glide-projects-header">
        <div>
          <h1 className="glide-title">
            Projeler <Sparkles size={22} className="text-indigo-500" />
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">Çalışma alanı geliştirme projelerinizi yönetin ve izleyin.</p>
        </div>

        {(activeRole === 'Admin' || activeRole === 'Project Manager') && (
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="glide-create-btn"
          >
            <Plus size={16} />
            <span>Proje Oluştur</span>
          </button>
        )}
      </div>

      {/* Filter & View Switcher Bar */}
      <div className="world-card p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-80">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Proje veya org ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 pl-10 pr-4 py-2.5 rounded-xl outline-none focus:border-indigo-500 transition-all text-slate-700 dark:text-slate-200 font-semibold"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-full border border-slate-200 dark:border-slate-700 shrink-0">
          <button
            type="button"
            onClick={() => setViewType('grid')}
            className={`px-3 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer border-none flex items-center gap-1.5 ${
              viewType === 'grid'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
            title="Kart Görünümü"
          >
            <LayoutGrid size={14} />
            <span>Kartlar</span>
          </button>
          <button
            type="button"
            onClick={() => setViewType('table')}
            className={`px-3 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer border-none flex items-center gap-1.5 ${
              viewType === 'table'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
            title="Tablo Görünümü"
          >
            <List size={14} />
            <span>Tablo</span>
          </button>
        </div>
      </div>

      {/* Projects Grid Container */}
      {filteredProjects.length === 0 ? (
        <div className="world-card flex flex-col items-center justify-center py-20 gap-3">
          <FolderKanban size={48} className="text-slate-300 dark:text-slate-600" />
          <h3 className="font-extrabold text-slate-700 dark:text-slate-300 text-base">Hiç Proje Bulunmadı</h3>
          <p className="text-xs text-slate-400 font-medium max-w-xs text-center leading-relaxed">
            Arama kriterlerinize eşleşen proje yok veya henüz hiç proje oluşturmadınız.
          </p>
        </div>
      ) : viewType === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              people={people}
              workItems={workItems}
              onOpenDetails={handleOpenDetails}
            />
          ))}
        </div>
      ) : (
        <ProjectTable
          projects={filteredProjects}
          people={people}
          workItems={workItems}
          onOpenDetails={handleOpenDetails}
        />
      )}

      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateSubmit}
        newProject={newProject}
        setNewProject={setNewProject}
        people={people}
        colorOptions={colorOptions}
      />

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText={confirmModal.confirmText}
        type={confirmModal.type}
        showCancel={confirmModal.showCancel}
        onConfirm={confirmModal.onConfirm || (() => setConfirmModal(prev => ({ ...prev, isOpen: false })))}
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
