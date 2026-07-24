import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

export const fetchPeople = createAsyncThunk(
  'people/fetchPeople',
  async (_, { rejectWithValue }) => {
    try {
      const users = await apiFetch('/users');
      return users.map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        avatar: (u.avatar && u.avatar.startsWith('http')) ? u.avatar : `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || 'User')}&background=6366f1&color=fff`,
        role: u.role === 'admin' ? 'Admin' : u.role === 'manager' ? 'Project Manager' : u.role === 'member' ? 'Member' : 'Guest'
      }));
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const inviteMember = createAsyncThunk(
  'people/inviteMember',
  async (payload, { rejectWithValue }) => {
    try {
      const newMember = {
        id: payload.id || `usr-${Date.now()}`,
        name: payload.name,
        email: payload.email,
        role: payload.role || 'Member',
        avatar: payload.avatar || `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 1000000)}?w=100&auto=format&fit=crop&q=60`,
        message: 'No messages yet.'
      };

      await apiFetch('/users', {
        method: 'POST',
        body: JSON.stringify({
          id: newMember.id,
          name: newMember.name,
          email: newMember.email,
          role: newMember.role === 'Admin' ? 'admin' : newMember.role === 'Project Manager' ? 'manager' : newMember.role === 'Member' ? 'member' : 'guest',
          avatar: newMember.avatar,
          password: payload.password || 'password123',
          status: 'active'
        })
      });

      return newMember;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const changeMemberRole = createAsyncThunk(
  'people/changeMemberRole',
  async ({ id, role }, { rejectWithValue }) => {
    try {
      const serverRole = role === 'Admin' ? 'admin' : role === 'Project Manager' ? 'manager' : role === 'Member' ? 'member' : 'guest';
      await apiFetch(`/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role: serverRole })
      });
      return { id, role };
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
      const patchData = {};
      if (payload.name !== undefined) patchData.name = payload.name;
      if (payload.email !== undefined) patchData.email = payload.email;
      if (payload.avatar !== undefined) patchData.avatar = payload.avatar;
      if (payload.password !== undefined) patchData.password = payload.password;

      await apiFetch(`/users/${payload.id}`, {
        method: 'PATCH',
        body: JSON.stringify(patchData)
      });
      return payload;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const peopleSlice = createSlice({
  name: 'people',
  initialState: {
    list: [],
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPeople.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchPeople.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload;
      })
      .addCase(fetchPeople.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(inviteMember.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(changeMemberRole.fulfilled, (state, action) => {
        const { id, role } = action.payload;
        const idx = state.list.findIndex(m => m.id === id);
        if (idx !== -1) {
          state.list[idx].role = role;
        }
      })
      .addCase(removeMember.fulfilled, (state, action) => {
        state.list = state.list.filter(m => m.id !== action.payload);
      })
      .addCase(updateMember.fulfilled, (state, action) => {
        const { id, name, email, avatar } = action.payload;
        const idx = state.list.findIndex(m => m.id === id);
        if (idx !== -1) {
          state.list[idx].name = name || state.list[idx].name;
          state.list[idx].email = email || state.list[idx].email;
          state.list[idx].avatar = avatar || state.list[idx].avatar;
        }
      });
  }
});

export default peopleSlice.reducer;
