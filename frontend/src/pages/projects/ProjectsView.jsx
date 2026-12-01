import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchProjects, createProject, updateProject, deleteProject, addProjectMember, removeProjectMember } from '../../store/slices/projectsSlice';
import { fetchPeople } from '../../store/slices/peopleSlice';
import {
  Plus,
  LayoutGrid,
  List,
  Search,
  ArrowLeft,
  FolderKanban
} from 'lucide-react';

import { getStatusBadge } from '../../utils/projectUtils';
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

  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);

  const rawProjects = useSelector((state) => state.projects.list);
  const workItems = useSelector((state) => state.workItems.list);
  const people = useSelector((state) => state.people.list);

  const projects = rawProjects.filter((p) => {
    if (activeRole === 'Admin') return true;
    return p.members?.includes(currentUser?.id);
  });

  // Default to clean table view so users aren't bombarded by cards; can toggle to grid anytime
  const [viewType, setViewType] = useState('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchPeople());
  }, [dispatch]);

  const createParam = searchParams.get('create');
  useEffect(() => {
    if (createParam === 'true') {
      setIsCreateModalOpen(true);
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete('create');
        return next;
      }, { replace: true });
    }
  }, [createParam, setSearchParams]);

  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null,
    type: 'danger',
    showCancel: true
  });

  const [newProject, setNewProject] = useState({
    name: '',
    org: '',
    desc: '',
    ownerId: '',
    startDate: '',
    dueDate: '',
    color: '#4f46e5'
  });

  useEffect(() => {
    const managers = people.filter((p) => p.role !== 'Guest' && p.role !== 'guest');
    if (managers.length > 0 && !newProject.ownerId) {
      setNewProject((prev) => ({ ...prev, ownerId: managers[0].id }));
    }
  }, [people, newProject.ownerId]);

  const [editProject, setEditProject] = useState(null);
  const [memberToAdd, setMemberToAdd] = useState('');

  const activeProject = projects.find((p) => p.id === selectedProjectId);

  const colorOptions = [
    { name: 'Indigo', value: '#4f46e5' },
    { name: 'Teal', value: '#0f4c5c' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Rose', value: '#ea4335' },
    { name: 'Amber', value: '#f59e0b' },
    { name: 'Emerald', value: '#10b981' }
  ];

  const statusParam = searchParams.get('status');
  const filterParam = searchParams.get('filter');

  const filteredProjects = projects.filter((p) => {
    if (p.archived) return false;
    if (filterParam === 'starred' && !p.starred) return false;
    if (statusParam === 'active' && p.status === 'Paused') return false;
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
      color: newProject.color || '#4f46e5',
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
      color: '#4f46e5'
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
        onConfirm: () => setConfirmModal((prev) => ({ ...prev, isOpen: false }))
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
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        await dispatch(deleteProject(projectIdToDelete));
        setSelectedProjectId(null);
      }
    });
  };

  if (selectedProjectId && activeProject) {
    return (
      <div className="text-left space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSelectedProjectId(null)}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors text-slate-600 dark:text-slate-300 cursor-pointer bg-transparent"
              title="Projelere Dön"
            >
              <ArrowLeft size={15} />
            </button>
            <div
              className="w-9 h-9 rounded-lg text-white flex items-center justify-center font-semibold text-base shrink-0"
              style={{ backgroundColor: activeProject.color || '#4f46e5' }}
            >
              {activeProject.icon || activeProject.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white leading-none">
                  {activeProject.name}
                </h2>
                {getStatusBadge(activeProject.status)}
              </div>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                {activeProject.org || 'Kişisel'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-1 border-b border-slate-200/80 dark:border-slate-800/80">
          {[
            { id: 'overview', label: 'Genel Bakış' },
            { id: 'members', label: `Ekip Üyeleri (${activeProject.members?.length || 0})` },
            ...(activeRole === 'Admin' || activeRole === 'Project Manager'
              ? [{ id: 'settings', label: 'Ayarlar' }]
              : [])
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs font-medium border-b-2 transition-colors cursor-pointer bg-transparent ${
                activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="min-h-[300px]">
          {activeTab === 'overview' && (
            <ProjectOverviewTab activeProject={activeProject} workItems={workItems} people={people} />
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
          onConfirm={confirmModal.onConfirm || (() => setConfirmModal((prev) => ({ ...prev, isOpen: false })))}
          onCancel={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5 text-left">
      {/* Clean Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
              Projeler
            </h1>
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500 tabular-nums">
              {filteredProjects.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Çalışma alanındaki geliştirme projelerini ve ilerleme durumlarını izleyin.
          </p>
        </div>

        {(activeRole === 'Admin' || activeRole === 'Project Manager') && (
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer border-0 self-start sm:self-auto"
          >
            <Plus size={14} />
            <span>Proje Oluştur</span>
          </button>
        )}
      </div>

      {/* Inline Search & View Toggle (no card box) */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Proje veya organizasyon ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-[#11141c] text-xs border border-slate-200/80 dark:border-slate-800 pl-8 pr-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 transition-colors text-slate-800 dark:text-slate-200 placeholder-slate-400"
          />
        </div>

        <div className="inline-flex items-center bg-slate-100/90 dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200/80 dark:border-slate-800 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewType('table')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer border-0 flex items-center gap-1.5 ${
              viewType === 'table'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                : 'bg-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <List size={13} />
            <span>Liste</span>
          </button>
          <button
            type="button"
            onClick={() => setViewType('grid')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer border-0 flex items-center gap-1.5 ${
              viewType === 'grid'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                : 'bg-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LayoutGrid size={13} />
            <span>Izgara</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      {filteredProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-2 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
          <FolderKanban size={28} className="text-slate-300 dark:text-slate-600" />
          <h3 className="font-semibold text-slate-700 dark:text-slate-300 text-sm">Proje Bulunamadı</h3>
          <p className="text-xs text-slate-400 max-w-xs">
            Arama kriterlerinize uygun proje yok veya henüz proje oluşturulmadı.
          </p>
        </div>
      ) : viewType === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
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
        onConfirm={confirmModal.onConfirm || (() => setConfirmModal((prev) => ({ ...prev, isOpen: false })))}
        onCancel={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
