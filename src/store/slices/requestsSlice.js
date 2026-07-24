import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

const getStoredRequests = () => {
  const stored = localStorage.getItem('plane_requests');
  try {
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("LocalStorage verisi ayrıştırılamadı:", error);
    return [];
  }
};

export const fetchRequests = createAsyncThunk('requests/fetchRequests', async () => {
  const response = await apiFetch('/customerRequests');
  const mappedData = response.map(req => ({
    id: req.id,
    projectId: req.projectId || 'p-1',
    title: req.title || '',
    description: req.description || req.desc || '',
    requester: req.requesterId || req.requester || 'usr-5',
    requesterName: req.requesterName || '',
    email: req.email || req.requesterEmail || '',
    type: req.type || 'public',
    priority: req.priority || 'MEDIUM',
    status: req.status || 'pending',
    date: req.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0],
    convertedWorkItemId: req.convertedWorkItemId || req.workItemId || null,
    createdBy: req.createdBy || null,
    customerResponded: req.customerResponded || false,
    declineReason: req.declineReason || null,
    deleted: req.deleted || false,
    archived: req.archived || false,
    forwardedToPM: req.forwardedToPM || false,
    comments: req.comments || [],
    attachments: req.attachments || []
  }));

  localStorage.setItem('plane_requests', JSON.stringify(mappedData));
  return mappedData;
});

export const createRequestAsync = createAsyncThunk('requests/createRequestAsync', async (payload, { getState }) => {
  const newReq = {
    id: payload.id || `req-${Date.now()}`,
    projectId: payload.projectId,
    title: payload.title,
    description: payload.description || payload.desc || '',
    requester: payload.requester || 'usr-5',
    requesterName: payload.requesterName || '',
    email: payload.email || payload.requesterEmail || '',
    type: payload.type || 'public',
    priority: payload.priority || 'MEDIUM',
    status: 'pending',
    date: new Date().toISOString(),
    convertedWorkItemId: null,
    createdBy: payload.createdBy || null,
    customerResponded: payload.customerResponded || false,
    declineReason: null,
    archived: false,
    comments: [],
    attachments: payload.attachments || []
  };

  const response = await apiFetch('/customerRequests', {
    method: 'POST',
    body: JSON.stringify(newReq)
  });

  const state = getState();
  const newList = [...state.requests.list, response];
  localStorage.setItem('plane_requests', JSON.stringify(newList));

  return response;
});

export const updateRequestStatusAsync = createAsyncThunk('requests/updateRequestStatusAsync', async (payload, { getState }) => {
  const { id, ...patchData } = payload; 
  const state = getState();
  const currentList = state.requests.list;
  const idx = currentList.findIndex(r => r.id === id);
  if (idx === -1) {
    throw new Error(`Request with id ${id} not found`);
  }

  const updatedReq = await apiFetch(`/customerRequests/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patchData)
  });

  const newList = currentList.map(r => r.id === id ? { ...r, ...updatedReq } : r);
  localStorage.setItem('plane_requests', JSON.stringify(newList));

  return {
    id,
    status: updatedReq.status,
    workItemId: updatedReq.workItemId,
    customerResponded: updatedReq.customerResponded,
    declineReason: updatedReq.declineReason,
    archived: updatedReq.archived,
    comments: updatedReq.comments,
    attachments: updatedReq.attachments,
    forwardedToPM: updatedReq.forwardedToPM
  };
});

export const deleteRequestAsync = createAsyncThunk('requests/deleteRequestAsync', async (id, { getState }) => {
  await apiFetch(`/customerRequests/${id}`, { method: 'DELETE' });
  const state = getState();
  const currentList = state.requests.list;
  const newList = currentList.filter(r => r.id !== id);
  localStorage.setItem('plane_requests', JSON.stringify(newList));
  return id;
});

export const softDeleteRequestAsync = createAsyncThunk('requests/softDeleteRequestAsync', async (id, { getState }) => {
  await apiFetch(`/customerRequests/${id}`, { method: 'PATCH', body: JSON.stringify({ deleted: true }) });
  const state = getState();
  const currentList = state.requests.list;
  const newList = currentList.map(r => r.id === id ? { ...r, deleted: true } : r);
  localStorage.setItem('plane_requests', JSON.stringify(newList));
  return id;
});

export const restoreRequestFromTrashAsync = createAsyncThunk('requests/restoreRequestFromTrashAsync', async (id, { getState }) => {
  await apiFetch(`/customerRequests/${id}`, { method: 'PATCH', body: JSON.stringify({ deleted: false }) });
  const state = getState();
  const currentList = state.requests.list;
  const newList = currentList.map(r => r.id === id ? { ...r, deleted: false } : r);
  localStorage.setItem('plane_requests', JSON.stringify(newList));
  return id;
});

export const emptyTrashAsync = createAsyncThunk('requests/emptyTrashAsync', async (_, { getState }) => {
  const state = getState();
  const currentList = state.requests.list;
  const deletedRequests = currentList.filter(r => r.deleted);
  
  await Promise.all(
    deletedRequests.map(req => apiFetch(`/customerRequests/${req.id}`, { method: 'DELETE' }))
  );

  const newList = currentList.filter(r => !r.deleted);
  localStorage.setItem('plane_requests', JSON.stringify(newList));
  return newList;
});

const requestsSlice = createSlice({
  name: 'requests',
  initialState: {
    list: getStoredRequests(), 
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRequests.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchRequests.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createRequestAsync.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(updateRequestStatusAsync.fulfilled, (state, action) => {
        const { id, status, workItemId, customerResponded, declineReason, archived, comments, attachments, forwardedToPM } = action.payload;
        const idx = state.list.findIndex(r => r.id === id);
        if (idx !== -1) {
          if (status !== undefined) state.list[idx].status = status;
          if (workItemId !== undefined) state.list[idx].workItemId = workItemId;
          if (customerResponded !== undefined) state.list[idx].customerResponded = customerResponded;
          if (declineReason !== undefined) state.list[idx].declineReason = declineReason;
          if (archived !== undefined) state.list[idx].archived = archived;
          if (comments !== undefined) state.list[idx].comments = comments;
          if (attachments !== undefined) state.list[idx].attachments = attachments;
          if (forwardedToPM !== undefined) state.list[idx].forwardedToPM = forwardedToPM;
        }
      })
      .addCase(deleteRequestAsync.fulfilled, (state, action) => {
        state.list = state.list.filter(r => r.id !== action.payload);
      })
      .addCase(softDeleteRequestAsync.fulfilled, (state, action) => {
        const idx = state.list.findIndex(r => r.id === action.payload);
        if (idx !== -1) {
          state.list[idx].deleted = true;
        }
      })
      .addCase(restoreRequestFromTrashAsync.fulfilled, (state, action) => {
        const idx = state.list.findIndex(r => r.id === action.payload);
        if (idx !== -1) {
          state.list[idx].deleted = false;
        }
      })
      .addCase(emptyTrashAsync.fulfilled, (state, action) => {
        state.list = action.payload;
      });
  }
});

export default requestsSlice.reducer;