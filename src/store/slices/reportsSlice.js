import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

export const fetchReports = createAsyncThunk(
  'reports/fetchReports',
  async (_, { rejectWithValue }) => {
    try {
      return await apiFetch('/reports');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addReport = createAsyncThunk(
  'reports/addReport',
  async (payload, { rejectWithValue }) => {
    try {
      const newReport = {
        id: `rep-${Date.now()}`,
        ...payload,
        generatedAt: new Date().toISOString()
      };

      await apiFetch('/reports', {
        method: 'POST',
        body: JSON.stringify(newReport)
      });

      return newReport;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteReport = createAsyncThunk(
  'reports/deleteReport',
  async (id, { rejectWithValue }) => {
    try {
      await apiFetch(`/reports/${id}`, { method: 'DELETE' });
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const reportsSlice = createSlice({
  name: 'reports',
  initialState: {
    list: [],
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchReports.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchReports.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload;
      })
      .addCase(fetchReports.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(addReport.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(deleteReport.fulfilled, (state, action) => {
        state.list = state.list.filter(r => r.id !== action.payload);
      });
  }
});

export default reportsSlice.reducer;
