import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchDocs } from '../../store/slices/docsSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { fetchWorkItems } from '../../store/slices/workItemsSlice';
import { fetchPeople } from '../../store/slices/peopleSlice';
import DocSidebar from '../../components/docs/DocSidebar';
import DocPreview from '../../components/docs/DocPreview';
import DocEditor from '../../components/docs/DocEditor';
import ConfirmModal from '../../components/common/ConfirmModal';
import { useDocManagement } from '../../hooks/useDocManagement';
import { useConfirmModal } from '../../hooks/useConfirmModal';
import { Plus, Search, Edit3, Trash2, FileText } from 'lucide-react';

export default function DocsView() {
  const dispatch = useDispatch();

  const docs = useSelector((state) => state.docs?.list || []);
  const projects = useSelector((state) => state.projects?.list || []);
  const workItems = useSelector((state) => state.workItems?.list || []);
  const people = useSelector((state) => state.people?.list || []);

  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [hoveredTask, setHoveredTask] = useState(null);

  const docHook = useDocManagement(docs, selectedProjectId);
  const { confirmState, confirmAction, closeConfirm, handleConfirm } = useConfirmModal();

  useEffect(() => {
    dispatch(fetchDocs());
    dispatch(fetchProjects());
    dispatch(fetchWorkItems());
    dispatch(fetchPeople());
  }, [dispatch]);

  const handleSaveDoc = ({ title, content }) => {
    if (docHook.activeDoc) {
      docHook.handleUpdateDoc(docHook.activeDoc.id, { title, content });
      docHook.setIsEditing(false);
    }
  };

  const handleToggleChecklist = (lineIndex, isChecked) => {
    if (!docHook.activeDoc?.content) return;
    const lines = docHook.activeDoc.content.split('\n');
    if (lines[lineIndex]) {
      lines[lineIndex] = isChecked
        ? lines[lineIndex].replace(/-\s+\[[xX]\]/, '- [ ]')
        : lines[lineIndex].replace(/-\s+\[\s\]/, '- [x]');
      docHook.handleUpdateDoc(docHook.activeDoc.id, { content: lines.join('\n') });
    }
  };

  const activeProject = projects.find((p) => p.id === docHook.activeDoc?.projectId);

  return (
    <div className="space-y-5 text-left">
      {/* Flat Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
              Dokümanlar & Bilgi Bankası
            </h1>
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500 tabular-nums">
              {docHook.filteredDocs.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Teknik standartları, PRD dokümanlarını ve ekip kılavuzlarını tek yerde yönetin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => docHook.handleCreateDoc('Yeni Doküman', selectedProjectId || projects[0]?.id || null)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer border-0 self-start sm:self-auto"
        >
          <Plus size={14} />
          <span>Yeni Doküman</span>
        </button>
      </div>

      {/* Notion-style Two-Pane Layout (zero card-in-card!) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0 min-h-[600px]">
        {/* Left Navigation & Search Pane */}
        <div className="lg:col-span-4 xl:col-span-3 lg:pr-5 lg:border-r border-slate-200/80 dark:border-slate-800/80 flex flex-col gap-3">
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full px-3 py-1.5 bg-white dark:bg-[#11141c] border border-slate-200/80 dark:border-slate-800 rounded-lg text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="" className="dark:bg-slate-900">Tüm Projeler ({docs.length})</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id} className="dark:bg-slate-900">
                {p.name}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={docHook.searchQuery}
              onChange={(e) => docHook.setSearchQuery(e.target.value)}
              placeholder="Dokümanlarda ara..."
              className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-[#11141c] border border-slate-200/80 dark:border-slate-800 rounded-lg text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <DocSidebar
            projects={projects}
            filteredDocs={docHook.filteredDocs}
            activeDocId={docHook.activeDoc?.id}
            onSelectDoc={(id) => {
              docHook.setActiveDocId(id);
              docHook.setIsEditing(false);
            }}
            onDeleteDoc={(id) => {
              confirmAction({
                title: 'Dokümanı Sil',
                message: 'Bu dokümanı silmek istediğinizden emin misiniz?',
                onConfirm: () => docHook.handleDeleteDoc(id)
              });
            }}
          />
        </div>

        {/* Right Reading / Editing Canvas */}
        <div className="lg:col-span-8 xl:col-span-9 lg:pl-8 flex flex-col min-w-0">
          {docHook.activeDoc ? (
            docHook.isEditing ? (
              <DocEditor
                initialTitle={docHook.activeDoc.title}
                initialContent={docHook.activeDoc.content}
                onSave={handleSaveDoc}
                onCancel={() => docHook.setIsEditing(false)}
              />
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80 mb-4">
                  <div className="space-y-1 min-w-0">
                    {activeProject && (
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        <span
                          className="w-2 h-2 rounded-xs"
                          style={{ backgroundColor: activeProject.color || '#6366f1' }}
                        />
                        <span>{activeProject.name}</span>
                      </div>
                    )}
                    <h2 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
                      {docHook.activeDoc.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => docHook.setIsEditing(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-medium transition-colors cursor-pointer border-0"
                    >
                      <Edit3 size={13} />
                      <span>Düzenle</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        confirmAction({
                          title: 'Dokümanı Sil',
                          message: 'Bu dokümanı silmek istediğinizden emin misiniz?',
                          onConfirm: () => docHook.handleDeleteDoc(docHook.activeDoc.id)
                        });
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer border-0 bg-transparent"
                      title="Dokümanı Sil"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <DocPreview
                  activeDoc={docHook.activeDoc}
                  workItems={workItems}
                  people={people}
                  hoveredTask={hoveredTask}
                  setHoveredTask={setHoveredTask}
                  onToggleChecklist={handleToggleChecklist}
                />
              </>
            )
          ) : (
            <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center py-12">
              <FileText size={32} className="text-slate-300 dark:text-slate-600 mb-2.5" />
              <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Doküman Seçilmedi
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Soldaki listeden bir doküman seçin veya yeni bir doküman oluşturun.
              </p>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        type={confirmState.type}
        onConfirm={handleConfirm}
        onClose={closeConfirm}
      />
    </div>
  );
}
