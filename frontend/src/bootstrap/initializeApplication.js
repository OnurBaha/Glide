import { fetchProjects } from '../store/slices/projectsSlice';
import { fetchWorkItems } from '../store/slices/workItemsSlice';
import { fetchCycles } from '../store/slices/cyclesSlice';
import { fetchModules } from '../store/slices/modulesSlice';
import { fetchPeople } from '../store/slices/peopleSlice';
import { fetchSettings } from '../store/slices/settingsSlice';

import { fetchDocs } from '../store/slices/docsSlice';
import { fetchRequests } from '../store/slices/requestsSlice';
import { fetchAutomations } from '../store/slices/automationsSlice';
import { fetchReports } from '../store/slices/reportsSlice';
import { fetchAiInteractions } from '../store/slices/aiSlice';

export function initializeCoreData(dispatch) {
  dispatch(fetchProjects());
  dispatch(fetchWorkItems());
  dispatch(fetchCycles());
  dispatch(fetchModules());
  dispatch(fetchPeople());
  dispatch(fetchSettings());
}

export function initializeSecondaryData(dispatch) {
  dispatch(fetchDocs());
  dispatch(fetchRequests());
  dispatch(fetchAutomations());
  dispatch(fetchReports());
  dispatch(fetchAiInteractions());
}

export function initializeAllData(dispatch) {
  initializeCoreData(dispatch);
  initializeSecondaryData(dispatch);
}
