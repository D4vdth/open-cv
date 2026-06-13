export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  website?: string;
  summary: string;
  photo?: string; // Base64 encoded image
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  achievements: string[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description?: string;
}

export interface Skill {
  id: string;
  name: string;
  level: 'Básico' | 'Intermedio' | 'Avanzado' | 'Experto';
  category?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  link?: string;
  startDate?: string;
  endDate?: string;
}

export interface Language {
  id: string;
  name: string;
  level: 'Básico' | 'Intermedio' | 'Avanzado' | 'Nativo';
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  url?: string;
}

export interface CVData {
  personalInfo: PersonalInfo;
  experience: Experience[];
  education: Education[];
  skills: Skill[];
  projects: Project[];
  languages?: Language[];
  certifications?: Certification[];
}

export type TemplateType = 'modern' | 'classic' | 'minimal' | 'tech' | 'executive' | 'creative';

export interface CVStyles {
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  fontSize: 'small' | 'normal' | 'large';
  spacing: 'compact' | 'normal' | 'spacious';
  layout: 'single' | 'two-column';
  photoSize: 'small' | 'medium' | 'large' | 'custom';
  photoCustomWidth?: number;
  photoCustomHeight?: number;
  photoBorder: 'none' | 'thin' | 'medium' | 'thick';
  photoShadow: boolean;
  photoShape: 'circle' | 'square' | 'rounded';
  photoPosition: 'left' | 'center' | 'right';
  photoBackgroundColor: string;
  photoFilter: 'none' | 'grayscale' | 'sepia' | 'brightness';
  photoBorderColor: string;
  photoBorderRadius: number;
  photoObjectFit: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
}

export interface CVState {
  id: string;
  title: string;
  data: CVData;
  template: TemplateType;
  styles: CVStyles;
  createdAt: string;
  updatedAt: string;
}

export interface Version {
  id: string;
  cvId: string;
  data: CVData;
  template: TemplateType;
  styles: CVStyles;
  description: string;
  createdAt: string;
}

export interface OllamaConfig {
  url: string;
  model: string;
  temperature: number;
  enabled: boolean;
  maxTokensPerRequest: number;
}

export type ProcessingMode = 'recreate' | 'maintain';

export interface UploadState {
  file: File | null;
  mode: ProcessingMode;
  extractedText: string;
  isProcessing: boolean;
  error: string | null;
}

// NUEVOS TIPOS PARA EL SISTEMA DE IA MEJORADO

export interface IAMetrics {
  totalCalls: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  callsBySection: {
    personal: number;
    experience: number;
    education: number;
    skills: number;
    projects: number;
  };
  lastCall: string | null;
  averageResponseTime: number;
}

export interface IAHistorialItem {
  id: string;
  section: 'personal' | 'experience' | 'education' | 'skills' | 'projects';
  timestamp: string;
  inputTokens: number;
  outputTokens: number;
  responseTime: number;
  accepted: boolean;
}

export type LayoutMode = 'simple' | 'grid' | 'custom';

export interface LayoutConfig {
  mode: LayoutMode;
  sectionOrder: string[];
  columns: number;
  customCSS?: string;
}

export interface CVState {
  id: string;
  title: string;
  data: CVData;
  template: TemplateType;
  styles: CVStyles;
  layout?: LayoutConfig;
  createdAt: string;
  updatedAt: string;
}

export interface Version {
  id: string;
  cvId: string;
  data: CVData;
  template: TemplateType;
  styles: CVStyles;
  layout?: LayoutConfig;
  description: string;
  createdAt: string;
}
