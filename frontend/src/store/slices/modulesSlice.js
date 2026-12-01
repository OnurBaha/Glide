import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

const mapModule = (m, idx = 0) => {
  const defaultMilestones = ['V1.0 MVP Sürümü', 'V2.0 Kurumsal Sürüm'];
  const st = (m.status || '').toLowerCase();
  const uiStatus = st === 'completed' ? 'Completed' : st === 'in_progress' || st === 'in-progress' ? 'In Progress' : 'Planned';
  return {
    id: m.id,
    projectId: m.projectId,
    name: m.name,
    desc: m.desc || m.description || '',
    leadId: m.leadId || '',
    status: uiStatus,
    progress: uiStatus === 'Completed' ? 100 : uiStatus === 'In Progress' ? 60 : 0,
    startDate: m.startDate || '',
    endDate: m.targetDate || m.endDate || '',
    milestone: m.milestone || defaultMilestones[idx % defaultMilestones.length],
    feature: m.feature || m.name
  };
};

export const fetchModules = createAsyncThunk(
  'modules/fetchModules',
  async (_, { rejectWithValue }) => {
    try {
      const modules = await apiFetch('/modules');
      return (modules || []).map(mapModule);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createModule = createAsyncThunk(
  'modules/createModule',
  async (payload, { rejectWithValue }) => {
    try {
      const created = await apiFetch('/modules', {
        method: 'POST',
        body: JSON.stringify({
          projectId: payload.projectId,
          name: payload.name,
          desc: payload.desc || '',
          leadId: payload.leadId || null,
          status: payload.status === 'Completed' ? 'completed' : payload.status === 'In Progress' ? 'in_progress' : 'backlog',
          startDate: payload.startDate || null,
          targetDate: payload.endDate || null
        })
      });
      return mapModule(created);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateModule = createAsyncThunk(
  'modules/updateModule',
  async (payload, { rejectWithValue }) => {
    try {
      const updated = await apiFetch(`/modules/${payload.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: payload.name,
          desc: payload.desc,
          leadId: payload.leadId || null,
          status: payload.status === 'Completed' ? 'completed' : payload.status === 'In Progress' ? 'in_progress' : payload.status ? 'backlog' : undefined,
          startDate: payload.startDate,
          targetDate: payload.endDate
        })
      });
      return mapModule(updated);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteModule = createAsyncThunk(
  'modules/deleteModule',
  async (id, { rejectWithValue }) => {
    try {
      await apiFetch(`/modules/${id}`, { method: 'DELETE' });
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const modulesSlice = createSlice({
  name: 'modules',
  initialState: { list: [], status: 'idle', error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchModules.pending, (state) => { state.status = 'loading'; state.error = null; })
      .addCase(fetchModules.fulfilled, (state, action) => { state.status = 'succeeded'; state.list = action.payload; })
      .addCase(fetchModules.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload; })
      .addCase(createModule.fulfilled, (state, action) => { state.list.unshift(action.payload); })
      .addCase(updateModule.fulfilled, (state, action) => {
        const idx = state.list.findIndex((m) => m.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(deleteModule.fulfilled, (state, action) => {
        state.list = state.list.filter((m) => m.id !== action.payload);
      });
  }
});

export default modulesSlice.reducer;
