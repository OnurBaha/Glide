import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

export const fetchDocs = createAsyncThunk('docs/fetchDocs', async () => {
  const response = await apiFetch('/docs');
  return (response || []).map((doc) => ({
    ...doc,
    title: doc.title || 'Başlıksız Belge',
    content: doc.content || '',
    linkedWorkItemIds: doc.linkedWorkItemIds || [],
    comments: doc.comments || [],
    attachments: doc.attachments || []
  }));
});

export const createDocAsync = createAsyncThunk('docs/createDocAsync', async (payload) => {
  return await apiFetch('/docs', {
    method: 'POST',
    body: JSON.stringify({
      projectId: payload.projectId || null,
      title: payload.title || 'Başlıksız Belge',
      content: payload.content || '',
      isFile: Boolean(payload.isFile),
      sharedWithGuest: Boolean(payload.sharedWithGuest),
      linkedWorkItemIds: payload.linkedWorkItemIds || [],
      attachments: payload.attachments || []
    })
  });
});

export const updateDocAsync = createAsyncThunk('docs/updateDocAsync', async (payload) => {
  return await apiFetch(`/docs/${payload.id}`, {
    method: 'PATCH',
    body: JSON.stringify({
      title: payload.title,
      content: payload.content,
      sharedWithGuest: payload.sharedWithGuest,
      linkedWorkItemIds: payload.linkedWorkItemIds,
      attachments: payload.attachments
    })
  });
});

export const deleteDocAsync = createAsyncThunk('docs/deleteDocAsync', async (id) => {
  await apiFetch(`/docs/${id}`, { method: 'DELETE' });
  return id;
});

export const addDocCommentAsync = createAsyncThunk('docs/addDocCommentAsync', async ({ docId, text }) => {
  return await apiFetch(`/docs/${docId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ text })
  });
});

export const editDocCommentAsync = createAsyncThunk('docs/editDocCommentAsync', async ({ docId, commentId, text }, { getState }) => {
  const doc = getState().docs.list.find((d) => d.id === docId);
  if (!doc) throw new Error('Doküman bulunamadı');
  return {
    ...doc,
    comments: (doc.comments || []).map((c) => (c.id === commentId ? { ...c, text } : c))
  };
});

export const deleteDocCommentAsync = createAsyncThunk('docs/deleteDocCommentAsync', async ({ docId, commentId }, { getState }) => {
  const doc = getState().docs.list.find((d) => d.id === docId);
  if (!doc) throw new Error('Doküman bulunamadı');
  return {
    ...doc,
    comments: (doc.comments || []).filter((c) => c.id !== commentId)
  };
});

const docsSlice = createSlice({
  name: 'docs',
  initialState: { list: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDocs.pending, (state) => { state.loading = true; })
      .addCase(fetchDocs.fulfilled, (state, action) => { state.loading = false; state.list = action.payload; })
      .addCase(fetchDocs.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
      .addCase(createDocAsync.fulfilled, (state, action) => { state.list.unshift(action.payload); })
      .addCase(updateDocAsync.fulfilled, (state, action) => {
        const idx = state.list.findIndex((d) => d.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(deleteDocAsync.fulfilled, (state, action) => {
        state.list = state.list.filter((d) => d.id !== action.payload);
      })
      .addCase(addDocCommentAsync.fulfilled, (state, action) => {
        const idx = state.list.findIndex((d) => d.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(editDocCommentAsync.fulfilled, (state, action) => {
        const idx = state.list.findIndex((d) => d.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(deleteDocCommentAsync.fulfilled, (state, action) => {
        const idx = state.list.findIndex((d) => d.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      });
  }
});

export default docsSlice.reducer;
