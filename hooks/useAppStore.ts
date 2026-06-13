import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  CVState, 
  Version, 
  OllamaConfig, 
  CVData, 
  TemplateType, 
  CVStyles,
  IAMetrics,
  IAHistorialItem,
  LayoutConfig,
  LayoutMode
} from '@/types/cv';

interface AppState {
  // Current CV
  currentCV: CVState | null;
  setCurrentCV: (cv: CVState | null) => void;
  updateCVData: (data: Partial<CVData>) => void;
  updateCVTemplate: (template: TemplateType) => void;
  updateCVStyles: (styles: Partial<CVStyles>) => void;
  updateCVLayout: (layout: Partial<LayoutConfig>) => void;
  
  // Saved CVs
  savedCVs: CVState[];
  saveCV: (cv: CVState) => void;
  deleteCV: (id: string) => void;
  
  // Versions
  versions: Version[];
  addVersion: (version: Omit<Version, 'id' | 'createdAt'>) => void;
  restoreVersion: (versionId: string) => void;
  deleteVersion: (versionId: string) => void;
  
  // Ollama Configuration
  ollamaConfig: OllamaConfig;
  updateOllamaConfig: (config: Partial<OllamaConfig>) => void;
  
  // IA Metrics & Historial
  iaMetrics: IAMetrics;
  iaHistorial: IAHistorialItem[];
  addIAUsage: (section: IAHistorialItem['section'], inputTokens: number, outputTokens: number, responseTime: number, accepted: boolean) => void;
  clearIAHistorial: () => void;
  resetIAMetrics: () => void;
  
  // Upload State
  extractedText: string;
  setExtractedText: (text: string) => void;
  extractedData: Partial<CVData> | null;
  setExtractedData: (data: Partial<CVData> | null) => void;
  isProcessing: boolean;
  setIsProcessing: (processing: boolean) => void;
  
  // App Settings
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  previewScale: number;
  setPreviewScale: (scale: number) => void;
}

const defaultStyles: CVStyles = {
  primaryColor: '#2563eb',
  secondaryColor: '#64748b',
  fontFamily: 'Inter',
  fontSize: 'normal',
  spacing: 'normal',
  layout: 'single',
  photoSize: 'medium',
  photoCustomWidth: 120,
  photoCustomHeight: 120,
  photoBorder: 'medium',
  photoShadow: false,
  photoShape: 'circle',
  photoPosition: 'center',
  photoBackgroundColor: '#ffffff',
  photoFilter: 'none',
  photoBorderColor: '#e5e7eb',
  photoBorderRadius: 8,
  photoObjectFit: 'cover',
};

const defaultLayout: LayoutConfig = {
  mode: 'simple' as LayoutMode,
  sectionOrder: ['personal', 'experience', 'education', 'skills', 'projects'],
  columns: 1,
};

const defaultOllamaConfig: OllamaConfig = {
  url: 'http://localhost:11434',
  model: 'llama3.2',
  temperature: 0.7,
  enabled: false, // IA desactivada por defecto
  maxTokensPerRequest: 2048,
};

const defaultIAMetrics: IAMetrics = {
  totalCalls: 0,
  totalInputTokens: 0,
  totalOutputTokens: 0,
  callsBySection: {
    personal: 0,
    experience: 0,
    education: 0,
    skills: 0,
    projects: 0,
  },
  lastCall: null,
  averageResponseTime: 0,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Current CV
      currentCV: null,
      setCurrentCV: (cv) => set({ currentCV: cv }),
      updateCVData: (data) => {
        const { currentCV } = get();
        if (currentCV) {
          set({
            currentCV: {
              ...currentCV,
              data: { ...currentCV.data, ...data },
              updatedAt: new Date().toISOString(),
            },
          });
        }
      },
      updateCVTemplate: (template) => {
        const { currentCV } = get();
        if (currentCV) {
          set({
            currentCV: {
              ...currentCV,
              template,
              updatedAt: new Date().toISOString(),
            },
          });
        }
      },
      updateCVStyles: (styles) => {
        const { currentCV } = get();
        if (currentCV) {
          set({
            currentCV: {
              ...currentCV,
              styles: { ...currentCV.styles, ...styles },
              updatedAt: new Date().toISOString(),
            },
          });
        }
      },
      updateCVLayout: (layout) => {
        const { currentCV } = get();
        if (currentCV) {
          set({
            currentCV: {
              ...currentCV,
              layout: { ...(currentCV.layout || defaultLayout), ...layout },
              updatedAt: new Date().toISOString(),
            },
          });
        }
      },
      
      // Saved CVs
      savedCVs: [],
      saveCV: (cv) => {
        const { savedCVs } = get();
        const existingIndex = savedCVs.findIndex((c) => c.id === cv.id);
        if (existingIndex >= 0) {
          const updated = [...savedCVs];
          updated[existingIndex] = cv;
          set({ savedCVs: updated });
        } else {
          set({ savedCVs: [...savedCVs, cv] });
        }
      },
      deleteCV: (id) => {
        const { savedCVs } = get();
        set({ savedCVs: savedCVs.filter((cv) => cv.id !== id) });
      },
      
      // Versions
      versions: [],
      addVersion: (version) => {
        const { versions } = get();
        const newVersion: Version = {
          ...version,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        set({ versions: [...versions, newVersion] });
      },
      restoreVersion: (versionId) => {
        const { versions, currentCV } = get();
        const version = versions.find((v) => v.id === versionId);
        if (version && currentCV) {
          set({
            currentCV: {
              ...currentCV,
              data: version.data,
              template: version.template,
              styles: version.styles,
              layout: version.layout,
              updatedAt: new Date().toISOString(),
            },
          });
        }
      },
      deleteVersion: (versionId) => {
        const { versions } = get();
        set({ versions: versions.filter((v) => v.id !== versionId) });
      },
      
      // Ollama Configuration
      ollamaConfig: defaultOllamaConfig,
      updateOllamaConfig: (config) => {
        const { ollamaConfig } = get();
        set({ ollamaConfig: { ...ollamaConfig, ...config } });
      },
      
      // IA Metrics & Historial
      iaMetrics: defaultIAMetrics,
      iaHistorial: [],
      addIAUsage: (section, inputTokens, outputTokens, responseTime, accepted) => {
        const { iaMetrics, iaHistorial } = get();
        
        const newItem: IAHistorialItem = {
          id: crypto.randomUUID(),
          section,
          timestamp: new Date().toISOString(),
          inputTokens,
          outputTokens,
          responseTime,
          accepted,
        };
        
        const newTotalCalls = iaMetrics.totalCalls + 1;
        const newAverageResponseTime = 
          (iaMetrics.averageResponseTime * iaMetrics.totalCalls + responseTime) / newTotalCalls;
        
        set({
          iaHistorial: [newItem, ...iaHistorial].slice(0, 100), // Mantener últimos 100
          iaMetrics: {
            totalCalls: newTotalCalls,
            totalInputTokens: iaMetrics.totalInputTokens + inputTokens,
            totalOutputTokens: iaMetrics.totalOutputTokens + outputTokens,
            callsBySection: {
              ...iaMetrics.callsBySection,
              [section]: iaMetrics.callsBySection[section] + 1,
            },
            lastCall: new Date().toISOString(),
            averageResponseTime: newAverageResponseTime,
          },
        });
      },
      clearIAHistorial: () => set({ iaHistorial: [] }),
      resetIAMetrics: () => set({ iaMetrics: defaultIAMetrics }),
      
      // Upload State
      extractedText: '',
      setExtractedText: (text) => set({ extractedText: text }),
      extractedData: null,
      setExtractedData: (data) => set({ extractedData: data }),
      isProcessing: false,
      setIsProcessing: (processing) => set({ isProcessing: processing }),
      
      // App Settings
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      previewScale: 1,
      setPreviewScale: (scale) => set({ previewScale: scale }),
    }),
    {
      name: 'cv-optimizer-storage',
      partialize: (state) => ({
        savedCVs: state.savedCVs,
        versions: state.versions,
        ollamaConfig: state.ollamaConfig,
        iaMetrics: state.iaMetrics,
        iaHistorial: state.iaHistorial,
      }),
    }
  )
);

export const createEmptyCV = (template: TemplateType = 'modern'): CVState => ({
  id: crypto.randomUUID(),
  title: 'Mi CV',
  data: {
    personalInfo: {
      fullName: '',
      email: '',
      phone: '',
      location: '',
      summary: '',
      photo: undefined,
    },
    experience: [],
    education: [],
    skills: [],
    projects: [],
    languages: [],
    certifications: [],
  },
  template,
  styles: defaultStyles,
  layout: defaultLayout,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

export const createCVFromData = (data: Partial<CVData>, template: TemplateType = 'modern'): CVState => ({
  id: crypto.randomUUID(),
  title: 'Mi CV',
  data: {
    personalInfo: {
      fullName: data.personalInfo?.fullName || '',
      email: data.personalInfo?.email || '',
      phone: data.personalInfo?.phone || '',
      location: data.personalInfo?.location || '',
      linkedin: data.personalInfo?.linkedin || '',
      website: data.personalInfo?.website || '',
      summary: data.personalInfo?.summary || '',
      photo: data.personalInfo?.photo,
    },
    experience: data.experience || [],
    education: data.education || [],
    skills: data.skills || [],
    projects: data.projects || [],
    languages: data.languages || [],
    certifications: data.certifications || [],
  },
  template,
  styles: defaultStyles,
  layout: defaultLayout,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});
