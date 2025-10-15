import { create } from 'zustand';

interface UiState {
  selectedProject: string | null;
  selectedSurvey: string | null;
  sidebarOpen: boolean;
  setSelectedProject: (projectId: string | null) => void;
  setSelectedSurvey: (surveyId: string | null) => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  selectedProject: null,
  selectedSurvey: null,
  sidebarOpen: true,
  setSelectedProject: (projectId) => set({ selectedProject: projectId }),
  setSelectedSurvey: (surveyId) => set({ selectedSurvey: surveyId }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));
