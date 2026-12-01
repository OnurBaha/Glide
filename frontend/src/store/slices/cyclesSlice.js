import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

export const fetchCycles = createAsyncThunk(
  'cycles/fetchCycles',
  async (_, { rejectWithValue }) => {
    try {
      const cycles = await apiFetch('/cycles');
      return (cycles || []).map((c) => ({
        id: c.id,
        projectId: c.projectId,
        name: c.name,
        desc: c.desc || '',
        startDate: c.startDate,
        endDate: c.endDate,
        status: c.status,
        targetPoints: c.targetVelocity || 40
      }));
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createCycle = createAsyncThunk(
  'cycles/createCycle',
  async (payload, { rejectWithValue }) => {
    try {
      const c = await apiFetch('/cycles', {
        method: 'POST',
        body: JSON.stringify({
          projectId: payload.projectId,
          name: payload.name,
          desc: payload.desc || '',
          startDate: payload.startDate || new Date().toISOString().split('T')[0],
          endDate: payload.endDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          status: payload.status || 'active',
          targetVelocity: Number(payload.targetPoints) || 40
        })
      });
      return { ...c, targetPoints: c.targetVelocity || 40 };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateCycle = createAsyncThunk(
  'cycles/updateCycle',
  async (payload, { rejectWithValue }) => {
    try {
      const c = await apiFetch(`/cycles/${payload.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: payload.name,
          desc: payload.desc,
          status: payload.status,
          startDate: payload.startDate,
          endDate: payload.endDate,
          targetVelocity: payload.targetPoints !== undefined ? Number(payload.targetPoints) : undefined
        })
      });
      return { ...c, targetPoints: c.targetVelocity || 40 };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteCycle = createAsyncThunk(
  'cycles/deleteCycle',
  async (id, { rejectWithValue }) => {
    try {
      await apiFetch(`/cycles/${id}`, { method: 'DELETE' });
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const cyclesSlice = createSlice({
  name: 'cycles',
  initialState: { list: [], status: 'idle', error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCycles.pending, (state) => { state.status = 'loading'; state.error = null; })
      .addCase(fetchCycles.fulfilled, (state, action) => { state.status = 'succeeded'; state.list = action.payload; })
      .addCase(fetchCycles.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload; })
      .addCase(createCycle.fulfilled, (state, action) => {
        if (action.payload.status === 'active') {
          state.list.forEach((c) => {
            if (c.projectId === action.payload.projectId && c.status === 'active') c.status = 'completed';
          });
        }
        state.list.unshift(action.payload);
      })
      .addCase(updateCycle.fulfilled, (state, action) => {
        const idx = state.list.findIndex((c) => c.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
        if (action.payload.status === 'active') {
          state.list.forEach((c) => {
            if (c.projectId === action.payload.projectId && c.id !== action.payload.id && c.status === 'active') {
              c.status = 'completed';
            }
          });
        }
      })
      .addCase(deleteCycle.fulfilled, (state, action) => {
        state.list = state.list.filter((c) => c.id !== action.payload);
      });
  }
});

export default cyclesSlice.reducer;
