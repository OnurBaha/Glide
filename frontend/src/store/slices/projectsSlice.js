import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

export const fetchProjects = createAsyncThunk(
  'projects/fetchProjects',
  async (_, { rejectWithValue }) => {
    try {
      return await apiFetch('/projects');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createProject = createAsyncThunk(
  'projects/createProject',
  async (payload, { rejectWithValue }) => {
    try {
      return await apiFetch('/projects', {
        method: 'POST',
        body: JSON.stringify({
          name: payload.name,
          key: payload.key || 'PRJ',
          desc: payload.desc || '',
          org: payload.org || 'Marmara Tech Hub',
          color: payload.color || '#6366f1',
          status: payload.status || 'On Track',
          startDate: payload.startDate || null,
          dueDate: payload.dueDate || null,
          ownerId: payload.ownerId || null,
          members: payload.members || null
        })
      });
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateProject = createAsyncThunk(
  'projects/updateProject',
  async (payload, { rejectWithValue }) => {
    try {
      return await apiFetch(`/projects/${payload.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: payload.name,
          key: payload.key,
          desc: payload.desc,
          org: payload.org,
          color: payload.color,
          ownerId: payload.ownerId,
          status: payload.status,
          startDate: payload.startDate,
          dueDate: payload.dueDate,
          archived: payload.archived,
          starred: payload.starred
        })
      });
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addProjectMember = createAsyncThunk(
  'projects/addProjectMember',
  async ({ projectId, userId, role = 'developer' }, { rejectWithValue }) => {
    try {
      return await apiFetch(`/projects/${projectId}/members`, {
        method: 'POST',
        body: JSON.stringify({ userId, role })
      });
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const removeProjectMember = createAsyncThunk(
  'projects/removeProjectMember',
  async ({ projectId, userId }, { rejectWithValue }) => {
    try {
      return await apiFetch(`/projects/${projectId}/members/${userId}`, {
        method: 'DELETE'
      });
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteProject = createAsyncThunk(
  'projects/deleteProject',
  async (id, { rejectWithValue }) => {
    try {
      await apiFetch(`/projects/${id}`, { method: 'DELETE' });
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const projectsSlice = createSlice({
  name: 'projects',
  initialState: {
    list: [],
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload || [];
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })
      .addCase(updateProject.fulfilled, (state, action) => {
        const idx = state.list.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(addProjectMember.fulfilled, (state, action) => {
        const idx = state.list.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(removeProjectMember.fulfilled, (state, action) => {
        const idx = state.list.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.list = state.list.filter((p) => p.id !== action.payload);
      });
  }
});

export default projectsSlice.reducer;
