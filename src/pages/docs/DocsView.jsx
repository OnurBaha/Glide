import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Plus,
  Edit,
  Share2,
  Check
} from 'lucide-react';
import {
  fetchDocs,
  createDocAsync,
  updateDocAsync,
  deleteDocAsync,
  addDocCommentAsync,
  editDocCommentAsync,
  deleteDocCommentAsync
} from '../../store/slices/docsSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { fetchPeople } from '../../store/slices/peopleSlice';
import { fetchWorkItems } from '../../store/slices/workItemsSlice';

import DocSidebar from '../../components/docs/DocSidebar';
import DocEditor from '../../components/docs/DocEditor';
import DocPreview from '../../components/docs/DocPreview';
import DocLinkedItems from '../../components/docs/DocLinkedItems';
import DocComments from '../../components/docs/DocComments';
import DocLinkModal from '../../components/docs/DocLinkModal';
import ConfirmModal from '../../components/common/ConfirmModal';
import DocFilePreview from '../../components/docs/DocFilePreview';
import CreateDocModal from '../../components/docs/CreateDocModal';

export default function DocsView() {
  const dispatch = useDispatch();

  const docs = useSelector((state) => state.docs.list);
  const people = useSelector((state) => state.people.list);
  const workItems = useSelector((state) => state.workItems.list);
  const currentUser = useSelector((state) => state.auth.currentUser);
  const activeRole = useSelector((state) => state.auth.activeRole);

  const rawProjects = useSelector((state) => state.projects.list);
  const projects = useMemo(() => {
    return rawProjects.filter(p => {
      if (activeRole === 'Admin' || activeRole === 'Project Manager') return true;
      return p.members?.includes(currentUser?.id) || p.ownerId === currentUser?.id;
    });
  }, [rawProjects, activeRole, currentUser]);

  const [projectFilter, setProjectFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDocId, setActiveDocId] = useState(null);
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchDocs());
    dispatch(fetchProjects());
    dispatch(fetchPeople());
    dispatch(fetchWorkItems());
  }, [dispatch]);

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (location.state?.projectId) {
      setProjectFilter(location.state.projectId);
    }
  }, [location.state]);

  useEffect(() => {
    const projectParam = searchParams.get('project');
    if (projectParam) {
      setProjectFilter(projectParam);
    }
    const id = searchParams.get('id');
    if (id) {
      setActiveDocId(id);
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('id');
      setSearchParams(newParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const [confirmModal, setConfirmModal] = useState({ isOpen: false, docId: null, title: '' });

  const [editMode, setEditMode] = useState(false);

  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showTaskDropdown, setShowTaskDropdown] = useState(false);

  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');

  const [hoveredTask, setHoveredTask] = useState(null);

  const [commentText, setCommentText] = useState('');

  const [showLinkTaskDropdown, setShowLinkTaskDropdown] = useState(false);

  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null
  });

  const textareaRef = useRef(null);

  const filteredDocs = docs.filter((doc) => {
    if (activeRole === 'Guest' && !doc.sharedWithGuest) return false;

    const docProjId = doc.projectId || 'global';
    const projMatch = projectFilter === 'all' || docProjId === projectFilter;
    const searchMatch =
      !searchQuery.trim() ||
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.content && doc.content.toLowerCase().includes(searchQuery.toLowerCase()));
    return projMatch && searchMatch;
  });

  const activeDoc = useMemo(() => {
    if (activeDocId) {
      const found = filteredDocs.find((d) => d.id === activeDocId);
      if (found) return found;
    }
    if (filteredDocs.length > 0) {
      return filteredDocs[0];
    }
    return null;
  }, [docs, activeDocId, filteredDocs]);

  useEffect(() => {
    if (activeDoc && activeDoc.id !== activeDocId) {
      setActiveDocId(activeDoc.id);
      setEditMode(false);
    }
  }, [activeDoc, activeDocId]);

  const getTextSnippet = (md) => {
    if (!md) return 'İçerik yok';
    const plain = md.replace(/[#*`\[\]()-]/g, '').trim();
    return plain.length > 60 ? plain.slice(0, 60) + '...' : plain;
  };

  // Extract task hashtags automatically from text contents
  const autoDetectedTasks = useMemo(() => {
    if (!activeDoc || !activeDoc.content) return [];
    const matches = activeDoc.content.match(/#(task-\d+)\b/g);
    if (!matches) return [];
    const uniqueIds = [...new Set(matches.map((m) => m.slice(1)))];
    return uniqueIds;
  }, [activeDoc]);

  // Action: Toggle items checklist inside preview
  const handleToggleChecklist = (lineIndex, isChecked) => {
    if (!activeDoc) return;
    const lines = activeDoc.content.split('\n');
    const line = lines[lineIndex];

    if (isChecked) {
      lines[lineIndex] = line.replace(/-\s+\[[xX]\]/, '- [ ]');
    } else {
      lines[lineIndex] = line.replace(/-\s+\[\s*\]/, '- [x]');
    }

    dispatch(updateDocAsync({ id: activeDoc.id, content: lines.join('\n') }));
  };

  // Open Create Modal
  const handleCreatePage = () => {
    setIsCreateModalOpen(true);
  };

  // Submit Create Modal
  const handleCreateDocSubmit = (payload) => {
    const newId = payload.id || `doc-${Date.now()}`;
    dispatch(
      createDocAsync({
        ...payload,
        id: newId,
        authorId: currentUser?.id,
      })
    );
    setActiveDocId(newId);
    setEditMode(false);
  };

  // Upload file document
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setConfirmDialog({
        isOpen: true,
        title: 'Dosya Çok Büyük',
        message: 'Tarayıcı depolama limiti nedeniyle maksimum dosya boyutu 2 MB olmalıdır. Lütfen daha küçük bir dosya seçin.',
        onConfirm: () => setConfirmDialog(prev => ({ ...prev, isOpen: false }))
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const fileData = event.target.result;
      const newId = `doc-${Date.now()}`;
      const pId = projectFilter !== 'all' ? projectFilter : projects[0]?.id || 'p-1';

      dispatch(
        createDocAsync({
          id: newId,
          projectId: pId,
          title: file.name,
          isFile: true,
          fileData,
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          authorId: currentUser?.id,
        })
      );
      setActiveDocId(newId);
      setEditMode(false);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAttachFile = (file) => {
    if (!file || !activeDoc) return;

    if (file.size > 2 * 1024 * 1024) {
      setConfirmDialog({
        isOpen: true,
        title: 'Dosya Çok Büyük',
        message: 'Tarayıcı depolama limiti nedeniyle maksimum dosya boyutu 2 MB olmalıdır. Lütfen daha küçük bir dosya seçin.',
        onConfirm: () => setConfirmDialog(prev => ({ ...prev, isOpen: false }))
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const fileData = event.target.result;
      const newAttachment = {
        id: `att-${Date.now()}`,
        name: file.name,
        type: file.type,
        size: file.size,
        data: fileData
      };

      const currentAttachments = activeDoc.attachments || [];
      dispatch(
        updateDocAsync({
          id: activeDoc.id,
          attachments: [...currentAttachments, newAttachment]
        })
      );
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteAttachment = (attachmentId) => {
    if (!activeDoc) return;
    const currentAttachments = activeDoc.attachments || [];
    const updated = currentAttachments.filter(att => att.id !== attachmentId);
    dispatch(
      updateDocAsync({
        id: activeDoc.id,
        attachments: updated
      })
    );
  };

  // Export document function
  const handleExportDoc = () => {
    if (!activeDoc) return;
    if (activeDoc.isFile) {
      const link = document.createElement('a');
      link.href = activeDoc.fileData;
      link.download = activeDoc.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // PDF Export
      const toAscii = (text) => {
        if (!text) return '';
        const mapping = {
          'ı': 'i', 'İ': 'I',
          'ş': 's', 'Ş': 'S',
          'ğ': 'g', 'Ğ': 'G',
          'ç': 'c', 'Ç': 'C',
          'ö': 'o', 'Ö': 'O',
          'ü': 'u', 'Ü': 'U'
        };
        return text.replace(/[ışğçöüİŞĞÇÖÜ]/g, match => mapping[match] || match);
      };

      const loadJsPDF = () => {
        return new Promise((resolve) => {
          if (window.jspdf) {
            resolve(window.jspdf);
            return;
          }
          const script = document.createElement('script');
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
          script.onload = () => resolve(window.jspdf);
          document.head.appendChild(script);
        });
      };

      loadJsPDF().then((jspdf) => {
        const doc = new jspdf.jsPDF();
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.text(toAscii(activeDoc.title || 'Belge'), 20, 20);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        
        const lines = doc.splitTextToSize(toAscii(activeDoc.content || ''), 170);
        doc.text(lines, 20, 35);
        
        const pdfBlob = doc.output('blob');
        const url = URL.createObjectURL(pdfBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${activeDoc.title || 'belge'}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      });
    }
  };

  // Delete document
  const handleDeletePage = (id, e) => {
    e.stopPropagation();
    setConfirmDialog({
      isOpen: true,
      title: 'Belgeyi Sil',
      message: 'Bu belgeyi silmek istediğinize emin misiniz?',
      onConfirm: () => {
        dispatch(deleteDocAsync(id));
        if (activeDocId === id) {
          setActiveDocId(null);
          setEditMode(false);
        }
        setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
      }
    });
  };

  // Comments addition
  const handleAddComment = (e) => {
    e.preventDefault();
    if (!commentText.trim() || !activeDoc) return;

    dispatch(
      addDocCommentAsync({
        docId: activeDoc.id,
        userId: currentUser?.id || 'guest',
        userName: currentUser?.name || 'Anonim Üye',
        avatar: currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
        text: commentText.trim(),
      })
    );

    setCommentText('');
  };

  // Comments editing
  const handleEditComment = (commentId, newText) => {
    if (!newText.trim() || !activeDoc) return;
    dispatch(
      editDocCommentAsync({
        docId: activeDoc.id,
        commentId,
        text: newText.trim(),
      })
    );
  };

  // Comments deletion
  const handleDeleteComment = (commentId) => {
    if (!activeDoc) return;

    setConfirmDialog({
      isOpen: true,
      title: 'Yorumu Sil',
      message: 'Bu yorumu silmek istediğinize emin misiniz?',
      onConfirm: () => {
        dispatch(
          deleteDocCommentAsync({
            docId: activeDoc.id,
            commentId,
          })
        );
        setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
      }
    });
  };

  // Action: Attach task
  const handleLinkTask = (taskId) => {
    if (!activeDoc) return;
    const currentLinked = activeDoc.linkedWorkItemIds || [];
    if (!currentLinked.includes(taskId)) {
      dispatch(
        updateDocAsync({
          id: activeDoc.id,
          linkedWorkItemIds: [...currentLinked, taskId],
        })
      );
    }
    setShowLinkTaskDropdown(false);
  };

  // Action: Detach task
  const handleUnlinkTask = (taskId) => {
    if (!activeDoc) return;
    const currentLinked = activeDoc.linkedWorkItemIds || [];
    dispatch(
      updateDocAsync({
        id: activeDoc.id,
        linkedWorkItemIds: currentLinked.filter((id) => id !== taskId),
      })
    );
  };

  // Inline cursor helpers
  const insertAtCursor = (markdownText) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentText = textarea.value;

    const before = currentText.substring(0, start);
    const after = currentText.substring(end, currentText.length);
    const newContent = before + markdownText + after;

    dispatch(updateDocAsync({ id: activeDoc.id, content: newContent }));

    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + markdownText.length;
    }, 10);
  };

  // Submit link modal
  const handleLinkModalSubmit = (e) => {
    e.preventDefault();
    if (linkUrl.trim()) {
      const title = linkTitle.trim() || 'Link';
      insertAtCursor(`[${title}](${linkUrl.trim()})`);
    }
    setShowLinkModal(false);
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6 text-left">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-md backdrop-blur-md">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/10 text-sky-500 flex items-center justify-center shrink-0 border border-sky-500/20">
              <BookOpen size={22} />
            </div>
            <span>Wiki & Belgeler</span>
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1 pl-13">
            Çalışma alanı belgeleri, mimari notlar ve ekip yönergelerini yönetin ve paylaşın.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {activeDoc && (
            <button 
              type="button"
              onClick={handleExportDoc} 
              className="px-5 py-2.5 bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 hover:from-sky-400 hover:to-purple-500 text-white font-extrabold text-xs rounded-2xl shadow-md hover:shadow-indigo-500/20 hover:scale-105 transition-all cursor-pointer border-none flex items-center gap-2 active:scale-95"
            >
              <Share2 size={15} />
              <span>Belgeyi Dışa Aktar</span>
            </button>
          )}
        </div>
      </div>

      {/* TOP SECTION: Expanded Paginated Document Drawer & Filter Toolbar */}
      <DocSidebar
        projects={projects}
        projectFilter={projectFilter}
        setProjectFilter={setProjectFilter}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filteredDocs={filteredDocs}
        activeDocId={activeDocId}
        onSelectDoc={(id) => {
          setActiveDocId(id);
          setEditMode(false);
        }}
        onDeleteDoc={handleDeletePage}
        getTextSnippet={getTextSnippet}
        onOpenCreateModal={() => setIsCreateModalOpen(true)}
      />

      {/* CENTER SECTION: Full-Width Rich Document Reader / Editor Workspace */}
      <div className="w-full bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-md rounded-3xl p-6 sm:p-10 min-h-[550px] text-left">
        {activeDoc ? (
          <div className="flex flex-col h-full">
            {/* Editor Header Panel */}
            <div className="flex flex-wrap justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4 mb-6 gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
                  {activeDoc.isFile ? '📁 Dosya Belgesi' : '📝 Metin Belgesi'}
                </span>
              </div>

              {/* Right Side: Action controls */}
              <div className="flex items-center gap-3">
                {/* Share option */}
                {activeRole !== 'Guest' && (
                  <button
                    onClick={() =>
                      dispatch(
                        updateDocAsync({
                          id: activeDoc.id,
                          sharedWithGuest: !activeDoc.sharedWithGuest,
                        })
                      )
                    }
                    className={`text-xs font-bold px-3.5 py-2 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer ${
                      activeDoc.sharedWithGuest
                        ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Share2 size={13} />
                    <span>{activeDoc.sharedWithGuest ? 'Paylaşıldı' : 'Gizli'}</span>
                  </button>
                )}

                {/* Edit/Done button */}
                {activeRole !== 'Guest' && (
                  <button
                    onClick={() => setEditMode(!editMode)}
                    className={`text-xs font-extrabold px-4 py-2 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                      editMode
                        ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-500'
                        : 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-500'
                    }`}
                  >
                    {editMode ? (
                      <>
                        <Check size={14} />
                        <span>Tamamlandı</span>
                      </>
                    ) : (
                      <>
                        <Edit size={14} />
                        <span>Düzenle</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {editMode ? (
              <DocEditor
                activeDoc={activeDoc}
                textareaRef={textareaRef}
                insertAtCursor={insertAtCursor}
                showUserDropdown={showUserDropdown}
                setShowUserDropdown={setShowUserDropdown}
                showTaskDropdown={showTaskDropdown}
                setShowTaskDropdown={setShowTaskDropdown}
                people={people}
                workItems={workItems}
                onContentChange={(val) => dispatch(updateDocAsync({ id: activeDoc.id, content: val }))}
                onTitleChange={(val) => dispatch(updateDocAsync({ id: activeDoc.id, title: val }))}
                onOpenLinkModal={() => {
                  setLinkTitle('');
                  setLinkUrl('');
                  setShowLinkModal(true);
                }}
                onAttachFile={handleAttachFile}
                onDeleteAttachment={handleDeleteAttachment}
              />
            ) : activeDoc.isFile ? (
              <div className="flex-1 flex flex-col min-h-0 overflow-y-auto gap-4">
                <DocFilePreview activeDoc={activeDoc} />
                {activeDoc.content && activeDoc.content.trim() && (
                  <div className="bg-slate-50 dark:bg-slate-800/60 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 mt-2">
                    <h5 className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-3 text-left">
                      📝 Belge Açıklaması / Metin İçeriği
                    </h5>
                    <DocPreview
                      activeDoc={activeDoc}
                      workItems={workItems}
                      people={people}
                      hoveredTask={hoveredTask}
                      setHoveredTask={setHoveredTask}
                      onToggleChecklist={handleToggleChecklist}
                    />
                  </div>
                )}
              </div>
            ) : (
              <DocPreview
                activeDoc={activeDoc}
                workItems={workItems}
                people={people}
                hoveredTask={hoveredTask}
                setHoveredTask={setHoveredTask}
                onToggleChecklist={handleToggleChecklist}
              />
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 py-20 text-center">
            <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
              <BookOpen size={32} className="text-slate-400 animate-pulse" />
            </div>
            <h3 className="text-base font-extrabold text-slate-700 dark:text-slate-200">Görüntülenecek Belge Seçilmedi</h3>
            <p className="text-xs font-medium text-slate-400 mt-1 max-w-sm">Yukarıdaki listeden bir belge seçin veya hemen yeni bir belge oluşturun.</p>
            <button 
              onClick={handleCreatePage} 
              className="mt-5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-md hover:scale-105 transition-all cursor-pointer border-none flex items-center gap-2"
            >
              <Plus size={14} />
              <span>Yeni Belge Oluştur</span>
            </button>
          </div>
        )}
      </div>

      {/* BOTTOM SECTION: 2 Wide Equal Columns (Linked Work Items & Page Comments) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full items-stretch">
        <DocLinkedItems
          activeDoc={activeDoc}
          workItems={workItems}
          projects={projects}
          autoDetectedTasks={autoDetectedTasks}
          showLinkTaskDropdown={showLinkTaskDropdown}
          setShowLinkTaskDropdown={setShowLinkTaskDropdown}
          onLinkTask={handleLinkTask}
          onUnlinkTask={handleUnlinkTask}
        />

        <DocComments
          activeDoc={activeDoc}
          commentText={commentText}
          setCommentText={setCommentText}
          onSubmitComment={handleAddComment}
          currentUser={currentUser}
          activeRole={activeRole}
          onEditComment={handleEditComment}
          onDeleteComment={handleDeleteComment}
        />
      </div>

      <DocLinkModal
        isOpen={showLinkModal}
        onClose={() => setShowLinkModal(false)}
        onSubmit={handleLinkModalSubmit}
        linkTitle={linkTitle}
        setLinkTitle={setLinkTitle}
        linkUrl={linkUrl}
        setLinkUrl={setLinkUrl}
      />

      <ConfirmModal
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
      />

      <CreateDocModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateDocSubmit}
        projects={projects}
        projectFilter={projectFilter}
      />
    </div>
  );
}