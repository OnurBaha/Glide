import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

export const fetchModules = createAsyncThunk(
  'modules/fetchModules',
  async (_, { rejectWithValue }) => {
    try {
      const modules = await apiFetch('/modules');
      const defaultMilestones = ['V1.0 MVP Sürümü', 'V1.0 MVP Sürümü', 'V2.0 Kurumsal Sürüm'];
      const defaultFeatures = ['Yapay Zeka Çekirdeği', 'Güvenlik & Erişim', 'İş Akışı & Otomasyon'];

      return (modules || []).map((m, idx) => ({
        id: m.id,
        projectId: m.projectId,
        name: m.name,
        desc: m.description || m.desc || '',
        leadId: m.leadId || '',
        status: m.status === 'completed' ? 'Completed' : m.status === 'in-progress' ? 'In Progress' : 'Planned',
        progress: m.status === 'completed' ? 100 : m.status === 'in-progress' ? 65 : 0,
        startDate: m.startDate || '',
        endDate: m.dueDate || m.endDate || '',
        milestone: m.milestone || defaultMilestones[idx % defaultMilestones.length],
        feature: m.feature || defaultFeatures[idx % defaultFeatures.length]
      }));
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createModule = createAsyncThunk(
  'modules/createModule',
  async (payload, { rejectWithValue }) => {
    try {
      const newModule = {
        id: `mod-${Date.now()}`,
        projectId: payload.projectId,
        name: payload.name,
        desc: payload.desc || '',
        leadId: payload.leadId || '',
        status: payload.status || 'Planned',
        progress: payload.progress || 0,
        startDate: payload.startDate || '',
        endDate: payload.endDate || '',
        milestone: payload.milestone || 'Milestone 1',
        feature: payload.feature || payload.name
      };

      await apiFetch('/modules', {
        method: 'POST',
        body: JSON.stringify({
          id: newModule.id,
          projectId: newModule.projectId,
          name: newModule.name,
          description: newModule.desc,
          leadId: newModule.leadId,
          status: newModule.status === 'Completed' ? 'completed' : newModule.status === 'In Progress' ? 'in-progress' : 'planned',
          startDate: newModule.startDate,
          dueDate: newModule.endDate,
          milestone: newModule.milestone,
          feature: newModule.feature
        })
      });

      return newModule;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateModule = createAsyncThunk(
  'modules/updateModule',
  async (payload, { rejectWithValue }) => {
    try {
      const patchData = {};
      if (payload.name !== undefined) patchData.name = payload.name;
      if (payload.desc !== undefined) patchData.description = payload.desc;
      if (payload.leadId !== undefined) patchData.leadId = payload.leadId;
      if (payload.status !== undefined) patchData.status = payload.status === 'Completed' ? 'completed' : payload.status === 'In Progress' ? 'in-progress' : 'planned';
      if (payload.progress !== undefined) patchData.progress = payload.progress;
      if (payload.startDate !== undefined) patchData.startDate = payload.startDate;
      if (payload.endDate !== undefined) patchData.dueDate = payload.endDate;
      if (payload.milestone !== undefined) patchData.milestone = payload.milestone;
      if (payload.feature !== undefined) patchData.feature = payload.feature;

      await apiFetch(`/modules/${payload.id}`, {
        method: 'PATCH',
        body: JSON.stringify(patchData)
      });
      return payload;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteModule = createAsyncThunk(
  'modules/deleteModule',
  async (id, { rejectWithValue }) => {
    try {
      await apiFetch(`/modules/${id}`, {
        method: 'DELETE'
      });
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const modulesSlice = createSlice({
  name: 'modules',
  initialState: {
    list: [],
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder.
    addCase(fetchModules.pending, (state) => {
      state.status = 'loading';
      state.error = null;
    }).
    addCase(fetchModules.fulfilled, (state, action) => {
      state.status = 'succeeded';
      state.list = action.payload;
    }).
    addCase(fetchModules.rejected, (state, action) => {
      state.status = 'failed';
      state.error = action.payload;
    }).
    addCase(createModule.fulfilled, (state, action) => {
      state.list.push(action.payload);
    }).
    addCase(updateModule.fulfilled, (state, action) => {
      const idx = state.list.findIndex((m) => m.id === action.payload.id);
      if (idx !== -1) {
        state.list[idx] = { ...state.list[idx], ...action.payload };
      }
    })
    .addCase(deleteModule.fulfilled, (state, action) => {
      state.list = state.list.filter((m) => m.id !== action.payload);
    });
  }
});

export default modulesSlice.reducer;