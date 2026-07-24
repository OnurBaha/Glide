import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

export const fetchWorkItems = createAsyncThunk(
  'workItems/fetchWorkItems',
  async (_, { rejectWithValue }) => {
    try {
      const items = await apiFetch('/workItems');
      return items.map(w => {
        const itemComments = Array.isArray(w.comments) ? w.comments : [];
        return {
          id: w.id,
          projectId: w.projectId,
          title: w.title,
          desc: w.description || w.desc || '',
          status: w.state === 'in-progress' ? 'in_progress' : w.state === 'backlog' ? 'todo' : (w.state || w.status || 'todo'),
          cycleId: w.cycleId || '',
          moduleId: w.moduleId || '',
          assigneeId: w.assigneeId || '',
          tags: w.type === 'bug' ? ['BUG'] : ['TASK'],
          dueDate: w.dueDate || '',
          priority: w.priority === 'urgent' ? 'HIGH' : w.priority.toUpperCase(),
          timeSpent: w.timeSpent || '0dk',
          isRunning: w.isRunning || false,
          comments: itemComments
        };
      });
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createWorkItem = createAsyncThunk(
  'workItems/createWorkItem',
  async (payload, { rejectWithValue }) => {
    try {
      const dbWorkItem = await apiFetch('/workItems', {
        method: 'POST',
        body: JSON.stringify({
          projectId: payload.projectId,
          title: payload.title,
          description: payload.desc || '',
          state: payload.status === 'todo' ? 'backlog' : payload.status === 'in_progress' ? 'in-progress' : payload.status,
          cycleId: payload.cycleId || '',
          moduleId: payload.moduleId || '',
          assigneeId: payload.assigneeId || '',
          type: payload.tags && payload.tags.includes('BUG') ? 'bug' : 'task',
          dueDate: payload.dueDate || '',
          priority: payload.priority === 'HIGH' ? 'urgent' : payload.priority?.toLowerCase() || 'medium',
          timeSpent: '0dk',
          isRunning: false
        })
      });

      return {
        id: dbWorkItem.id,
        projectId: dbWorkItem.projectId,
        title: dbWorkItem.title,
        desc: dbWorkItem.description || '',
        status: dbWorkItem.state === 'in-progress' ? 'in_progress' : dbWorkItem.state === 'backlog' ? 'todo' : dbWorkItem.state,
        cycleId: dbWorkItem.cycleId || '',
        moduleId: dbWorkItem.moduleId || '',
        assigneeId: dbWorkItem.assigneeId || '',
        tags: payload.tags || ['TASK'],
        dueDate: dbWorkItem.dueDate || '',
        priority: dbWorkItem.priority === 'urgent' ? 'HIGH' : dbWorkItem.priority?.toUpperCase() || 'MEDIUM',
        timeSpent: dbWorkItem.timeSpent || '0dk',
        isRunning: dbWorkItem.isRunning || false,
        comments: []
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
      const patchData = {};
      if (payload.title !== undefined) patchData.title = payload.title;
      if (payload.desc !== undefined) patchData.description = payload.desc;
      if (payload.status !== undefined) patchData.state = payload.status === 'todo' ? 'backlog' : payload.status === 'in_progress' ? 'in-progress' : payload.status;
      if (payload.cycleId !== undefined) patchData.cycleId = payload.cycleId;
      if (payload.moduleId !== undefined) patchData.moduleId = payload.moduleId;
      if (payload.assigneeId !== undefined) patchData.assigneeId = payload.assigneeId;
      if (payload.tags !== undefined) patchData.type = payload.tags.includes('BUG') ? 'bug' : 'task';
      if (payload.dueDate !== undefined) patchData.dueDate = payload.dueDate;
      if (payload.priority !== undefined) patchData.priority = payload.priority === 'HIGH' ? 'urgent' : payload.priority.toLowerCase();
      if (payload.timeSpent !== undefined) patchData.timeSpent = payload.timeSpent;
      if (payload.isRunning !== undefined) patchData.isRunning = payload.isRunning;
      
      const now = new Date().toISOString();
      patchData.updatedAt = now;

      await apiFetch(`/workItems/${payload.id}`, {
        method: 'PATCH',
        body: JSON.stringify(patchData)
      });

      return { ...payload, updatedAt: now };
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
      const stateVal = status === 'todo' ? 'backlog' : status === 'in_progress' ? 'in-progress' : status;
      const now = new Date().toISOString();
      for (const id of ids) {
        await apiFetch(`/workItems/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ state: stateVal, updatedAt: now })
        });
      }
      return { ids, status, updatedAt: now };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const bulkDelete = createAsyncThunk(
  'workItems/bulkDelete',
  async (ids, { rejectWithValue }) => {
    try {
      for (const id of ids) {
        await apiFetch(`/workItems/${id}`, { method: 'DELETE' });
      }
      return ids;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const toggleTimer = createAsyncThunk(
  'workItems/toggleTimer',
  async (id, { getState, rejectWithValue }) => {
    try {
      const state = getState();
      const item = state.workItems.list.find(t => t.id === id);
      if (!item) throw new Error('Work item not found');

      const nextIsRunning = !item.isRunning;

      await apiFetch(`/workItems/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isRunning: nextIsRunning })
      });

      if (nextIsRunning) {
        const runningItems = state.workItems.list.filter(t => t.id !== id && t.isRunning);
        for (const t of runningItems) {
          await apiFetch(`/workItems/${t.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ isRunning: false })
          });
        }
      }

      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addComment = createAsyncThunk(
  'workItems/addComment',
  async ({ taskId, userId, userName, avatar, text }, { rejectWithValue }) => {
    try {
      const newComment = {
        id: `comment-${Date.now()}`,
        workItemId: taskId,
        authorId: userId,
        body: text,
        createdAt: new Date().toISOString()
      };

      const savedComment = await apiFetch('/comments', {
        method: 'POST',
        body: JSON.stringify(newComment)
      });

      return {
        taskId,
        comment: {
          id: savedComment.id,
          userId,
          userName,
          avatar,
          text,
          timestamp: savedComment.createdAt
        }
      };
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
        state.list.push(action.payload);
      })
      .addCase(updateWorkItem.fulfilled, (state, action) => {
        const index = state.list.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.list[index] = { ...state.list[index], ...action.payload };
        }
      })
      .addCase(deleteWorkItem.fulfilled, (state, action) => {
        state.list = state.list.filter(t => t.id !== action.payload);
      })
      .addCase(bulkUpdateStatus.fulfilled, (state, action) => {
        const { ids, status, updatedAt } = action.payload;
        state.list = state.list.map(item => {
          if (ids.includes(item.id)) {
            return { ...item, status, updatedAt };
          }
          return item;
        });
      })
      .addCase(bulkDelete.fulfilled, (state, action) => {
        const ids = action.payload;
        state.list = state.list.filter(item => !ids.includes(item.id));
      })
      .addCase(toggleTimer.fulfilled, (state, action) => {
        const id = action.payload;
        const idx = state.list.findIndex(t => t.id === id);
        if (idx !== -1) {
          const nextIsRunning = !state.list[idx].isRunning;
          state.list.forEach((t, i) => {
            if (i !== idx && t.isRunning) {
              t.isRunning = false;
            }
          });
          state.list[idx].isRunning = nextIsRunning;
        }
      })
      .addCase(addComment.fulfilled, (state, action) => {
        const { taskId, comment } = action.payload;
        const idx = state.list.findIndex(t => t.id === taskId);
        if (idx !== -1) {
          if (!state.list[idx].comments) state.list[idx].comments = [];
          state.list[idx].comments.push(comment);
        }
      });
  }
});

export default workItemsSlice.reducer;
