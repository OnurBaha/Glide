import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

const toNullableGuid = (val) => (val && String(val).trim() !== '' ? val : null);

export const fetchWorkItems = createAsyncThunk(
  'workItems/fetchWorkItems',
  async (_, { rejectWithValue }) => {
    try {
      const items = await apiFetch('/workItems');
      return (items || []).map((w) => ({
        ...w,
        cycleId: w.cycleId || '',
        moduleId: w.moduleId || '',
        assigneeId: w.assigneeId || '',
        comments: Array.isArray(w.comments) ? w.comments : []
      }));
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createWorkItem = createAsyncThunk(
  'workItems/createWorkItem',
  async (payload, { rejectWithValue }) => {
    try {
      const created = await apiFetch('/workItems', {
        method: 'POST',
        body: JSON.stringify({
          projectId: payload.projectId,
          title: payload.title,
          desc: payload.desc || '',
          status: payload.status || 'todo',
          cycleId: toNullableGuid(payload.cycleId),
          moduleId: toNullableGuid(payload.moduleId),
          assigneeId: toNullableGuid(payload.assigneeId),
          tags: payload.tags || ['TASK'],
          dueDate: payload.dueDate || null,
          priority: payload.priority || 'MEDIUM',
          points: payload.points || 1
        })
      });
      return {
        ...created,
        cycleId: created.cycleId || '',
        moduleId: created.moduleId || '',
        assigneeId: created.assigneeId || '',
        comments: created.comments || []
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateWorkItem = createAsyncThunk(
  'workItems/updateWorkItem',
  async (payload, { rejectWithValue }) => {
    try {
      const updated = await apiFetch(`/workItems/${payload.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: payload.title,
          desc: payload.desc,
          status: payload.status,
          cycleId: payload.cycleId !== undefined ? payload.cycleId : undefined,
          moduleId: payload.moduleId !== undefined ? payload.moduleId : undefined,
          assigneeId: payload.assigneeId !== undefined ? payload.assigneeId : undefined,
          tags: payload.tags,
          dueDate: payload.dueDate,
          priority: payload.priority,
          points: payload.points,
          timeSpent: payload.timeSpent,
          isRunning: payload.isRunning
        })
      });
      return {
        ...updated,
        cycleId: updated.cycleId || '',
        moduleId: updated.moduleId || '',
        assigneeId: updated.assigneeId || '',
        comments: updated.comments || []
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteWorkItem = createAsyncThunk(
  'workItems/deleteWorkItem',
  async (id, { rejectWithValue }) => {
    try {
      await apiFetch(`/workItems/${id}`, { method: 'DELETE' });
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const bulkUpdateStatus = createAsyncThunk(
  'workItems/bulkUpdateStatus',
  async ({ ids, status }, { rejectWithValue }) => {
    try {
      await apiFetch('/workItems/bulk-status', {
        method: 'POST',
        body: JSON.stringify({ ids, status })
      });
      return { ids, status, updatedAt: new Date().toISOString() };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const bulkDelete = createAsyncThunk(
  'workItems/bulkDelete',
  async (ids, { rejectWithValue }) => {
    try {
      await apiFetch('/workItems/bulk-delete', {
        method: 'POST',
        body: JSON.stringify({ ids })
      });
      return ids;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const toggleTimer = createAsyncThunk(
  'workItems/toggleTimer',
  async (id, { rejectWithValue }) => {
    try {
      return await apiFetch(`/workItems/${id}/toggle-timer`, { method: 'POST' });
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addComment = createAsyncThunk(
  'workItems/addComment',
  async ({ taskId, text }, { rejectWithValue }) => {
    try {
      const comment = await apiFetch(`/workItems/${taskId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ text })
      });
      return { taskId, comment };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const workItemsSlice = createSlice({
  name: 'workItems',
  initialState: {
    list: [],
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkItems.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchWorkItems.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload;
      })
      .addCase(fetchWorkItems.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(createWorkItem.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })
      .addCase(updateWorkItem.fulfilled, (state, action) => {
        const idx = state.list.findIndex((item) => item.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(deleteWorkItem.fulfilled, (state, action) => {
        state.list = state.list.filter((t) => t.id !== action.payload);
      })
      .addCase(bulkUpdateStatus.fulfilled, (state, action) => {
        const { ids, status, updatedAt } = action.payload;
        state.list = state.list.map((item) => (ids.includes(item.id) ? { ...item, status, updatedAt } : item));
      })
      .addCase(bulkDelete.fulfilled, (state, action) => {
        const ids = action.payload;
        state.list = state.list.filter((item) => !ids.includes(item.id));
      })
      .addCase(toggleTimer.fulfilled, (state, action) => {
        const updated = action.payload;
        state.list.forEach((t) => {
          if (t.id === updated.id) t.isRunning = updated.isRunning;
          else if (updated.isRunning) t.isRunning = false;
        });
      })
      .addCase(addComment.fulfilled, (state, action) => {
        const { taskId, comment } = action.payload;
        const idx = state.list.findIndex((t) => t.id === taskId);
        if (idx !== -1) {
          if (!state.list[idx].comments) state.list[idx].comments = [];
          state.list[idx].comments.push(comment);
        }
      });
  }
});

export default workItemsSlice.reducer;
