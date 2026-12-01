import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

const mapReq = (req) => ({
  id: req.id,
  projectId: req.projectId || '',
  title: req.title || '',
  description: req.description || '',
  requester: req.requesterName || 'Müşteri',
  requesterName: req.requesterName || '',
  email: req.requesterEmail || '',
  type: 'public',
  priority: req.priority || 'MEDIUM',
  status: req.status === 'inbox' ? 'pending' : req.status || 'pending',
  date: req.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0],
  convertedWorkItemId: req.convertedWorkItemId || null,
  archived: Boolean(req.isArchived),
  deleted: false,
  comments: [],
  attachments: []
});

export const fetchRequests = createAsyncThunk('requests/fetchRequests', async () => {
  const response = await apiFetch('/customerRequests');
  return (response || []).map(mapReq);
});

export const createRequestAsync = createAsyncThunk('requests/createRequestAsync', async (payload) => {
  const created = await apiFetch('/customerRequests', {
    method: 'POST',
    body: JSON.stringify({
      projectId: payload.projectId || null,
      title: payload.title,
      description: payload.description || payload.desc || '',
      requesterName: payload.requesterName || payload.requester || 'Müşteri',
      requesterEmail: payload.email || payload.requesterEmail || '',
      priority: payload.priority || 'MEDIUM'
    })
  });
  return mapReq(created);
});

export const updateRequestStatusAsync = createAsyncThunk('requests/updateRequestStatusAsync', async (payload) => {
  const { id, ...patchData } = payload;
  const updated = await apiFetch(`/customerRequests/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({
      title: patchData.title,
      description: patchData.description,
      priority: patchData.priority,
      status: patchData.status,
      projectId: patchData.projectId || null,
      convertedWorkItemId: patchData.workItemId || patchData.convertedWorkItemId || null,
      isArchived: patchData.archived
    })
  });
  return mapReq(updated);
});

export const deleteRequestAsync = createAsyncThunk('requests/deleteRequestAsync', async (id) => {
  await apiFetch(`/customerRequests/${id}`, { method: 'DELETE' });
  return id;
});

export const softDeleteRequestAsync = createAsyncThunk('requests/softDeleteRequestAsync', async (id) => {
  await apiFetch(`/customerRequests/${id}`, { method: 'PATCH', body: JSON.stringify({ isArchived: true }) });
  return id;
});

export const restoreRequestFromTrashAsync = createAsyncThunk('requests/restoreRequestFromTrashAsync', async (id) => {
  await apiFetch(`/customerRequests/${id}`, { method: 'PATCH', body: JSON.stringify({ isArchived: false }) });
  return id;
});

export const emptyTrashAsync = createAsyncThunk('requests/emptyTrashAsync', async (_, { getState }) => {
  const currentList = getState().requests.list;
  const deletedRequests = currentList.filter((r) => r.deleted);
  await Promise.all(deletedRequests.map((req) => apiFetch(`/customerRequests/${req.id}`, { method: 'DELETE' })));
  return currentList.filter((r) => !r.deleted);
});

const requestsSlice = createSlice({
  name: 'requests',
  initialState: { list: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRequests.pending, (state) => { state.loading = true; })
      .addCase(fetchRequests.fulfilled, (state, action) => { state.loading = false; state.list = action.payload; })
      .addCase(fetchRequests.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
      .addCase(createRequestAsync.fulfilled, (state, action) => { state.list.unshift(action.payload); })
      .addCase(updateRequestStatusAsync.fulfilled, (state, action) => {
        const idx = state.list.findIndex((r) => r.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(deleteRequestAsync.fulfilled, (state, action) => {
        state.list = state.list.filter((r) => r.id !== action.payload);
      })
      .addCase(softDeleteRequestAsync.fulfilled, (state, action) => {
        const idx = state.list.findIndex((r) => r.id === action.payload);
        if (idx !== -1) state.list[idx].deleted = true;
      })
      .addCase(restoreRequestFromTrashAsync.fulfilled, (state, action) => {
        const idx = state.list.findIndex((r) => r.id === action.payload);
        if (idx !== -1) state.list[idx].deleted = false;
      })
      .addCase(emptyTrashAsync.fulfilled, (state, action) => {
        state.list = action.payload;
      });
  }
});

export default requestsSlice.reducer;
