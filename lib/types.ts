// Core species classification types
export const SPECIES = [
  "Scallop",
  "Roundfish", 
  "Crab",
  "Whelk",
  "Skate",
  "Flatfish",
  "Eel"
] as const;

export type Species = typeof SPECIES[number];

// Database interfaces
export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  members: string[]; // user IDs
}

export interface Survey {
  id: string;
  projectId: string;
  name: string;
  createdAt: Date;
  notes?: string;
}

export interface Image {
  id: string;
  surveyId: string;
  filename: string;
  storagePath: string;
  status: "uploaded" | "processing" | "done" | "error";
  createdAt: Date;
  exif?: {
    capturedAt?: Date;
  };
}

export interface Prediction {
  imageId: string;
  model: string;
  topClass: Species;
  topProb: number;
  probs: Record<Species, number>;
  runtimeMs: number;
  updatedAt: Date;
}

// UI state types
export interface UiState {
  selectedProject: string | null;
  selectedSurvey: string | null;
  sidebarOpen: boolean;
  setSelectedProject: (projectId: string | null) => void;
  setSelectedSurvey: (surveyId: string | null) => void;
  setSidebarOpen: (open: boolean) => void;
}

// Upload types
export interface UploadProgress {
  file: File;
  progress: number;
  status: "uploading" | "processing" | "done" | "error";
  error?: string;
}

// Analytics types
export interface SpeciesCount {
  species: Species;
  count: number;
  percentage: number;
}

export interface AnalyticsData {
  totalImages: number;
  speciesCounts: SpeciesCount[];
  averageConfidence: number;
  processingTime: number;
}
