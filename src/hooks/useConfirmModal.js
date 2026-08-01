import { useState, useCallback } from 'react';

export function useConfirmModal() {
  const [modalState, setModalState] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'danger',
    onConfirm: null
  });

  const confirmAction = useCallback(({ title, message, type = 'danger', onConfirm }) => {
    setModalState({
      isOpen: true,
      title,
      message,
      type,
      onConfirm
    });
  }, []);

  const closeConfirm = useCallback(() => {
    setModalState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const handleConfirm = useCallback(() => {
    if (modalState.onConfirm) {
      modalState.onConfirm();
    }
    closeConfirm();
  }, [modalState, closeConfirm]);

  return {
    confirmState: modalState,
    confirmAction,
    closeConfirm,
    handleConfirm
  };
}
