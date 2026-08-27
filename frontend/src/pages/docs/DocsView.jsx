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
import { Plus, Search, Edit3, Trash2, Save, FileText } from 'lucide-react';

export default function DocsView() {
  const dispatch = useDispatch();

  const docs = useSelector((state) => state.docs.list);
  const projects = useSelector((state) => state.projects.list);
  const workItems = useSelector((state) => state.workItems.list);
  const people = useSelector((state) => state.people.list);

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

  const handleSaveDocContent = (content) => {
    if (docHook.activeDoc) {
      docHook.handleUpdateDoc(docHook.activeDoc.id, { content });
      docHook.setIsEditing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Dokümanlar & Bilgi Bankası
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Proje dokümanlarını, PRD'leri ve kılavuzları ekip içinde ortaklaşa oluşturun.
          </p>
        </div>

        <button
          onClick={() => docHook.handleCreateDoc('Yeni Doküman', selectedProjectId || projects[0]?.id || 'proj-1')}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          Yeni Doküman
        </button>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[720px]">
        {/* Sidebar */}
        <div className="lg:col-span-4 bg-white dark:bg-[#0c101d] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-sm flex flex-col overflow-hidden">
          <div className="relative mb-3">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={docHook.searchQuery}
              onChange={(e) => docHook.setSearchQuery(e.target.value)}
              placeholder="Dokümanlarda ara..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>

          <DocSidebar
            docs={docHook.filteredDocs}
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

        {/* Content Area */}
        <div className="lg:col-span-8 bg-white dark:bg-[#0c101d] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm flex flex-col overflow-hidden relative">
          {docHook.activeDoc ? (
            <>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {docHook.activeDoc.title}
                </h2>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => docHook.setIsEditing(!docHook.isEditing)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    {docHook.isEditing ? 'Önizleme' : 'Düzenle'}
                  </button>

                  <button
                    onClick={() => {
                      confirmAction({
                        title: 'Dokümanı Sil',
                        message: 'Bu dokümanı silmek istediğinizden emin misiniz?',
                        onConfirm: () => docHook.handleDeleteDoc(docHook.activeDoc.id)
                      });
                    }}
                    className="p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar">
                {docHook.isEditing ? (
                  <DocEditor
                    initialContent={docHook.activeDoc.content}
                    onSave={handleSaveDocContent}
                  />
                ) : (
                  <DocPreview
                    activeDoc={docHook.activeDoc}
                    workItems={workItems}
                    people={people}
                    hoveredTask={hoveredTask}
                    setHoveredTask={setHoveredTask}
                  />
                )}
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <FileText className="w-12 h-12 text-slate-300 mb-3" />
              <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">
                Doküman Seçilmedi
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Sol taraftan bir doküman seçin veya yeni bir doküman oluşturun.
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