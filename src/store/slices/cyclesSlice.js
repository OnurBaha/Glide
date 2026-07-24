import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

export const fetchCycles = createAsyncThunk(
  'cycles/fetchCycles',
  async (_, { rejectWithValue }) => {
    try {
      const cycles = await apiFetch('/cycles');
      return cycles.map(c => ({
        id: c.id,
        projectId: c.projectId,
        name: c.name,
        startDate: c.startDate,
        endDate: c.endDate,
        status: c.status,
        targetPoints: c.targetPoints || 40
      }));
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createCycle = createAsyncThunk(
  'cycles/createCycle',
  async (payload, { getState, rejectWithValue }) => {
    try {
      if (payload.status === 'active') {
        const state = getState();
        const activeCycles = state.cycles.list.filter(c => c.projectId === payload.projectId && c.status === 'active');
        for (const cycle of activeCycles) {
          await apiFetch(`/cycles/${cycle.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: 'completed' })
          });
        }
      }

      const newCycle = {
        id: `cycle-${Date.now()}`,
        projectId: payload.projectId,
        name: payload.name,
        startDate: payload.startDate || new Date().toISOString().split('T')[0],
        endDate: payload.endDate || new Date(Date.now() + 14*24*60*60*1000).toISOString().split('T')[0],
        status: payload.status || 'active',
        targetPoints: payload.targetPoints || 40
      };

      await apiFetch('/cycles', {
        method: 'POST',
        body: JSON.stringify(newCycle)
      });

      return newCycle;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateCycle = createAsyncThunk(
  'cycles/updateCycle',
  async (payload, { getState, rejectWithValue }) => {
    try {
      if (payload.status === 'active') {
        const state = getState();
        const cycleToUpdate = state.cycles.list.find(c => c.id === payload.id);
        const projectId = cycleToUpdate ? cycleToUpdate.projectId : payload.projectId;
        if (projectId) {
          const activeCycles = state.cycles.list.filter(c => c.projectId === projectId && c.status === 'active' && c.id !== payload.id);
          for (const cycle of activeCycles) {
            await apiFetch(`/cycles/${cycle.id}`, {
              method: 'PATCH',
              body: JSON.stringify({ status: 'completed' })
            });
          }
        }
      }

      await apiFetch(`/cycles/${payload.id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      });
      return payload;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteCycle = createAsyncThunk(
  'cycles/deleteCycle',
  async (id, { rejectWithValue }) => {
    try {
      await apiFetch(`/cycles/${id}`, {
        method: 'DELETE'
      });
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const cyclesSlice = createSlice({
  name: 'cycles',
  initialState: {
    list: [],
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCycles.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCycles.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload;
      })
      .addCase(fetchCycles.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(createCycle.fulfilled, (state, action) => {
        state.list.push(action.payload);
        if (action.payload.status === 'active') {
          const projectId = action.payload.projectId;
          if (projectId) {
            state.list.forEach(c => {
              if (c.projectId === projectId && c.id !== action.payload.id && c.status === 'active') {
                c.status = 'completed';
              }
            });
          }
        }
      })
      .addCase(updateCycle.fulfilled, (state, action) => {
        const idx = state.list.findIndex(c => c.id === action.payload.id);
        if (idx !== -1) {
          state.list[idx] = { ...state.list[idx], ...action.payload };
        }
        
        if (action.payload.status === 'active') {
          const updatedCycle = state.list.find(c => c.id === action.payload.id);
          const projectId = updatedCycle ? updatedCycle.projectId : null;
          if (projectId) {
            state.list.forEach(c => {
              if (c.projectId === projectId && c.id !== action.payload.id && c.status === 'active') {
                c.status = 'completed';
              }
            });
          }
        }
      })
      .addCase(deleteCycle.fulfilled, (state, action) => {
        state.list = state.list.filter(c => c.id !== action.payload);
      });
  }
});

export default cyclesSlice.reducer;
