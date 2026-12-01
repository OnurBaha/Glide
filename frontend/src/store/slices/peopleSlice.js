import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

const mapPerson = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  title: u.title || '',
  avatar: u.avatar && u.avatar.startsWith('http')
    ? u.avatar
    : `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(u.name || 'U')}`,
  role: u.role || 'Member'
});

export const fetchPeople = createAsyncThunk(
  'people/fetchPeople',
  async (_, { rejectWithValue }) => {
    try {
      const users = await apiFetch('/users');
      return (users || []).map(mapPerson);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const inviteMember = createAsyncThunk(
  'people/inviteMember',
  async (payload, { rejectWithValue }) => {
    try {
      const created = await apiFetch('/users', {
        method: 'POST',
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          role: payload.role || 'Member',
          title: payload.title || '',
          avatar: payload.avatar || '',
          password: payload.password || 'password123'
        })
      });
      return mapPerson(created);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const changeMemberRole = createAsyncThunk(
  'people/changeMemberRole',
  async ({ id, role }, { rejectWithValue }) => {
    try {
      const updated = await apiFetch(`/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role })
      });
      return mapPerson(updated);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const removeMember = createAsyncThunk(
  'people/removeMember',
  async (id, { rejectWithValue }) => {
    try {
      await apiFetch(`/users/${id}`, { method: 'DELETE' });
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateMember = createAsyncThunk(
  'people/updateMember',
  async (payload, { rejectWithValue }) => {
    try {
      const updated = await apiFetch(`/users/${payload.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          avatar: payload.avatar,
          password: payload.password
        })
      });
      return mapPerson(updated);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const peopleSlice = createSlice({
  name: 'people',
  initialState: { list: [], status: 'idle', error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPeople.pending, (state) => { state.status = 'loading'; state.error = null; })
      .addCase(fetchPeople.fulfilled, (state, action) => { state.status = 'succeeded'; state.list = action.payload; })
      .addCase(fetchPeople.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload; })
      .addCase(inviteMember.fulfilled, (state, action) => { state.list.push(action.payload); })
      .addCase(changeMemberRole.fulfilled, (state, action) => {
        const idx = state.list.findIndex((m) => m.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(removeMember.fulfilled, (state, action) => {
        state.list = state.list.filter((m) => m.id !== action.payload);
      })
      .addCase(updateMember.fulfilled, (state, action) => {
        const idx = state.list.findIndex((m) => m.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      });
  }
});

export default peopleSlice.reducer;
