import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

export const fetchProjects = createAsyncThunk(
  'projects/fetchProjects',
  async (_, { rejectWithValue }) => {
    try {
      const projects = await apiFetch('/projects');
      return projects.map(p => {
        const membersList = Array.isArray(p.members) && p.members.length > 0 ? p.members : [p.ownerId || 'u-1'];
        return {
          id: p.id,
          key: p.key || p.id.substring(0, 3).toUpperCase(),
          name: p.name,
          org: p.org || 'Marmara Tech Hub',
          icon: p.name.charAt(0).toUpperCase(),
          color: p.color || '#6366f1',
          status: p.health === 'on-track' ? 'On Track' : p.health === 'at-risk' ? 'At Risk' : p.health === 'behind' ? 'Behind' : p.health === 'paused' ? 'Paused' : 'On Track',
          desc: p.description || '',
          ownerId: p.ownerId || 'u-1',
          startDate: p.startDate || '',
          dueDate: p.dueDate || '',
          archived: p.archived || false,
          members: membersList
        };
      });
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createProject = createAsyncThunk(
  'projects/createProject',
  async (payload, { rejectWithValue }) => {
    try {
      const statusValue = payload.status || 'On Track';
      const healthValue = statusValue === 'On Track' ? 'on-track' : statusValue === 'At Risk' ? 'at-risk' : statusValue === 'Behind' ? 'behind' : 'paused';

      const dbProject = await apiFetch('/projects', {
        method: 'POST',
        body: JSON.stringify({
          key: payload.key || 'PROJ',
          name: payload.name,
          description: payload.desc || '',
          ownerId: payload.ownerId || 'u-1',
          status: 'active',
          org: payload.org || 'Marmara Tech Hub',
          color: payload.color || '#3b82f6',
          health: healthValue,
          startDate: payload.startDate || '',
          dueDate: payload.dueDate || ''
        })
      });

      const realId = dbProject.id;
      const members = payload.members || [payload.ownerId || 'u-1'];

      for (const userId of members) {
        await apiFetch('/projectMembers', {
          method: 'POST',
          body: JSON.stringify({
            projectId: realId,
            userId,
            role: userId === (payload.ownerId || 'u-1') ? 'owner' : 'developer'
          })
        });
      }

      await apiFetch('/docs', {
        method: 'POST',
        body: JSON.stringify({
          projectId: realId,
          title: `${payload.name} - Başlangıç Rehberi`,
          content: `### Hoş Geldiniz!\n\n**${payload.name}** projesine ait ana dokümantasyon alanına hoş geldiniz.\n\nBu doküman proje başlangıcında ekibe rehberlik etmesi amacıyla otomatik olarak oluşturulmuştur. Proje detaylarını ve gereksinimleri bu alanda belgeleyebilirsiniz.`,
          sharedWithGuest: false,
          linkedWorkItemIds: [],
          comments: [],
          attachments: []
        })
      });

      return {
        id: realId,
        key: dbProject.key || payload.key || 'PROJ',
        name: payload.name,
        org: payload.org || 'Marmara Tech Hub',
        icon: payload.name.charAt(0).toUpperCase(),
        color: payload.color || '#3b82f6',
        status: statusValue,
        desc: payload.desc || '',
        ownerId: payload.ownerId || 'u-1',
        startDate: payload.startDate || '',
        dueDate: payload.dueDate || '',
        members: members
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateProject = createAsyncThunk(
  'projects/updateProject',
  async (payload, { rejectWithValue }) => {
    try {
      await apiFetch(`/projects/${payload.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: payload.name,
          description: payload.desc,
          org: payload.org,
          color: payload.color,
          ownerId: payload.ownerId,
          health: payload.status === 'On Track' ? 'on-track' : payload.status === 'At Risk' ? 'at-risk' : payload.status === 'Behind' ? 'behind' : 'paused',
          startDate: payload.startDate,
          dueDate: payload.dueDate,
          ...(payload.archived !== undefined ? { archived: payload.archived } : {})
        })
      });
      return payload;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addProjectMember = createAsyncThunk(
  'projects/addProjectMember',
  async ({ projectId, userId, role = 'developer' }, { rejectWithValue }) => {
    try {
      await apiFetch('/projectMembers', {
        method: 'POST',
        body: JSON.stringify({
          projectId,
          userId,
          role
        })
      });
      return { projectId, userId };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const removeProjectMember = createAsyncThunk(
  'projects/removeProjectMember',
  async ({ projectId, userId }, { rejectWithValue }) => {
    try {
      const allPMs = await apiFetch('/projectMembers');
      const pm = allPMs.find(m => m.projectId === projectId && m.userId === userId);
      if (pm) {
        await apiFetch(`/projectMembers/${pm.id}`, {
          method: 'DELETE'
        });
      }
      return { projectId, userId };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteProject = createAsyncThunk(
  'projects/deleteProject',
  async (id, { rejectWithValue }) => {
    try {
      
      await apiFetch(`/projects/${id}`, { method: 'DELETE' });

      try {
        const allPMs = await apiFetch('/projectMembers');
        const projectPMs = allPMs.filter(m => m.projectId === id);
        for (const pm of projectPMs) {
          await apiFetch(`/projectMembers/${pm.id}`, { method: 'DELETE' });
        }
      } catch {  }

      try {
        const allWikis = await apiFetch('/docs');
        const projectWikis = allWikis.filter(w => w.projectId === id);
        for (const wiki of projectWikis) {
          await apiFetch(`/docs/${wiki.id}`, { method: 'DELETE' });
        }
      } catch {  }

      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const projectsSlice = createSlice({
  name: 'projects',
  initialState: {
    list: [],
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(updateProject.fulfilled, (state, action) => {
        const idx = state.list.findIndex(p => p.id === action.payload.id);
        if (idx !== -1) {
          state.list[idx] = { ...state.list[idx], ...action.payload };
        }
      })
      .addCase(addProjectMember.fulfilled, (state, action) => {
        const { projectId, userId } = action.payload;
        const proj = state.list.find(p => p.id === projectId);
        if (proj) {
          if (!proj.members) proj.members = [];
          if (!proj.members.includes(userId)) {
            proj.members.push(userId);
          }
        }
      })
      .addCase(removeProjectMember.fulfilled, (state, action) => {
        const { projectId, userId } = action.payload;
        const proj = state.list.find(p => p.id === projectId);
        if (proj) {
          if (proj.members) {
            proj.members = proj.members.filter(id => id !== userId);
          }
        }
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.list = state.list.filter(p => p.id !== action.payload);
      });
  }
});

export default projectsSlice.reducer;
