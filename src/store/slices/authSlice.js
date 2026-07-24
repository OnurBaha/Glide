import { createSlice, createAsyncThunk, current } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';
import db from '../../../db.json';

const mappedPeople = (db.users || []).map(u => ({
  id: u.id,
  name: u.name,
  email: u.email,
  avatar: (u.avatar && u.avatar.startsWith('http')) ? u.avatar : '',
  role: u.role === 'admin' ? 'Admin' : u.role === 'manager' ? 'Project Manager' : u.role === 'member' ? 'Member' : 'Guest',
  password: u.password
}));

const getInitialState = () => {
  const saved = localStorage.getItem('plane_auth');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return {
        currentUser: parsed.currentUser !== undefined ? parsed.currentUser : mappedPeople[0],
        activeRole: parsed.activeRole || 'Admin',
        activeProjectId: parsed.activeProjectId || 'p-1',
        workspaces: parsed.workspaces || ['Marmara Teknoloji Geliştirme Alanı'],
        isAuthenticated: parsed.isAuthenticated !== undefined ? parsed.isAuthenticated : true,
        error: parsed.error || null
      };
    } catch (e) { }
  }
  return {
    currentUser: null,
    activeRole: 'Admin',
    activeProjectId: 'p-1',
    workspaces: ['Marmara Teknoloji Geliştirme Alanı'],
    isAuthenticated: false,
    error: null
  };
};

export const changeRole = createAsyncThunk(
  'auth/changeRole',
  async (role, { rejectWithValue }) => {
    try {
      const mapping = {
        'Admin': 'u-1',
        'Project Manager': 'u-2',
        'Member': 'u-3',
        'Guest': 'u-9'
      };
      const userId = mapping[role] || 'u-1';
      const user = await apiFetch(`/users/${userId}`);

      const roleMapping = {
        admin: 'Admin',
        manager: 'Project Manager',
        member: 'Member',
        guest: 'Guest'
      };

      return {
        role, user: {
          id: user.id,
          name: user.name,
          email: user.email,
          avatar: (user.avatar && user.avatar.startsWith('http')) ? user.avatar : '',
          role: roleMapping[user.role] || 'Guest',
          password: user.password
        }
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async (payload, { rejectWithValue }) => {
    try {
      const { email, password } = payload;
      let users = [];
      try {
        users = await apiFetch('/users');
      } catch (e) {
        users = db.users || [];
      }

      const normEmail = (email || '').trim().toLowerCase();
      const baseEmail = normEmail.replace('.tech.hub', '').replace('.tech', '');

      const user = users.find((u) => {
        const uNorm = (u.email || '').trim().toLowerCase();
        const uBase = uNorm.replace('.tech.hub', '').replace('.tech', '');
        return (uNorm === normEmail || uBase === baseEmail) && u.password === password;
      });

      if (!user) {
        throw new Error('E-posta adresi veya şifre hatalı.');
      }

      const roleMapping = {
        admin: 'Admin',
        manager: 'Project Manager',
        member: 'Member',
        guest: 'Guest'
      };

      return {
        role: roleMapping[user.role] || 'Member',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          avatar: (user.avatar && user.avatar.startsWith('http')) ? user.avatar : '',
          role: roleMapping[user.role] || 'Member',
          password: user.password
        }
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: getInitialState(),
  reducers: {
    logout: (state) => {
      state.isAuthenticated = false;
      state.currentUser = null;
      state.error = null;
      localStorage.setItem('plane_auth', JSON.stringify(current(state)));
    },
    setRole: (state, action) => {
      state.activeRole = action.payload;
      const mapping = {
        'Admin': 'u-1',
        'Project Manager': 'u-2',
        'Member': 'u-3',
        'Guest': 'u-9'
      };
      const userId = mapping[action.payload] || 'u-1';
      const user = mappedPeople.find(p => p.id === userId);
      state.currentUser = user || mappedPeople[0];
      if (state.isAuthenticated) {
        localStorage.setItem('plane_auth', JSON.stringify(current(state)));
      }
    },
    setActiveProject: (state, action) => {
      state.activeProjectId = action.payload;
      if (state.isAuthenticated) {
        localStorage.setItem('plane_auth', JSON.stringify(current(state)));
      }
    },
    updateProfile: (state, action) => {
      const { name, email, avatar, password } = action.payload;
      if (state.currentUser) {
        state.currentUser.name = name || state.currentUser.name;
        state.currentUser.email = email || state.currentUser.email;
        state.currentUser.avatar = avatar || state.currentUser.avatar;
        if (password) {
          state.currentUser.password = password;
        }
        localStorage.setItem('plane_auth', JSON.stringify(current(state)));
      }
    }
  },
  extraReducers: (builder) => {
    builder.addCase(login.pending, (state) => {
      state.error = null;
    });
    builder.addCase(login.fulfilled, (state, action) => {
      const { role, user } = action.payload;
      state.activeRole = role;
      state.isAuthenticated = true;
      state.currentUser = user;
      state.error = null;
      localStorage.setItem('plane_auth', JSON.stringify(current(state)));
    });
    builder.addCase(login.rejected, (state, action) => {
      state.error = action.payload || 'Giriş yapılamadı.';
    });
    builder.addCase(changeRole.fulfilled, (state, action) => {
      const { role, user } = action.payload;
      state.activeRole = role;
      state.currentUser = user;
      state.error = null;
      if (state.isAuthenticated) {
        localStorage.setItem('plane_auth', JSON.stringify(current(state)));
      }
    });
    builder.addCase(changeRole.rejected, (state, action) => {
      state.error = action.payload || 'Rol değiştirilemedi.';
    });
  }
});

export const { logout, setRole, setActiveProject, updateProfile } = authSlice.actions;
export default authSlice.reducer;
