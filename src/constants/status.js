export const WORK_ITEM_STATUS = {
  BACKLOG: 'backlog',
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  IN_REVIEW: 'in_review',
  DONE: 'done',
  CANCELLED: 'cancelled'
};

export const WORK_ITEM_STATUS_LABELS = {
  [WORK_ITEM_STATUS.BACKLOG]: 'Backlog',
  [WORK_ITEM_STATUS.TODO]: 'Yapılacak',
  [WORK_ITEM_STATUS.IN_PROGRESS]: 'Devam Ediyor',
  [WORK_ITEM_STATUS.IN_REVIEW]: 'İncelemede',
  [WORK_ITEM_STATUS.DONE]: 'Tamamlandı',
  [WORK_ITEM_STATUS.CANCELLED]: 'İptal Edildi'
};

export const PROJECT_STATUS = {
  ACTIVE: 'active',
  COMPLETED: 'completed',
  ARCHIVED: 'archived',
  ON_HOLD: 'on_hold'
};

export const CYCLE_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  COMPLETED: 'completed'
};
