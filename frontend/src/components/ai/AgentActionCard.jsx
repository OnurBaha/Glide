import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Play,
  Loader2,
  FolderPlus,
  ListTodo,
  RefreshCw,
  FileText,
  ArrowRight,
  Users
} from 'lucide-react';

export default function AgentActionCard({
  action,
  people = [],
  projects = [],
  status = 'idle', // 'idle' | 'running' | 'done' | 'error'
  resultSummary = null,
  onExecute
}) {
  const navigate = useNavigate();

  if (!action) return null;

  const findPerson = (id, name) => {
    if (id) {
      const byId = people.find((p) => p.id === id);
      if (byId) return byId;
    }
    if (name) {
      const lower = name.toLowerCase();
      const byName = people.find((p) => p.name?.toLowerCase().includes(lower));
      if (byName) return byName;
    }
    return null;
  };

  const priorityTone = (p) => {
    if (p === 'HIGH') return 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10';
    if (p === 'MEDIUM') return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10';
    return 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800';
  };

  const headerConfig = {
    CREATE_PROJECT_PLAN: {
      icon: FolderPlus,
      label: 'Proje Kurgulama & Ekip Dağıtımı',
      cta: 'Projeyi Kur & Görevleri Dağıt',
      linkPath: '/projeler',
      linkLabel: 'Projelere Git'
    },
    CREATE_TASKS: {
      icon: ListTodo,
      label: `Toplu Görev Oluşturma (${action.tasks?.length || 0} görev)`,
      cta: `${action.tasks?.length || 0} Görevi Oluştur & Ata`,
      linkPath: '/is-ogeleri',
      linkLabel: 'İş Öğeleri Panosuna Git'
    },
    REASSIGN_TASKS: {
      icon: RefreshCw,
      label: `İş Yükü Dengeleme (${action.updates?.length || 0} güncelleme)`,
      cta: 'Atamaları Güncelle',
      linkPath: '/is-ogeleri',
      linkLabel: 'Panoyu Gör'
    },
    CREATE_DOC: {
      icon: FileText,
      label: 'Bilgi Bankası Dokümanı',
      cta: 'Dokümanlara Kaydet',
      linkPath: '/dokumanlar',
      linkLabel: 'Dokümanlara Git'
    }
  }[action.type] || {
    icon: ListTodo,
    label: 'Agent Aksiyon Planı',
    cta: 'Planı Uygula',
    linkPath: '/is-ogeleri',
    linkLabel: 'Görüntüle'
  };

  const HeaderIcon = headerConfig.icon;
  const tasksPreview =
    action.type === 'CREATE_PROJECT_PLAN'
      ? action.project?.workItems || []
      : action.type === 'CREATE_TASKS'
        ? action.tasks || []
        : [];

  return (
    <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1219] overflow-hidden text-left">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-white/[0.02]">
        <div className="flex items-center gap-2 min-w-0">
          <HeaderIcon size={14} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
            {headerConfig.label}
          </span>
        </div>

        {status === 'done' && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
            <CheckCircle2 size={13} />
            Uygulandı
          </span>
        )}
      </div>

      {/* Body Preview */}
      <div className="p-4 space-y-3 text-xs">
        {action.type === 'CREATE_PROJECT_PLAN' && action.project && (
          <div className="space-y-2 pb-2.5 border-b border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-xs shrink-0"
                style={{ backgroundColor: action.project.color || '#4f46e5' }}
              />
              <span className="font-semibold text-slate-900 dark:text-white text-[13px]">
                {action.project.name}
              </span>
            </div>
            {action.project.description && (
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                {action.project.description}
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
              <span>{action.project.modules?.length || 0} modül</span>
              <span>•</span>
              <span>{action.project.cycles?.length || 0} sprint</span>
              <span>•</span>
              <span>{action.project.workItems?.length || 0} görev</span>
            </div>
          </div>
        )}

        {tasksPreview.length > 0 && (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/70 max-h-64 overflow-y-auto">
            {tasksPreview.map((t, idx) => {
              const person = findPerson(t.assigneeId, t.assigneeName);
              const assigneeLabel = person?.name || t.assigneeName || 'Otomatik dağıtım';
              return (
                <div key={idx} className="py-2 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {t.title}
                    </div>
                    {t.description && (
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                        {t.description}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 bg-slate-100/80 dark:bg-slate-800/80 px-2 py-0.5 rounded">
                      {person?.avatar ? (
                        <img src={person.avatar} alt={assigneeLabel} className="w-3.5 h-3.5 rounded-full object-cover" />
                      ) : (
                        <Users size={10} className="text-slate-400" />
                      )}
                      <span className="max-w-[110px] truncate">{assigneeLabel}</span>
                    </span>
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${priorityTone(t.priority)}`}>
                      {t.priority === 'HIGH' ? 'Yüksek' : t.priority === 'MEDIUM' ? 'Orta' : 'Düşük'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {action.type === 'REASSIGN_TASKS' && (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {(action.updates || []).map((u, idx) => {
              const person = findPerson(u.assigneeId, u.assigneeName);
              return (
                <div key={idx} className="py-2 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {u.taskTitle || u.taskId}
                    </div>
                    {u.reason && (
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">{u.reason}</div>
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 shrink-0">
                    → {person?.name || u.assigneeName || 'Güncelle'}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {action.type === 'CREATE_DOC' && (
          <div className="space-y-1.5">
            <div className="font-semibold text-slate-900 dark:text-white">{action.title}</div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
              {action.content?.replace(/[#*`]/g, '')}
            </p>
            {action.projectId && (
              <div className="text-[11px] text-slate-400">
                Proje: {projects.find((p) => p.id === action.projectId)?.name || 'Genel'}
              </div>
            )}
          </div>
        )}

        {/* Execution Result Banner */}
        {resultSummary && (
          <div
            className={`px-3 py-2 rounded-lg text-[11px] leading-relaxed ${
              status === 'error'
                ? 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-500/30'
                : 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/30'
            }`}
          >
            {resultSummary}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="px-4 py-2.5 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/40 dark:bg-white/[0.015] flex items-center justify-between gap-2">
        {status === 'done' ? (
          <div className="flex items-center justify-between w-full gap-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              PostgreSQL veritabanına işlendi.
            </span>
            <button
              type="button"
              onClick={() => navigate(headerConfig.linkPath)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors cursor-pointer border-0"
            >
              <span>{headerConfig.linkLabel}</span>
              <ArrowRight size={13} />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-end w-full">
            <button
              type="button"
              disabled={status === 'running'}
              onClick={onExecute}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-medium transition-colors cursor-pointer border-0"
            >
              {status === 'running' ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Agent Uyguluyor...</span>
                </>
              ) : (
                <>
                  <Play size={12} />
                  <span>{headerConfig.cta}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
