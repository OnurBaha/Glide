import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

export const fetchDocs = createAsyncThunk('docs/fetchDocs', async () => {
  const response = await apiFetch('/docs');
  return response.map(doc => ({
    id: doc.id,
    projectId: doc.projectId || 'p-1',
    title: doc.title || 'Başlıksız Belge',
    content: doc.content || '',
    sharedWithGuest: doc.visibility === 'public' || doc.sharedWithGuest || false,
    linkedWorkItemIds: doc.linkedWorkItemIds || [],
    comments: doc.comments ? doc.comments.filter(c => c && c.text && c.text.trim()) : [],
    isFile: doc.isFile || false,
    fileData: doc.fileData || null,
    fileName: doc.fileName || null,
    fileType: doc.fileType || null,
    fileSize: doc.fileSize || null,
    attachments: doc.attachments || [],
  }));
});

export const createDocAsync = createAsyncThunk('docs/createDocAsync', async (payload) => {
  const newDoc = {
    id: payload.id || `doc-${Date.now()}`,
    projectId: payload.projectId,
    title: payload.title || 'Untitled Document',
    content: payload.content || '',
    sharedWithGuest: payload.sharedWithGuest || false,
    linkedWorkItemIds: [],
    comments: [],
    isFile: payload.isFile || false,
    fileData: payload.fileData || null,
    fileName: payload.fileName || null,
    fileType: payload.fileType || null,
    fileSize: payload.fileSize || null,
    attachments: payload.attachments || [],
    authorId: payload.authorId || 'guest',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const response = await apiFetch('/docs', {
    method: 'POST',
    body: JSON.stringify(newDoc)
  });
  return response;
});

export const updateDocAsync = createAsyncThunk('docs/updateDocAsync', async (payload) => {
  const { id } = payload;
  const payloadWithDate = {
    ...payload,
    updatedAt: new Date().toISOString()
  };
  const response = await apiFetch(`/docs/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payloadWithDate)
  });
  return response;
});

export const deleteDocAsync = createAsyncThunk('docs/deleteDocAsync', async (id) => {
  await apiFetch(`/docs/${id}`, {
    method: 'DELETE'
  });
  return id;
});

export const addDocCommentAsync = createAsyncThunk(
  'docs/addDocCommentAsync',
  async ({ docId, userId, userName, avatar, text }, { getState }) => {
    const state = getState();
    const doc = state.docs.list.find(d => d.id === docId);
    if (!doc) throw new Error("Document not found");

    const newComment = {
      id: `comment-${Date.now()}`,
      userId,
      userName,
      avatar,
      text,
      timestamp: new Date().toISOString()
    };

    const updatedComments = [...(doc.comments || []), newComment];
    const response = await apiFetch(`/docs/${docId}`, {
      method: 'PATCH',
      body: JSON.stringify({ comments: updatedComments })
    });
    return response;
  }
);

export const editDocCommentAsync = createAsyncThunk(
  'docs/editDocCommentAsync',
  async ({ docId, commentId, text }, { getState }) => {
    const state = getState();
    const doc = state.docs.list.find(d => d.id === docId);
    if (!doc) throw new Error("Document not found");

    const updatedComments = doc.comments.map(c => {
      if (c.id === commentId) {
        return { ...c, text, timestamp: new Date().toISOString() };
      }
      return c;
    });

    const response = await apiFetch(`/docs/${docId}`, {
      method: 'PATCH',
      body: JSON.stringify({ comments: updatedComments })
    });
    return response;
  }
);

export const deleteDocCommentAsync = createAsyncThunk(
  'docs/deleteDocCommentAsync',
  async ({ docId, commentId }, { getState }) => {
    const state = getState();
    const doc = state.docs.list.find(d => d.id === docId);
    if (!doc) throw new Error("Document not found");

    const updatedComments = doc.comments.filter(c => c.id !== commentId);

    const response = await apiFetch(`/docs/${docId}`, {
      method: 'PATCH',
      body: JSON.stringify({ comments: updatedComments })
    });
    return response;
  }
);

const docsSlice = createSlice({
  name: 'docs',
  initialState: {
    list: [],
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDocs.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchDocs.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchDocs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createDocAsync.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(updateDocAsync.fulfilled, (state, action) => {
        const idx = state.list.findIndex(d => d.id === action.payload.id);
        if (idx !== -1) {
          state.list[idx] = { ...state.list[idx], ...action.payload };
        }
      })
      .addCase(deleteDocAsync.fulfilled, (state, action) => {
        state.list = state.list.filter(d => d.id !== action.payload);
      })
      .addCase(addDocCommentAsync.fulfilled, (state, action) => {
        const idx = state.list.findIndex(d => d.id === action.payload.id);
        if (idx !== -1) {
          state.list[idx] = action.payload;
        }
      })
      .addCase(editDocCommentAsync.fulfilled, (state, action) => {
        const idx = state.list.findIndex(d => d.id === action.payload.id);
        if (idx !== -1) {
          state.list[idx] = action.payload;
        }
      })
      .addCase(deleteDocCommentAsync.fulfilled, (state, action) => {
        const idx = state.list.findIndex(d => d.id === action.payload.id);
        if (idx !== -1) {
          state.list[idx] = action.payload;
        }
      });
  }
});

export default docsSlice.reducer;