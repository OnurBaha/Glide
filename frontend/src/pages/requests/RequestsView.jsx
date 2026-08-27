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
import RequestDetailDrawer from '../../components/requests/RequestDetailDrawer';
import ConfirmModal from '../../components/common/ConfirmModal';
import { useRequestFilters } from '../../hooks/useRequestFilters';
import { useModal } from '../../hooks/useModal';
import { useConfirmModal } from '../../hooks/useConfirmModal';
import { Plus, Inbox, Send, Archive, Trash2, Search, Filter } from 'lucide-react';

export default function RequestsView() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  const requests = useSelector((state) => state.requests.list);
  const people = useSelector((state) => state.people.list);
  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);
  const rawProjects = useSelector((state) => state.projects.list);

  const projects = useMemo(() => {
    return rawProjects.filter((p) => {
      if (activeRole === 'Admin') return true;
      return p.members?.includes(currentUser?.id) || p.ownerId === currentUser?.id;
    });
  }, [rawProjects, activeRole, currentUser]);

  const filterHook = useRequestFilters(requests, activeRole, currentUser, people, projects);
  const createModal = useModal();
  const convertModal = useModal();
  const detailDrawer = useModal();
  const { confirmState, confirmAction, closeConfirm, handleConfirm } = useConfirmModal();

  const [declineModal, setDeclineModal] = useState({ isOpen: false, req: null, reason: '' });

  useEffect(() => {
    dispatch(fetchRequests());
    dispatch(fetchAutomations());
  }, [dispatch]);

  useEffect(() => {
    const idParam = searchParams.get('id');
    if (idParam) {
      detailDrawer.openModal(idParam);
    }
  }, [searchParams, detailDrawer]);

  const handleStatusChange = (id, newStatus) => {
    if (newStatus === 'declined') {
      const req = requests.find((r) => r.id === id);
      setDeclineModal({ isOpen: true, req, reason: '' });
      return;
    }
    dispatch(updateRequestStatusAsync({ id, status: newStatus }));
  };

  const handleDeclineSubmit = () => {
    if (!declineModal.req) return;
    dispatch(updateRequestStatusAsync({
      id: declineModal.req.id,
      status: 'declined',
      declineReason: declineModal.reason
    }));
    setDeclineModal({ isOpen: false, req: null, reason: '' });
  };

  const handleSoftDelete = (id) => {
    dispatch(softDeleteRequestAsync(id));
  };

  const handlePermanentDelete = (req) => {
    confirmAction({
      title: 'Kalıcı Silme',
      message: `"${req.title}" başlıklı talebi kalıcı olarak silmek istediğinizden emin misiniz? Bu işlem geri alınamaz!`,
      type: 'danger',
      onConfirm: () => dispatch(deleteRequestAsync(req.id))
    });
  };

  const handleEmptyTrash = () => {
    confirmAction({
      title: 'Çöpü Boşalt',
      message: 'Çöp kutusundaki tüm talepleri kalıcı olarak silmek istediğinizden emin misiniz? Bu işlem geri alınamaz!',
      type: 'danger',
      onConfirm: () => dispatch(emptyTrashAsync())
    });
  };

  const activeDetailReq = requests.find((r) => r.id === detailDrawer.data);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Talepler & Müşteri Destek
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Gelen müşteri bildirimlerini ve ekip taleplerini yönetin, saniyeler içinde göreve dönüştürün.
          </p>
        </div>

        <button
          onClick={() => createModal.openModal()}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          Yeni Talep Oluştur
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          {[
            { id: 'inbox', label: 'Gelen Kutusu', icon: Inbox },
            { id: 'outbox', label: 'Gönderilenler', icon: Send },
            { id: 'archive', label: 'Arşiv', icon: Archive },
            { id: 'trash', label: 'Çöp Kutusu', icon: Trash2 }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = filterHook.tabGroup === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => filterHook.setTabGroup(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {filterHook.tabGroup === 'trash' && filterHook.filteredRequests.length > 0 && (
          <button
            onClick={handleEmptyTrash}
            className="px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors"
          >
            Çöpü Boşalt
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-[#0c101d] p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filterHook.searchQuery}
            onChange={(e) => filterHook.setSearchQuery(e.target.value)}
            placeholder="Talep adı veya gönderen e-posta ile ara..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>

        <select
          value={filterHook.statusTab}
          onChange={(e) => filterHook.setStatusTab(e.target.value)}
          className="text-xs bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2"
        >
          <option value="all">Tüm Durumlar ({filterHook.stats.all})</option>
          <option value="pending">Bekleyen ({filterHook.stats.pending})</option>
          <option value="approved">Onaylanan ({filterHook.stats.approved})</option>
          <option value="declined">Reddedilen ({filterHook.stats.declined})</option>
          <option value="converted">Göreve Dönüştürülen ({filterHook.stats.converted})</option>
        </select>
      </div>

      {/* Table */}
      <RequestTable
        requests={filterHook.filteredRequests}
        onSelectRequest={(req) => detailDrawer.openModal(req.id)}
        onStatusChange={handleStatusChange}
        onConvertClick={(req) => convertModal.openModal(req)}
        onSoftDelete={handleSoftDelete}
        onPermanentDelete={handlePermanentDelete}
        onRestore={(id) => dispatch(restoreRequestFromTrashAsync(id))}
        tabGroup={filterHook.tabGroup}
      />

      {/* Modals & Drawers */}
      {createModal.isOpen && (
        <CreateRequestForm
          isOpen={createModal.isOpen}
          onClose={createModal.closeModal}
          projects={projects}
          onSubmit={(data) => {
            dispatch(createRequestAsync(data));
            createModal.closeModal();
          }}
        />
      )}

      {convertModal.isOpen && convertModal.data && (
        <ConvertRequestModal
          isOpen={convertModal.isOpen}
          request={convertModal.data}
          onClose={convertModal.closeModal}
          projects={projects}
          people={people}
        />
      )}

      {detailDrawer.isOpen && activeDetailReq && (
        <RequestDetailDrawer
          isOpen={detailDrawer.isOpen}
          request={activeDetailReq}
          onClose={detailDrawer.closeModal}
          onStatusChange={handleStatusChange}
          onConvertClick={(req) => convertModal.openModal(req)}
        />
      )}

      {/* Decline Reason Modal */}
      {declineModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
              Talebi Reddetme Nedeni
            </h3>
            <textarea
              value={declineModal.reason}
              onChange={(e) => setDeclineModal({ ...declineModal, reason: e.target.value })}
              placeholder="Neden reddedildiğini açıklayın..."
              className="w-full h-24 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white mb-4"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeclineModal({ isOpen: false, req: null, reason: '' })}
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-lg"
              >
                Vazgeç
              </button>
              <button
                onClick={handleDeclineSubmit}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg shadow-sm"
              >
                Reddet
              </button>
            </div>
          </div>
        </div>
      )}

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