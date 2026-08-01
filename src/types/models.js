/**
 * Data Model Schemas and Factory Defaults for Glide v2.0
 */

export const createDefaultWorkItem = (overrides = {}) => ({
  id: `task-${Date.now()}`,
  title: '',
  description: '',
  projectId: '',
  assigneeId: '',
  cycleId: null,
  moduleId: null,
  status: 'todo',
  priority: 'MEDIUM',
  points: 1,
  type: 'feature',
  tags: [],
  dueDate: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides
});

export const createDefaultProject = (overrides = {}) => ({
  id: `proj-${Date.now()}`,
  name: '',
  description: '',
  status: 'active',
  health: 'on_track',
  members: [],
  ownerId: '',
  createdAt: new Date().toISOString(),
  ...overrides
});

export const createDefaultCycle = (overrides = {}) => ({
  id: `cycle-${Date.now()}`,
  name: '',
  description: '',
  projectId: '',
  status: 'draft',
  startDate: '',
  endDate: '',
  ...overrides
});

export const createDefaultModule = (overrides = {}) => ({
  id: `mod-${Date.now()}`,
  name: '',
  description: '',
  projectId: '',
  status: 'in_progress',
  leadId: '',
  ...overrides
});
