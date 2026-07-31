import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

export const fetchSettings = createAsyncThunk(
  'settings/fetchSettings',
  async (_, { rejectWithValue }) => {
    try {
      return await apiFetch('/settings');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addWorkflowState = createAsyncThunk(
  'settings/addWorkflowState',
  async ({ name, color }, { getState, rejectWithValue }) => {
    try {
      const state = getState();
      const currentStates = state.settings.states || [];
      const id = name.toLowerCase().replace(/\s+/g, '_');

      if (currentStates.some((s) => s.id === id)) {
        throw new Error('Workflow state already exists');
      }

      const newState = { id, name, color: color || 'bg-purple-100 text-purple-800' };
      const updatedStates = [...currentStates, newState];

      await apiFetch('/settings', {
        method: 'PATCH',
        body: JSON.stringify({ states: updatedStates })
      });

      return newState;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const removeWorkflowState = createAsyncThunk(
  'settings/removeWorkflowState',
  async (id, { getState, rejectWithValue }) => {
    try {
      const state = getState();
      const currentStates = state.settings.states || [];
      const updatedStates = currentStates.filter((s) => s.id !== id);

      await apiFetch('/settings', {
        method: 'PATCH',
        body: JSON.stringify({ states: updatedStates })
      });

      return updatedStates;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const reorderWorkflowStates = createAsyncThunk(
  'settings/reorderWorkflowStates',
  async (newOrder, { rejectWithValue }) => {
    try {
      await apiFetch('/settings', {
        method: 'PATCH',
        body: JSON.stringify({ states: newOrder })
      });
      return newOrder;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addLabel = createAsyncThunk(
  'settings/addLabel',
  async (label, { getState, rejectWithValue }) => {
    try {
      const state = getState();
      const currentLabels = state.settings.labels || [];
      if (currentLabels.includes(label)) {
        throw new Error('Label already exists');
      }

      const updatedLabels = [...currentLabels, label];

      await apiFetch('/settings', {
        method: 'PATCH',
        body: JSON.stringify({ labels: updatedLabels })
      });

      return label;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const removeLabel = createAsyncThunk(
  'settings/removeLabel',
  async (label, { getState, rejectWithValue }) => {
    try {
      const state = getState();
      const updatedLabels = state.settings.labels.filter((l) => l !== label);

      await apiFetch('/settings', {
        method: 'PATCH',
        body: JSON.stringify({ labels: updatedLabels })
      });

      return label;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateApiKey = createAsyncThunk(
  'settings/updateApiKey',
  async (apiKey, { rejectWithValue }) => {
    try {
      await apiFetch('/settings', {
        method: 'PATCH',
        body: JSON.stringify({ apiKey })
      });
      return apiKey;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateWorkspaceSettings = createAsyncThunk(
  'settings/updateWorkspaceSettings',
  async (payload, { rejectWithValue }) => {
    try {
      const patchData = {};
      if (payload.workspaceName !== undefined) patchData.workspaceName = payload.workspaceName;
      if (payload.workspaceSlug !== undefined) patchData.workspaceSlug = payload.workspaceSlug;
      if (payload.workspaceOrg !== undefined) patchData.workspaceOrg = payload.workspaceOrg;

      await apiFetch('/settings', {
        method: 'PATCH',
        body: JSON.stringify(patchData)
      });
      return payload;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateMockSettings = createAsyncThunk(
  'settings/updateMockSettings',
  async (payload, { rejectWithValue }) => {
    try {
      const patchData = {};
      if (payload.mockEnabled !== undefined) patchData.mockEnabled = payload.mockEnabled;
      if (payload.mockDelay !== undefined) patchData.mockDelay = payload.mockDelay;
      if (payload.mockUrl !== undefined) patchData.mockUrl = payload.mockUrl;
      if (payload.mockWebhookUrl !== undefined) patchData.mockWebhookUrl = payload.mockWebhookUrl;

      await apiFetch('/settings', {
        method: 'PATCH',
        body: JSON.stringify(patchData)
      });
      return payload;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const settingsSlice = createSlice({
  name: 'settings',
  initialState: {
    states: [
    { id: 'backlog', name: 'Birikmiş İşler', color: 'bg-slate-100 text-slate-800' },
    { id: 'todo', name: 'Yapılacak', color: 'bg-gray-100 text-gray-800' },
    { id: 'in_progress', name: 'Devam Ediyor', color: 'bg-blue-100 text-blue-800' },
    { id: 'in_review', name: 'İncelemede', color: 'bg-purple-100 text-purple-800' },
    { id: 'done', name: 'Tamamlandı', color: 'bg-green-100 text-green-800' }],

    labels: ['IOS APP', 'UI/UX', 'ANDROID', 'WEB', 'BACKEND', 'BUG', 'TASK'],
    apiKey: 'pl_live_728f2da0bca1209fae48b8cd',
    workspaceName: 'Marmara Teknoloji Geliştirme Alanı',
    workspaceSlug: 'marmara-tech-hub',
    workspaceOrg: 'Marmara Tech Hub',
    mockEnabled: false,
    mockDelay: 300,
    mockUrl: 'https://api.mock.glide.so/v1',
    mockWebhookUrl: 'https://webhooks.mock.glide.so/receive',
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder.
    addCase(fetchSettings.pending, (state) => {
      state.status = 'loading';
      state.error = null;
    }).
    addCase(fetchSettings.fulfilled, (state, action) => {
      return { ...state, ...action.payload, status: 'succeeded' };
    }).
    addCase(fetchSettings.rejected, (state, action) => {
      state.status = 'failed';
      state.error = action.payload;
    }).
    addCase(addWorkflowState.fulfilled, (state, action) => {
      state.states.push(action.payload);
    }).
    addCase(removeWorkflowState.fulfilled, (state, action) => {
      state.states = action.payload;
    }).
    addCase(reorderWorkflowStates.fulfilled, (state, action) => {
      state.states = action.payload;
    }).
    addCase(addLabel.fulfilled, (state, action) => {
      state.labels.push(action.payload);
    }).
    addCase(removeLabel.fulfilled, (state, action) => {
      state.labels = state.labels.filter((l) => l !== action.payload);
    }).
    addCase(updateApiKey.fulfilled, (state, action) => {
      state.apiKey = action.payload;
    }).
    addCase(updateWorkspaceSettings.fulfilled, (state, action) => {
      const { workspaceName, workspaceSlug, workspaceOrg } = action.payload;
      if (workspaceName !== undefined) state.workspaceName = workspaceName;
      if (workspaceSlug !== undefined) state.workspaceSlug = workspaceSlug;
      if (workspaceOrg !== undefined) state.workspaceOrg = workspaceOrg;
    }).
    addCase(updateMockSettings.fulfilled, (state, action) => {
      const { mockEnabled, mockDelay, mockUrl, mockWebhookUrl } = action.payload;
      if (mockEnabled !== undefined) state.mockEnabled = mockEnabled;
      if (mockDelay !== undefined) state.mockDelay = mockDelay;
      if (mockUrl !== undefined) state.mockUrl = mockUrl;
      if (mockWebhookUrl !== undefined) state.mockWebhookUrl = mockWebhookUrl;
    });
  }
});

export default settingsSlice.reducer;