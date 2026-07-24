import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  LayoutDashboard,
  CheckSquare,
  Repeat,
  Layers,
  FileText,
  Users,
  Settings,
  ArrowLeft,
  Sparkles
} from 'lucide-react';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { fetchWorkItems } from '../../store/slices/workItemsSlice';
import { fetchCycles } from '../../store/slices/cyclesSlice';
import { fetchModules } from '../../store/slices/modulesSlice';
import { fetchDocs } from '../../store/slices/docsSlice';
import { fetchPeople } from '../../store/slices/peopleSlice';

import ProjectOverviewTab from '../../components/projects/ProjectOverviewTab';
import ProjectMembersTab from '../../components/projects/ProjectMembersTab';
import ProjectSettingsTab from '../../components/projects/ProjectEditTab';
import WorkItemKanban from '../../components/workitems/WorkItemKanban';
import CycleBoard from '../../components/cycles/CycleBoard';
import ModuleSidebar from '../../components/modules/ModuleSidebar';
import DocSidebar from '../../components/docs/DocSidebar';

export default function ProjectDetailView() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { projectId } = useParams();

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchWorkItems());
    dispatch(fetchCycles());
    dispatch(fetchModules());
    dispatch(fetchDocs());
    dispatch(fetchPeople());
  }, [dispatch]);

  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);

  const projects = useSelector((state) => state.projects?.list || []);
  const workItems = useSelector((state) => state.workItems?.list || []);
  const cycles = useSelector((state) => state.cycles?.list || []);
  const modules = useSelector((state) => state.modules?.list || []);
  const docs = useSelector((state) => state.docs?.list || []);
  const people = useSelector((state) => state.people?.list || []);

  const project = projects.find((p) => p.id === projectId) || projects[0];

  const projectWorkItems = workItems.filter((w) => w.projectId === project?.id);
  const projectCycles = cycles.filter((c) => c.projectId === project?.id);
  const projectModules = modules.filter((m) => m.projectId === project?.id);
  const projectDocs = docs.filter((d) => d.projectId === project?.id);

  const handleTabChange = (tabName) => {
    setSearchParams({ tab: tabName });
  };

  if (!project) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400 font-bold">
        Proje bulunamadı.
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 text-left space-y-6">
      
      {/* 1. Project Context Header Card */}
      <div className="world-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate('/projeler')}
            className="p-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl transition-all text-slate-700 dark:text-slate-200 cursor-pointer"
            title="Tüm Projelere Dön"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl text-white flex items-center justify-center font-black text-xl shadow-md"
              style={{ backgroundColor: project.color || '#0ea5e9' }}
            >
              {project.icon || project.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white leading-none">{project.name}</h2>
                <span className="px-2.5 py-0.5 text-[9px] font-black bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 rounded-full uppercase">
                  {project.status || 'Aktif'}
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-400 mt-1">{project.org || 'Marmara Tech Hub'}</p>
            </div>
          </div>
        </div>

        {/* Project Quick Stats */}
        <div className="flex gap-3">
          <div className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 rounded-2xl text-center">
            <div className="text-sm font-black text-indigo-500">{projectWorkItems.length}</div>
            <div className="text-[9px] font-extrabold text-slate-400 uppercase">Görev</div>
          </div>
          <div className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 rounded-2xl text-center">
            <div className="text-sm font-black text-purple-500">{projectCycles.length}</div>
            <div className="text-[9px] font-extrabold text-slate-400 uppercase">Sprint</div>
          </div>
          <div className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 rounded-2xl text-center">
            <div className="text-sm font-black text-sky-500">{project.members?.length || 1}</div>
            <div className="text-[9px] font-extrabold text-slate-400 uppercase">Üye</div>
          </div>
        </div>
      </div>

      {/* 2. Sub Tabs Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 flex-nowrap whitespace-nowrap no-scrollbar">
        {[
          { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard },
          { id: 'tasks', label: `İşler (${projectWorkItems.length})`, icon: CheckSquare },
          { id: 'cycles', label: `Sprintler (${projectCycles.length})`, icon: Repeat },
          { id: 'modules', label: `Modüller (${projectModules.length})`, icon: Layers },
          { id: 'docs', label: `Dokümanlar (${projectDocs.length})`, icon: FileText },
          { id: 'team', label: `Takım (${project.members?.length || 1})`, icon: Users },
          { id: 'settings', label: 'Ayarlar', icon: Settings }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold transition-all cursor-pointer border-none shrink-0 ${
                isActive
                  ? 'bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Tab Contents */}
      <div className="min-h-[400px]">
        {activeTab === 'overview' && (
          <ProjectOverviewTab activeProject={project} workItems={projectWorkItems} people={people} />
        )}

        {activeTab === 'tasks' && (
          <WorkItemKanban
            sortedItems={projectWorkItems}
            projects={[project]}
            people={people}
            activeRole={activeRole}
            currentUser={currentUser}
            kanbanColumns={[
              { id: 'todo', name: 'YAPILACAK', color: 'bg-cyan-500' },
              { id: 'in_progress', name: 'DEVAM EDİYOR', color: 'bg-amber-500' },
              { id: 'done', name: 'TAMAMLANDI', color: 'bg-emerald-500' }
            ]}
          />
        )}

        {activeTab === 'cycles' && (
          <div className="world-card p-6">
            <h3 className="font-black text-lg text-slate-900 dark:text-white mb-4">Proje Sprintleri</h3>
            {projectCycles.length === 0 ? (
              <p className="text-xs text-slate-400 font-semibold py-8">Bu projeye ait aktif sprint bulunmuyor.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projectCycles.map(c => (
                  <div key={c.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white">{c.name}</div>
                    <div className="text-xs text-slate-400 mt-1 font-semibold">{c.startDate} - {c.endDate}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'modules' && (
          <div className="world-card p-6">
            <h3 className="font-black text-lg text-slate-900 dark:text-white mb-4">Proje Modülleri</h3>
            {projectModules.length === 0 ? (
              <p className="text-xs text-slate-400 font-semibold py-8">Bu projeye ait modül bulunmuyor.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projectModules.map(m => (
                  <div key={m.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white">{m.name}</div>
                    <div className="text-xs text-slate-400 mt-1 font-semibold">{m.desc}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'docs' && (
          <div className="world-card p-6">
            <h3 className="font-black text-lg text-slate-900 dark:text-white mb-4">Proje Dokümanları & Wiki</h3>
            {projectDocs.length === 0 ? (
              <p className="text-xs text-slate-400 font-semibold py-8">Bu projeye ait doküman bulunmuyor.</p>
            ) : (
              <div className="space-y-3">
                {projectDocs.map(d => (
                  <div key={d.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between">
                    <div>
                      <div className="font-extrabold text-sm text-slate-900 dark:text-white">{d.title}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{d.updatedAt}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'team' && (
          <ProjectMembersTab activeProject={project} people={people} activeRole={activeRole} />
        )}

        {activeTab === 'settings' && (
          <ProjectSettingsTab editProject={project} setEditProject={() => {}} people={people} colorOptions={[]} />
        )}
      </div>

    </div>
  );
}
