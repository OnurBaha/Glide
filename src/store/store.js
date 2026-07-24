import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import projectsReducer from './slices/projectsSlice';
import workItemsReducer from './slices/workItemsSlice';
import cyclesReducer from './slices/cyclesSlice';
import modulesReducer from './slices/modulesSlice';
import docsReducer from './slices/docsSlice';
import requestsReducer from './slices/requestsSlice';
import automationsReducer from './slices/automationsSlice';
import peopleReducer from './slices/peopleSlice';
import settingsReducer from './slices/settingsSlice';
import aiReducer from './slices/aiSlice';
import reportsReducer from './slices/reportsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    projects: projectsReducer,
    workItems: workItemsReducer,
    cycles: cyclesReducer,
    modules: modulesReducer,
    docs: docsReducer,
    requests: requestsReducer,
    automations: automationsReducer,
    people: peopleReducer,
    settings: settingsReducer,
    ai: aiReducer,
    reports: reportsReducer,
  }
});
