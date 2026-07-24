import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

export const fetchAutomations = createAsyncThunk(
  'automations/fetchAll',
  async () => {
    return await apiFetch('/automations');
  }
);

export const addAutomation = createAsyncThunk(
  'automations/add',
  async (newAuto) => {
    return await apiFetch('/automations', {
      method: 'POST',
      body: JSON.stringify(newAuto)
    });
  }
);

export const toggleAutomationActive = createAsyncThunk(
  'automations/toggleActive',
  async ({ id, active }) => {
    return await apiFetch(`/automations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ active })
    });
  }
);

export const deleteAutomationRule = createAsyncThunk(
  'automations/delete',
  async (id) => {
    await apiFetch(`/automations/${id}`, {
      method: 'DELETE'
    });
    return id;
  }
);

const automationsSlice = createSlice({
  name: 'automations',
  initialState: {
    list: [],
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAutomations.fulfilled, (state, action) => {
        state.list = action.payload;
        state.status = 'succeeded';
      })
      .addCase(addAutomation.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(toggleAutomationActive.fulfilled, (state, action) => {
        const idx = state.list.findIndex(a => a.id === action.payload.id);
        if (idx !== -1) {
          state.list[idx].active = action.payload.active;
        }
      })
      .addCase(deleteAutomationRule.fulfilled, (state, action) => {
        state.list = state.list.filter(a => a.id !== action.payload);
      });
  }
});

export default automationsSlice.reducer;
