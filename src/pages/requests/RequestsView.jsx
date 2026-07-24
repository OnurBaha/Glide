import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchRequests, 
  updateRequestStatusAsync, 
  createRequestAsync,
  softDeleteRequestAsync,
  deleteRequestAsync,
  emptyTrashAsync,
  restoreRequestFromTrashAsync
} from '../../store/slices/requestsSlice';
import { fetchAutomations } from '../../store/slices/automationsSlice';
import CreateRequestForm from '../../components/requests/CreateRequestForm';
import RequestTable from '../../components/requests/RequestTable';
import ConvertRequestModal from '../../components/requests/ConvertRequestModal';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { ShieldCheck, Plus } from 'lucide-react';

export default function RequestsView() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchRequests());
    dispatch(fetchAutomations());
  }, [dispatch]);

  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedRequestId, setSelectedRequestId] = useState(null);

  useEffect(() => {
    const id = searchParams.get('id');
    if (id) {
      setSelectedRequestId(id);
      
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('id');
      setSearchParams(newParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const requests = useSelector((state) => state.requests.list);
  const automations = useSelector((state) => state.automations.list) || [];
  const people = useSelector((state) => state.people.list);
  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);

  const rawProjects = useSelector((state) => state.projects.list);
  const projects = useMemo(() => {
    return rawProjects.filter(p => {
      if (activeRole === 'Admin') return true;
      return p.members?.includes(currentUser?.id) || p.ownerId === currentUser?.id;
    });
  }, [rawProjects, activeRole, currentUser]);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [decliningReq, setDecliningReq] = useState(null);
  const [declineReasonText, setDeclineReasonText] = useState('');

  const requestType = 'public';
  const [targetProjectId, setTargetProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [requesterName, setRequesterName] = useState('');
  const [requesterEmail, setRequesterEmail] = useState('');
  const [attachments, setAttachments] = useState([]);

  useEffect(() => {
    if (currentUser) {
      setRequesterName(currentUser.name || '');
      setRequesterEmail(currentUser.email || '');
    }
  }, [currentUser]);

  useEffect(() => {
    if (activeRole !== 'Guest') {
      if (targetProjectId) {
        const selectedProj = projects.find(p => p.id === targetProjectId);
        if (selectedProj) {
          const owner = people.find(p => p.id === selectedProj.ownerId);
          if (owner) {
            setRequesterName(owner.name);
            setRequesterEmail(owner.email);
            return;
          }
        }
      }
      
      if (currentUser) {
        setRequesterName(currentUser.name || '');
        setRequesterEmail(currentUser.email || '');
      }
    }
  }, [targetProjectId, projects, people, activeRole, currentUser]);

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const [statusTab, setStatusTab] = useState('pending'); 
  const [typeFilter, setTypeFilter] = useState('all'); 
  const [searchQuery, setSearchQuery] = useState('');
  const [tabGroup, setTabGroup] = useState('inbox'); 
  const [projectFilter, setProjectFilter] = useState('all');

  const [convertingReq, setConvertingReq] = useState(null);
  const [assigneeId, setAssigneeId] = useState('');
  const [targetStatus, setTargetStatus] = useState('todo');
  const [targetPriority, setTargetPriority] = useState('MEDIUM');
  const [dueDate, setDueDate] = useState('');
  const [tagsString, setTagsString] = useState('Müşteri Talebi');

  useBodyScrollLock(!!(isCreateModalOpen || convertingReq || reqToPermanentDelete || isConfirmEmptyTrashOpen));

  const validateField = (name, value) => {
    let error = '';
    if (name === 'title' && !value.trim()) {
      error = 'Talep başlığı boş bırakılamaz.';
    }
    setErrors(prev => ({ ...prev, [name]: error }));
    return error;
  };

  const handleBlur = (name, value) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, value);
  };

  const handleInputChange = (name, value, setter) => {
    setter(value);
    if (touched[name]) {
      validateField(name, value);
    }
  };

  const getPriorityLabel = (prio) => {
    switch (prio) {
      case 'HIGH': return 'Yüksek';
      case 'LOW': return 'Düşük';
      default: return 'Orta';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const titleErr = validateField('title', title);

    setTouched({
      title: true
    });

    if (titleErr) {
      return;
    }

    dispatch(createRequestAsync({
      projectId: targetProjectId,
      title,
      desc,
      requester: 'usr-5',
      requesterName,
      requesterEmail,
      type: 'public',
      priority,
      createdBy: currentUser?.id || 'usr-5',
      customerResponded: false,
      attachments
    }));

    setTitle('');
    setDesc('');
    setPriority('MEDIUM');
    setAttachments([]);
    if (currentUser) {
      setRequesterName(currentUser.name || '');
      setRequesterEmail(currentUser.email || '');
    }
    setTouched({});
    setErrors({});
    setSubmitSuccess(true);
    setTimeout(() => {
      setSubmitSuccess(false);
      setIsCreateModalOpen(false); 
    }, 1000);
  };

  const handleAcceptRequest = (id) => {
    dispatch(updateRequestStatusAsync({ id, status: 'approved' }));
  };

  const [reqToSoftDelete, setReqToSoftDelete] = useState(null);
  const [reqToPermanentDelete, setReqToPermanentDelete] = useState(null);
  const [isConfirmEmptyTrashOpen, setIsConfirmEmptyTrashOpen] = useState(false);

  const handleSoftDeleteRequest = (id) => {
    const req = requests.find(r => r.id === id);
    if (req) {
      setReqToSoftDelete(req);
    }
  };

  const confirmSoftDelete = () => {
    if (reqToSoftDelete) {
      dispatch(softDeleteRequestAsync(reqToSoftDelete.id));
      setReqToSoftDelete(null);
    }
  };

  const handlePermanentDeleteRequest = (id) => {
    const req = requests.find(r => r.id === id);
    if (req) {
      setReqToPermanentDelete(req);
    }
  };

  const confirmPermanentDelete = () => {
    if (reqToPermanentDelete) {
      dispatch(deleteRequestAsync(reqToPermanentDelete.id));
      setReqToPermanentDelete(null);
    }
  };

  const handleEmptyTrash = () => {
    dispatch(emptyTrashAsync());
    setIsConfirmEmptyTrashOpen(false);
  };

  const handleRestoreFromTrash = (id) => {
    dispatch(restoreRequestFromTrashAsync(id));
  };

  const handleDeclineRequest = (req) => {
    setDecliningReq(req);
    setDeclineReasonText('');
  };

  const submitDeclineReason = (e) => {
    e.preventDefault();
    if (!decliningReq) return;

    dispatch(updateRequestStatusAsync({
      id: decliningReq.id,
      status: 'declined',
      declineReason: declineReasonText.trim() || null
    }));

    setDecliningReq(null);
    setDeclineReasonText('');
  };

  const handleRestoreRequest = (id) => {
    dispatch(updateRequestStatusAsync({ id, status: 'pending' }));
  };

  const handleMarkResponded = (id) => {
    dispatch(updateRequestStatusAsync({ id, customerResponded: true }));
  };

  const handleArchiveRequest = (id, archived) => {
    dispatch(updateRequestStatusAsync({ id, archived }));
    const req = requests.find(r => r.id === id);
    if (req) {
      const targetStatus = req.status === 'accepted' ? 'approved' : (req.status || 'pending');
      if (archived) {
        setTabGroup('archive');
        setStatusTab(targetStatus);
      } else {
        setTabGroup('inbox');
        setStatusTab(targetStatus);
      }
    }
  };

  const openConversion = (req) => {
    setConvertingReq(req);

    const projectAutomations = automations.filter(a => a.projectId === req.projectId && a.active);
    const intakeAssignRule = projectAutomations.find(a => a.trigger === 'intake_accepted' && a.action?.type === 'auto_assign');
    
    let defaultAssignee = people[0]?.id || '';
    if (intakeAssignRule && intakeAssignRule.action?.assigneeId) {
      defaultAssignee = intakeAssignRule.action.assigneeId;
    }

    setAssigneeId(defaultAssignee);
    setTargetPriority(req.priority || 'MEDIUM');
    setTargetStatus('todo');
    setDueDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    setTagsString(req.type === 'public' ? 'Müşteri Talebi, Dış Talep' : 'İç Talep, Ekip');
  };

  const handleConvertSubmit = (e) => {
    e.preventDefault();
    if (!convertingReq) return;

    const newTaskId = `task-${Date.now()}`;
    const tagsArray = tagsString
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    dispatch(createWorkItem({
      id: newTaskId,
      projectId: convertingReq.projectId,
      title: convertingReq.title,
      desc: convertingReq.description || '',
      status: targetStatus,
      assigneeId,
      priority: targetPriority,
      dueDate,
      tags: tagsArray
    }));

    dispatch(updateRequestStatusAsync({
      id: convertingReq.id,
      status: 'converted',
      convertedWorkItemId: newTaskId
    }));

    setConvertingReq(null);
  };

  const handleAddComment = (requestId, commentText, attachment = null) => {
    const activeReq = requests.find(r => r.id === requestId);
    if (activeReq) {
      const newComment = {
        id: `comment-${Date.now()}`,
        userId: currentUser?.id || 'u-anonymous',
        userName: currentUser?.name || 'Anonim',
        userAvatar: currentUser?.avatar || '',
        text: commentText,
        date: new Date().toISOString(),
        attachment
      };
      dispatch(updateRequestStatusAsync({
        id: requestId,
        comments: [...(activeReq.comments || []), newComment]
      }));
    }
  };

  const handleForwardToPM = (id) => {
    dispatch(updateRequestStatusAsync({ id, forwardedToPM: true }));
  };

  const getRequestDirection = (req) => {
    if (req.createdBy === currentUser?.id) {
      return 'sent';
    }
    if (req.email === currentUser?.email) {
      return 'received';
    }
    const creator = people.find(p => p.id === req.createdBy);
    const isFromAdmin = creator && creator.role !== 'Guest';
    return (activeRole === 'Guest')
      ? (isFromAdmin ? 'received' : 'sent')
      : (isFromAdmin ? 'sent' : 'received');
  };

  const filteredRequests = useMemo(() => {
    const filtered = requests.filter(req => {
      
      if (activeRole === 'Guest' && currentUser) {
        const isMyRequest = req.requester === currentUser.id || req.email === currentUser.email || req.createdBy === currentUser.id;
        if (!isMyRequest) return false;
      }

      if (activeRole === 'Member' && currentUser) {
        const proj = projects.find(p => p.id === req.projectId);
        if (!proj || !proj.members || !proj.members.includes(currentUser.id)) {
          return false;
        }
      }

      if (activeRole === 'Project Manager' && currentUser) {
        const creator = people.find(p => p.id === req.createdBy);
        const isGuest = creator && creator.role === 'Guest';
        if (isGuest && !req.forwardedToPM) {
          return false;
        }
      }

      if (selectedRequestId && req.id === selectedRequestId) {
        return true;
      }

      if (statusTab !== 'all') {
        const isMatch = req.status === statusTab || (statusTab === 'approved' && req.status === 'accepted');
        if (!isMatch) return false;
      }

      const reqType = req.type || (req.requester === 'usr-5' ? 'public' : 'internal');
      if (typeFilter !== 'all' && reqType !== typeFilter) return false;

      const reqProjectId = req.projectId || 'p-1';
      if (projectFilter !== 'all' && reqProjectId !== projectFilter) return false;

      if (tabGroup === 'trash') {
        if (!req.deleted) return false;
      } else {
        if (req.deleted) return false;

        if (tabGroup === 'archive') {
          if (!req.archived) return false;
        } else {
          if (req.archived) return false;
        }
      }

      if (tabGroup !== 'archive' && tabGroup !== 'trash') {
        const direction = getRequestDirection(req);

        if (tabGroup === 'inbox' && direction !== 'received') return false;
        if (tabGroup === 'outbox' && direction !== 'sent') return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = req.title?.toLowerCase().includes(q);
        const descMatch = req.description?.toLowerCase().includes(q);
        const requesterNameMatch = req.requesterName?.toLowerCase().includes(q);
        const requesterEmailMatch = req.email?.toLowerCase().includes(q);
        if (!titleMatch && !descMatch && !requesterNameMatch && !requesterEmailMatch) return false;
      }

      return true;
    });

    return filtered.sort((a, b) => {
      const dateA = a.date ? new Date(a.date) : new Date(0);
      const dateB = b.date ? new Date(b.date) : new Date(0);
      return dateB - dateA;
    });
  }, [requests, statusTab, typeFilter, searchQuery, activeRole, currentUser, tabGroup, people, projectFilter, projects, selectedRequestId]);

  const counts = useMemo(() => {
    const res = { pending: 0, approved: 0, declined: 0, converted: 0, all: 0 };
    requests.forEach(req => {
      if (activeRole === 'Guest' && currentUser) {
        const isMyRequest = req.requester === currentUser.id || req.email === currentUser.email || req.createdBy === currentUser.id;
        if (!isMyRequest) return;
      }

      if (activeRole === 'Member' && currentUser) {
        const proj = projects.find(p => p.id === req.projectId);
        if (!proj || !proj.members || !proj.members.includes(currentUser.id)) {
          return;
        }
      }

      if (activeRole === 'Project Manager' && currentUser) {
        const creator = people.find(p => p.id === req.createdBy);
        const isGuest = creator && creator.role === 'Guest';
        if (isGuest && !req.forwardedToPM) {
          return;
        }
      }

      const reqProjectId = req.projectId || 'p-1';
      if (projectFilter !== 'all' && reqProjectId !== projectFilter) return;

      if (tabGroup === 'trash') {
        if (!req.deleted) return;
      } else {
        if (req.deleted) return;

        if (tabGroup === 'archive') {
          if (!req.archived) return;
        } else {
          if (req.archived) return;
        }
      }

      if (tabGroup !== 'archive' && tabGroup !== 'trash') {
        const direction = getRequestDirection(req);

        if (tabGroup === 'inbox' && direction !== 'received') return;
        if (tabGroup === 'outbox' && direction !== 'sent') return;
      }

      res.all++;
      if (req.status === 'pending') res.pending++;
      else if (req.status === 'approved' || req.status === 'accepted') res.approved++;
      else if (req.status === 'declined') res.declined++;
      else if (req.status === 'converted') res.converted++;
    });
    return res;
  }, [requests, activeRole, currentUser, tabGroup, people, projectFilter, projects]);

  const pendingInboxCount = useMemo(() => {
    return requests.filter(req => {
      if (activeRole === 'Guest' && currentUser) {
        const isMyRequest = req.requester === currentUser.id || req.email === currentUser.email || req.createdBy === currentUser.id;
        if (!isMyRequest) return false;
      }

      if (activeRole === 'Member' && currentUser) {
        const proj = projects.find(p => p.id === req.projectId);
        if (!proj || !proj.members || !proj.members.includes(currentUser.id)) {
          return false;
        }
      }

      if (activeRole === 'Project Manager' && currentUser) {
        const creator = people.find(p => p.id === req.createdBy);
        const isGuest = creator && creator.role === 'Guest';
        if (isGuest && !req.forwardedToPM) {
          return false;
        }
      }
      if (req.status !== 'pending') return false;
      if (req.archived) return false;
      const direction = getRequestDirection(req);
      if (direction !== 'received') return false;
      return true;
    }).length;
  }, [requests, activeRole, currentUser, people, projects]);

  const priorityColors = {
    HIGH: 'bg-rose-50 border-rose-200 text-rose-600',
    MEDIUM: 'bg-amber-50 border-amber-200 text-amber-600',
    LOW: 'bg-slate-50 border-slate-200 text-slate-600'
  };

  return (
    <div className="view-container h-[calc(100vh-100px)] lg:h-[calc(100vh-130px)] flex flex-col overflow-hidden gap-6 pb-4">
      
      <div className="premium-card bg-gradient-to-r from-brand-teal/10 via-brand-blue/5 to-transparent border-l-4 border-l-brand-teal flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 py-3 px-5 shadow-xs relative overflow-hidden rounded-2xl z-0">
        
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-teal/5 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-brand-cyan/5 rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="flex-1 text-left">
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1 bg-brand-teal/10 text-brand-teal rounded-lg">
              <ShieldCheck className="w-4 h-4 animate-pulse" />
            </span>
            <h2 className="text-xs font-black tracking-wider uppercase text-slate-800">
              MÜŞTERİ TALEPLERİ & TRIAGE
            </h2>
          </div>
          <p className="text-[10px] text-slate-500 font-light leading-relaxed max-w-xl">
            Talepleri ekleyin, müşteri yanıtlarını takip edin ve onaylanan istekleri iş öğesine dönüştürün.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setTabGroup('inbox');
            setStatusTab('pending');
          }}
          className="flex items-center gap-2 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-xl border border-amber-200 transition-all active:scale-[0.97] cursor-pointer shrink-0"
        >
          <span className="text-[9px] text-amber-600 font-bold uppercase tracking-wider">Bekleyen</span>
          <span className="text-sm font-black text-amber-600">{pendingInboxCount}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTargetProjectId('');
            setIsCreateModalOpen(true);
          }}
          className="premium-btn py-2.5 px-4.5 bg-brand-teal hover:bg-brand-teal/90 text-white font-extrabold text-[10px] rounded-xl shadow-md transition-all active:scale-[0.97] border-none flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus size={12} />
          <span>Talep Oluştur</span>
        </button>
      </div>

      <div className="w-full flex-1 min-h-0">
        <RequestTable
          filteredRequests={filteredRequests}
          projects={projects}
          people={people}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          statusTab={statusTab}
          setStatusTab={setStatusTab}
          typeFilter={typeFilter}
          setTypeFilter={setTypeFilter}
          counts={counts}
          onDeclineRequest={handleDeclineRequest}
          onAcceptRequest={handleAcceptRequest}
          onOpenConversion={openConversion}
          onRestoreRequest={handleRestoreRequest}
          onDeleteRequest={handleSoftDeleteRequest}
          onRestoreFromTrash={handleRestoreFromTrash}
          onDeletePermanently={handlePermanentDeleteRequest}
          onEmptyTrash={() => setIsConfirmEmptyTrashOpen(true)}
          priorityColors={priorityColors}
          getPriorityLabel={getPriorityLabel}
          activeRole={activeRole}
          tabGroup={tabGroup}
          setTabGroup={setTabGroup}
          onMarkResponded={handleMarkResponded}
          onArchiveRequest={handleArchiveRequest}
          projectFilter={projectFilter}
          setProjectFilter={setProjectFilter}
          currentUser={currentUser}
          onAddComment={handleAddComment}
          onForwardToPM={handleForwardToPM}
          selectedId={selectedRequestId}
          setSelectedId={setSelectedRequestId}
        />
      </div>

      <ConvertRequestModal
        convertingReq={convertingReq}
        onClose={() => setConvertingReq(null)}
        onSubmit={handleConvertSubmit}
        projects={projects}
        people={people}
        assigneeId={assigneeId}
        setAssigneeId={setAssigneeId}
        targetStatus={targetStatus}
        setTargetStatus={setTargetStatus}
        targetPriority={targetPriority}
        setTargetPriority={setTargetPriority}
        dueDate={dueDate}
        setDueDate={setDueDate}
        tagsString={tagsString}
        setTagsString={setTagsString}
      />

      {isCreateModalOpen && (
        <div 
          onClick={() => setIsCreateModalOpen(false)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[300] p-4 sm:p-6 overflow-y-auto no-scrollbar animate-in fade-in duration-200"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden border border-slate-200/80 dark:border-slate-800 flex flex-col max-h-[85vh] overflow-y-auto no-scrollbar my-auto text-left animate-in zoom-in-95 duration-200"
          >
            
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Yeni Talep İsteği Gönder</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors border-none bg-transparent cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[80vh] flex flex-col gap-4">
              
              <div className="flex flex-col gap-1 text-left">
                <label className="text-[10px] font-bold text-brand-teal uppercase tracking-wider block mb-1">
                  💼 İşi / Projeyi Seçin
                </label>
                <select
                  value={targetProjectId}
                  onChange={(e) => setTargetProjectId(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan/20 transition-all font-medium text-slate-700 cursor-pointer"
                >
                  <option value="">-- İşi / Projeyi Seçiniz --</option>
                  {projects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      {proj.name} ({proj.org})
                    </option>
                  ))}
                </select>
              </div>

              {targetProjectId ? (
                <CreateRequestForm
                  requestType={requestType}
                  submitSuccess={submitSuccess}
                  targetProjectId={targetProjectId}
                  setTargetProjectId={setTargetProjectId}
                  title={title}
                  setTitle={setTitle}
                  desc={desc}
                  setDesc={setDesc}
                  priority={priority}
                  setPriority={setPriority}
                  requesterName={requesterName}
                  setRequesterName={setRequesterName}
                  requesterEmail={requesterEmail}
                  setRequesterEmail={setRequesterEmail}
                  projects={projects}
                  people={people}
                  errors={errors}
                  touched={touched}
                  onBlur={handleBlur}
                  onInputChange={handleInputChange}
                  onSubmit={handleSubmit}
                  getPriorityLabel={getPriorityLabel}
                  activeRole={activeRole}
                  currentUser={currentUser}
                  attachments={attachments}
                  setAttachments={setAttachments}
                />
              ) : (
                <div className="p-6 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-2xl">
                  Talep formunu açmak için lütfen önce bir İş / Proje seçin.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {decliningReq && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100 flex flex-col animate-scale-up">
            
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center text-left">
              <h3 className="text-xs font-bold text-rose-600 uppercase tracking-wider">Talebi Reddet</h3>
              <button
                onClick={() => setDecliningReq(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors border-none bg-transparent cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={submitDeclineReason} className="p-6 flex flex-col gap-4 text-left">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Talep Başlığı</span>
                <span className="text-xs font-bold text-slate-800">{decliningReq.title}</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="declineReasonText" className="text-[10px] font-bold text-brand-teal uppercase tracking-wider">Reddetme Nedeni / Müşteri Mesajı</label>
                <textarea
                  id="declineReasonText"
                  rows="4"
                  value={declineReasonText}
                  onChange={(e) => setDeclineReasonText(e.target.value)}
                  placeholder="Müşteriye iletilecek reddedilme gerekçesini buraya yazın (isteğe bağlı)..."
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan/20 transition-all font-light text-slate-700 leading-relaxed resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 mt-2">
                <button
                  type="button"
                  onClick={() => setDecliningReq(null)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs px-4 py-2 rounded-xl transition-all active:scale-[0.98] border-none cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all active:scale-[0.98] border-none cursor-pointer shadow-sm"
                >
                  Talebi Reddet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {reqToSoftDelete && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100 flex flex-col animate-scale-up text-left">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xs font-bold text-rose-600 uppercase tracking-wider">Talebi Çöpe Taşı</h3>
              <button
                onClick={() => setReqToSoftDelete(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors border-none bg-transparent cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <p className="text-xs text-slate-600 font-light leading-relaxed">
                <strong>"{reqToSoftDelete.title}"</strong> başlıklı talebi çöp kutusuna taşımak istediğinize emin misiniz?
              </p>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 mt-2">
                <button
                  type="button"
                  onClick={() => setReqToSoftDelete(null)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs px-4 py-2 rounded-xl transition-all active:scale-[0.98] border-none cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="button"
                  onClick={confirmSoftDelete}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all active:scale-[0.98] border-none cursor-pointer shadow-sm"
                >
                  Çöpe Taşı
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {reqToPermanentDelete && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100 flex flex-col animate-scale-up text-left">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xs font-bold text-rose-600 uppercase tracking-wider">Kalıcı Olarak Sil</h3>
              <button
                onClick={() => setReqToPermanentDelete(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors border-none bg-transparent cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <p className="text-xs text-slate-600 font-light leading-relaxed">
                <strong>"{reqToPermanentDelete.title}"</strong> başlıklı talebi kalıcı olarak silmek istediğinize emin misiniz?
                <span className="text-rose-600 block mt-2 font-bold">⚠️ Bu işlem geri alınamaz!</span>
              </p>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 mt-2">
                <button
                  type="button"
                  onClick={() => setReqToPermanentDelete(null)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs px-4 py-2 rounded-xl transition-all active:scale-[0.98] border-none cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="button"
                  onClick={confirmPermanentDelete}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all active:scale-[0.98] border-none cursor-pointer shadow-sm"
                >
                  Kalıcı Sil
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isConfirmEmptyTrashOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100 flex flex-col animate-scale-up text-left">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xs font-bold text-rose-600 uppercase tracking-wider">Çöpü Boşalt</h3>
              <button
                onClick={() => setIsConfirmEmptyTrashOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors border-none bg-transparent cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <p className="text-xs text-slate-600 font-light leading-relaxed">
                Çöp kutusundaki tüm talepleri kalıcı olarak silmek istediğinize emin misiniz?
                <span className="text-rose-600 block mt-2 font-bold">⚠️ Bu işlem geri alınamaz!</span>
              </p>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 mt-2">
                <button
                  type="button"
                  onClick={() => setIsConfirmEmptyTrashOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs px-4 py-2 rounded-xl transition-all active:scale-[0.98] border-none cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="button"
                  onClick={handleEmptyTrash}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all active:scale-[0.98] border-none cursor-pointer shadow-sm"
                >
                  Çöpü Boşalt
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}