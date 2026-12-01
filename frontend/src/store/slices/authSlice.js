import { createSlice, createAsyncThunk, current } from '@reduxjs/toolkit';
import { apiFetch, AUTH_STORAGE_KEY, TOKEN_STORAGE_KEY } from '../../services/api';

const getInitialState = () => {
  const saved = localStorage.getItem(AUTH_STORAGE_KEY);
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (saved && token) {
    try {
      const parsed = JSON.parse(saved);
      return {
        currentUser: parsed.currentUser || null,
        activeRole: parsed.activeRole || parsed.currentUser?.role || 'Member',
        activeProjectId: parsed.activeProjectId || '',
        workspaces: parsed.workspaces || ['Marmara Teknoloji Geliştirme Alanı'],
        isAuthenticated: Boolean(parsed.currentUser && token),
        error: null
      };
    } catch {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }
  return {
    currentUser: null,
    activeRole: 'Member',
    activeProjectId: '',
    workspaces: ['Marmara Teknoloji Geliştirme Alanı'],
    isAuthenticated: false,
    error: null
  };
};

export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const res = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: (email || '').trim(), password })
      });
      if (res?.token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
      }
      return {
        role: res.role,
        user: res.user
      };
    } catch (error) {
      return rejectWithValue(error.message || 'Giriş yapılamadı.');
    }
  }
);

export const changeRole = createAsyncThunk(
  'auth/changeRole',
  async (role, { getState, rejectWithValue }) => {
    try {
      const currentUser = getState().auth.currentUser;
      if (!currentUser) throw new Error('Aktif kullanıcı bulunamadı.');
      return {
        role,
        user: { ...currentUser, role }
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
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(AUTH_STORAGE_KEY);
    },
    setRole: (state, action) => {
      state.activeRole = action.payload;
      if (state.currentUser) {
        state.currentUser = { ...state.currentUser, role: action.payload };
      }
      if (state.isAuthenticated) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(current(state)));
      }
    },
    setActiveProject: (state, action) => {
      state.activeProjectId = action.payload;
      if (state.isAuthenticated) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(current(state)));
      }
    },
    updateProfile: (state, action) => {
      const { name, email, avatar } = action.payload;
      if (state.currentUser) {
        state.currentUser.name = name || state.currentUser.name;
        state.currentUser.email = email || state.currentUser.email;
        state.currentUser.avatar = avatar || state.currentUser.avatar;
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(current(state)));
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        const { role, user } = action.payload;
        state.activeRole = role;
        state.isAuthenticated = true;
        state.currentUser = user;
        state.error = null;
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(current(state)));
      })
      .addCase(login.rejected, (state, action) => {
        state.error = action.payload || 'Giriş yapılamadı.';
      })
      .addCase(changeRole.fulfilled, (state, action) => {
        state.activeRole = action.payload.role;
        state.currentUser = action.payload.user;
        if (state.isAuthenticated) {
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(current(state)));
        }
      });
  }
});

export const { logout, setRole, setActiveProject, updateProfile } = authSlice.actions;
export default authSlice.reducer;
