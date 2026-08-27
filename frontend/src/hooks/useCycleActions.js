import { updateWorkItem } from '../store/slices/workItemsSlice';
import { updateCycle, deleteCycle } from '../store/slices/cyclesSlice';

export const useCycleActions = ({
  dispatch,
  selectedCycleId,
  projectCycles,
  workItems,
  setConfirmModal,
  setDraggedOverColumn
}) => {

  const handleDragStart = (e, itemId) => {
    e.dataTransfer.setData('text/plain', itemId);
    e.currentTarget.classList.add('opacity-40');
  };

  const handleDragEnd = (e) => {
    e.currentTarget.classList.remove('opacity-40');
    setDraggedOverColumn(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDragEnter = (e, colId) => {
    e.preventDefault();
    setDraggedOverColumn(colId);
  };

  const handleDrop = (e, colId) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData('text/plain');
    if (itemId) {
      dispatch(updateWorkItem({ id: itemId, status: colId }));
    }
    setDraggedOverColumn(null);
  };

  const handleAddTaskToCycle = (taskId) => {
    if (!selectedCycleId) return;
    dispatch(updateWorkItem({ id: taskId, cycleId: selectedCycleId }));
  };

  const activeSprintObj = projectCycles.find((c) => c.status === 'active' && c.id !== selectedCycleId);
  const hasActiveSprint = Boolean(activeSprintObj);

  const handleStartCycle = () => {
    if (!selectedCycleId) return;

    if (hasActiveSprint) {
      setConfirmModal({
        isOpen: true,
        title: 'Yeni Sprint Başlatılamaz!',
        message: `Şu anda "${activeSprintObj?.name || 'Aktif Sprint'}" isimli sprint aktif durumda. Aynı anda sadece 1 sprint çalışabilir. Yenisini başlatmak için önce mevcut aktif sprinti tamamlamalısınız.`,
        type: 'warning',
        confirmText: 'Anlaşıldı',
        onConfirm: () => setConfirmModal((prev) => ({ ...prev, isOpen: false }))
      });
      return;
    }

    dispatch(updateCycle({ id: selectedCycleId, status: 'active' }));
  };

  const handleCompleteCycle = () => {
    if (!selectedCycleId) return;
    const cycleTasks = workItems.filter((t) => t.cycleId === selectedCycleId);
    const uncompletedTasks = cycleTasks.filter((t) => t.status !== 'done');

    setConfirmModal({
      isOpen: true,
      title: 'Sprint\'i Tamamla ve Kapat',
      message: uncompletedTasks.length > 0 ?
      `Bu sprint'te henüz tamamlanmamış ${uncompletedTasks.length} adet görev bulunuyor. Sprint'i tamamladığınızda kalan işler otomatik olarak Backlog alanına aktarılacaktır.` :
      'Tüm görevler tamamlandı. Sprint kapatılacaktır.',
      type: 'info',
      confirmText: 'Sprint\'i Tamamla',
      onConfirm: () => {
        uncompletedTasks.forEach((t) => {
          dispatch(updateWorkItem({ id: t.id, cycleId: null }));
        });
        dispatch(updateCycle({ id: selectedCycleId, status: 'completed' }));
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleCyclePointsChange = (points) => {
    if (!selectedCycleId) return;
    dispatch(updateCycle({ id: selectedCycleId, targetPoints: Number(points) || 0 }));
  };

  const handleRemoveFromCycle = (taskId) => {
    dispatch(updateWorkItem({ id: taskId, cycleId: null }));
  };

  const handleDeleteCycle = (callback) => {
    if (!selectedCycleId) return;
    setConfirmModal({
      isOpen: true,
      title: 'Döngüyü Sil',
      message: 'Bu döngüyü silmek istediğinize emin misiniz? Döngü içindeki görevler backlog alanına geri dönecektir.',
      type: 'danger',
      confirmText: 'Evet, Sil',
      onConfirm: () => {
        const cycleTasks = workItems.filter((t) => t.cycleId === selectedCycleId);
        cycleTasks.forEach((t) => {
          dispatch(updateWorkItem({ id: t.id, cycleId: null }));
        });
        dispatch(deleteCycle(selectedCycleId));
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        if(callback) callback();
      }
    });
  };

  return {
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragEnter,
    handleDrop,
    handleAddTaskToCycle,
    handleStartCycle,
    handleCompleteCycle,
    handleCyclePointsChange,
    handleRemoveFromCycle,
    handleDeleteCycle,
    hasActiveSprint,
    activeSprintObj
  };
};
