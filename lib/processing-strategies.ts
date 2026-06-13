import { CVData, PersonalInfo, Experience, Education, Skill, Project } from '@/types/cv';
import { getModelInfo, estimateTokens, formatTokenCount } from './tokens';

export type ProcessingStrategyType = 'full' | 'chunked' | 'hybrid' | 'minimal';

export interface ProcessingStrategy {
  type: ProcessingStrategyType;
  name: string;
  description: string;
  estimatedTokens: number;
  chunks: number;
  quality: 'high' | 'medium' | 'basic';
  recommended: boolean;
  reason: string;
}

export interface ChunkConfig {
  name: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  maxTokens: number;
  useAI: boolean;
  extractor?: (text: string) => any;
}

// Configuración de chunks por prioridad
export const CHUNK_CONFIG: Record<string, ChunkConfig> = {
  personal: {
    name: 'Información Personal',
    priority: 'high',
    maxTokens: 800,
    useAI: true,
  },
  experience: {
    name: 'Experiencia Laboral',
    priority: 'critical',
    maxTokens: 1200,
    useAI: true,
  },
  education: {
    name: 'Educación',
    priority: 'medium',
    maxTokens: 600,
    useAI: false, // Se extrae con regex/parsing
  },
  skills: {
    name: 'Habilidades',
    priority: 'medium',
    maxTokens: 400,
    useAI: false, // Se extrae con regex/parsing
  },
  projects: {
    name: 'Proyectos',
    priority: 'low',
    maxTokens: 800,
    useAI: true,
  },
};

/**
 * Determina la mejor estrategia de procesamiento automáticamente
 */
export function determineStrategy(
  textLength: number,
  modelName: string
): ProcessingStrategy {
  const textTokens = estimateTokens(textLength.toString());
  const modelInfo = getModelInfo(modelName);
  const contextWindow = modelInfo?.contextWindow || 4096;
  
  // Tokens necesarios para cada estrategia
  const systemTokens = 150; // Ultra-compacto
  const outputTokens = 600;
  const safetyMargin = 1.2; // 20% de margen
  
  const totalNeeded = Math.ceil((textTokens + systemTokens + outputTokens) * safetyMargin);
  
  // Estrategia 1: Full (todo junto) - Requiere 6K+ tokens de contexto
  if (contextWindow >= 8192 && totalNeeded <= contextWindow * 0.8) {
    return {
      type: 'full',
      name: 'Procesamiento Completo',
      description: 'Procesa todo el CV en una sola pasada con máxima calidad',
      estimatedTokens: totalNeeded,
      chunks: 1,
      quality: 'high',
      recommended: true,
      reason: `Tu CV cabe perfectamente en el contexto de ${formatTokenCount(contextWindow)} tokens`,
    };
  }
  
  // Estrategia 2: Chunked (dividido) - Para CVs medianos con modelos pequeños
  if (totalNeeded <= contextWindow * 1.5) {
    const numChunks = Math.ceil(totalNeeded / (contextWindow * 0.6));
    return {
      type: 'chunked',
      name: 'Procesamiento Dividido',
      description: 'Divide el CV en secciones para procesarlas individualmente con mejor precisión',
      estimatedTokens: Math.ceil(totalNeeded / numChunks),
      chunks: numChunks,
      quality: 'high',
      recommended: true,
      reason: `CV dividido en ${numChunks} partes para caber en los ${formatTokenCount(contextWindow)} tokens del modelo`,
    };
  }
  
  // Estrategia 3: Hybrid (IA + Parsing) - Para CVs grandes con modelos pequeños
  if (contextWindow <= 4096) {
    return {
      type: 'hybrid',
      name: 'Procesamiento Híbrido',
      description: 'Usa IA solo para secciones críticas (experiencia), el resto se extrae con parsing inteligente',
      estimatedTokens: Math.min(textTokens * 0.4, contextWindow * 0.7),
      chunks: 3,
      quality: 'medium',
      recommended: true,
      reason: `Optimizado para modelos pequeños: IA en secciones críticas, parsing en el resto`,
    };
  }
  
  // Estrategia 4: Minimal (solo estructura) - Último recurso
  return {
    type: 'minimal',
    name: 'Extracción Básica',
    description: 'Extrae solo la estructura básica sin mejoras de redacción',
    estimatedTokens: Math.min(textTokens * 0.2, 1500),
    chunks: 4,
    quality: 'basic',
    recommended: false,
    reason: `CV muy grande para el modelo. Se recomienda usar llama3.2 o gemma3:4b`,
  };
}

/**
 * Divide el texto del CV en chunks según la estrategia
 */
export function splitIntoChunks(text: string, strategy: ProcessingStrategy): string[] {
  switch (strategy.type) {
    case 'chunked':
      return splitBySections(text);
    case 'hybrid':
      return splitHybrid(text);
    case 'minimal':
      return splitMinimal(text);
    default:
      return [text];
  }
}

/**
 * Divide el CV por secciones lógicas
 */
function splitBySections(text: string): string[] {
  const chunks: string[] = [];
  
  // Detectar secciones comunes en CVs
  const sectionPatterns = [
    { name: 'personal', regex: /(?:informaci[oó]n personal|datos personales|perfil|contacto)/i },
    { name: 'experience', regex: /(?:experiencia|experiencia laboral|trayectoria|empleos|work experience)/i },
    { name: 'education', regex: /(?:educaci[oó]n|formaci[oó]n|estudios|acad[eé]mico|education)/i },
    { name: 'skills', regex: /(?:habilidades|competencias|skills|conocimientos|tecnolog[ií]as)/i },
    { name: 'projects', regex: /(?:proyectos|projects|portafolio)/i },
  ];
  
  let lastIndex = 0;
  const sections: { name: string; content: string }[] = [];
  
  // Encontrar todas las secciones
  for (const pattern of sectionPatterns) {
    const match = text.slice(lastIndex).match(pattern.regex);
    if (match && match.index !== undefined) {
      const absoluteIndex = lastIndex + match.index;
      if (lastIndex < absoluteIndex) {
        sections.push({
          name: 'text',
          content: text.slice(lastIndex, absoluteIndex).trim(),
        });
      }
      
      // Encontrar el final de esta sección (inicio de la siguiente o fin del texto)
      let nextIndex = text.length;
      for (const nextPattern of sectionPatterns) {
        const nextMatch = text.slice(absoluteIndex + 1).match(nextPattern.regex);
        if (nextMatch && nextMatch.index !== undefined) {
          nextIndex = Math.min(nextIndex, absoluteIndex + 1 + nextMatch.index);
        }
      }
      
      sections.push({
        name: pattern.name,
        content: text.slice(absoluteIndex, nextIndex).trim(),
      });
      
      lastIndex = nextIndex;
    }
  }
  
  // Agregar texto restante
  if (lastIndex < text.length) {
    sections.push({
      name: 'text',
      content: text.slice(lastIndex).trim(),
    });
  }
  
  // Agrupar secciones en chunks balanceados
  const chunkSize = Math.ceil(sections.length / 3); // Máximo 3 chunks
  for (let i = 0; i < sections.length; i += chunkSize) {
    const chunkContent = sections
      .slice(i, i + chunkSize)
      .map(s => s.content)
      .join('\n\n');
    if (chunkContent.trim()) {
      chunks.push(chunkContent);
    }
  }
  
  return chunks.length > 0 ? chunks : [text];
}

/**
 * Divide para modo híbrido (solo secciones críticas con IA)
 */
function splitHybrid(text: string): string[] {
  const chunks: string[] = [];
  
  // Extraer experiencia laboral (crítica - con IA)
  const expMatch = text.match(/(?:experiencia|experiencia laboral)[\s\S]*?(?=(?:educaci[oó]n|formaci[oó]n|habilidades|proyectos|$))/i);
  if (expMatch) {
    chunks.push(`[CRITICAL: EXPERIENCIA]\n${expMatch[0]}`);
  }
  
  // Extraer resumen/perfil (alta prioridad - con IA)
  const profileMatch = text.match(/(?:perfil|resumen|objetivo|summary)[\s\S]*?(?=(?:experiencia|educaci[oó]n|habilidades|$))/i);
  if (profileMatch) {
    chunks.push(`[HIGH: PERFIL]\n${profileMatch[0]}`);
  }
  
  // Resto del texto (media/baja prioridad - sin IA, solo parsing)
  const remainingText = text
    .replace(expMatch?.[0] || '', '')
    .replace(profileMatch?.[0] || '', '');
  
  if (remainingText.trim()) {
    chunks.push(`[PARSE ONLY]\n${remainingText.trim()}`);
  }
  
  return chunks.length > 0 ? chunks : [text];
}

/**
 * Divide para modo minimal (solo extracción básica)
 */
function splitMinimal(text: string): string[] {
  // Solo extraer líneas clave
  const lines = text.split('\n').filter(line => line.trim());
  const chunkSize = 20; // 20 líneas por chunk
  const chunks: string[] = [];
  
  for (let i = 0; i < lines.length; i += chunkSize) {
    chunks.push(lines.slice(i, i + chunkSize).join('\n'));
  }
  
  return chunks.length > 0 ? chunks : [text];
}

/**
 * Extrae información personal con regex (sin IA)
 */
export function extractPersonalInfo(text: string): PersonalInfo {
  const info: PersonalInfo = {
    fullName: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    website: '',
    summary: '',
  };
  
  // Email
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  if (emailMatch) info.email = emailMatch[0];
  
  // Teléfono (formatos españoles e internacionales)
  const phoneMatch = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3}[-.\s]?\d{3,4}/);
  if (phoneMatch) info.phone = phoneMatch[0];
  
  // LinkedIn
  const linkedinMatch = text.match(/(?:linkedin\.com\/in\/|linkedin:)[\w-]+/i);
  if (linkedinMatch) info.linkedin = linkedinMatch[0];
  
  // Website
  const webMatch = text.match(/(?:https?:\/\/)?(?:www\.)?[\w-]+\.(?:com|es|org|net|dev)(?:\/\S*)?/i);
  if (webMatch && !webMatch[0].includes('linkedin')) info.website = webMatch[0];
  
  // Intentar extraer nombre (primera línea o después de "nombre:")
  const lines = text.split('\n').filter(l => l.trim());
  const nameMatch = text.match(/(?:nombre|name)[:\s]+([\w\s]+)/i) || 
                    (lines[0]?.length < 50 ? lines[0] : null);
  if (nameMatch) {
    info.fullName = typeof nameMatch === 'string' ? nameMatch.trim() : nameMatch[1]?.trim() || '';
  }
  
  return info;
}

/**
 * Extrae educación con regex (sin IA)
 */
export function extractEducation(text: string): Education[] {
  const education: Education[] = [];
  
  // Patrones comunes de educación
  const eduPatterns = [
    /(?:licenciatura|grado|m[aá]ster|doctorado|mba|ingenier[ií]a|t[eé]cnico)[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi,
  ];
  
  for (const pattern of eduPatterns) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      const eduText = match[0];
      const id = crypto.randomUUID();
      
      // Extraer institución
      const instMatch = eduText.match(/(?:universidad|instituto|escuela|centro|u\.)[\s\w]+/i);
      
      // Extraer fechas
      const dateMatch = eduText.match(/(\d{4})\s*(?:-|a|–)\s*(\d{4}|presente|actual)/i);
      
      education.push({
        id,
        institution: instMatch?.[0] || '',
        degree: eduText.split('\n')[0] || '',
        field: '',
        startDate: dateMatch?.[1] || '',
        endDate: dateMatch?.[2] || '',
        current: !!(dateMatch?.[2]?.match(/presente|actual/i)),
        description: eduText.slice(0, 200),
      });
    }
  }
  
  return education;
}

/**
 * Extrae habilidades con regex (sin IA)
 */
export function extractSkills(text: string): Skill[] {
  const skills: Skill[] = [];
  
  // Buscar sección de habilidades
  const skillsMatch = text.match(/(?:habilidades|skills|competencias|tecnolog[ií]as)[\s\S]*?(?=\n\n[A-Z]|\n[A-Z][a-z]+[:\s]|$)/i);
  
  if (skillsMatch) {
    const skillsText = skillsMatch[0];
    
    // Separar por comas, puntos o bullets
    const skillItems = skillsText
      .replace(/habilidades|skills|competencias|tecnolog[ií]as/i, '')
      .split(/[,;•·\n]+/)
      .map(s => s.trim())
      .filter(s => s.length > 2 && s.length < 50);
    
    for (const skillName of skillItems.slice(0, 15)) { // Máximo 15 skills
      skills.push({
        id: crypto.randomUUID(),
        name: skillName,
        level: 'Intermedio',
      });
    }
  }
  
  return skills;
}

/**
 * Combina los resultados de múltiples chunks
 */
export function mergeChunkResults(results: Partial<CVData>[]): CVData {
  const merged: CVData = {
    personalInfo: {
      fullName: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      website: '',
      summary: '',
    },
    experience: [],
    education: [],
    skills: [],
    projects: [],
  };
  
  for (const result of results) {
    // Merge personal info (priorizar no vacíos)
    if (result.personalInfo) {
      merged.personalInfo = {
        ...merged.personalInfo,
        ...Object.fromEntries(
          Object.entries(result.personalInfo).filter(([_, v]) => v)
        ),
      };
    }
    
    // Concatenar arrays
    if (result.experience?.length) merged.experience.push(...result.experience);
    if (result.education?.length) merged.education.push(...result.education);
    if (result.skills?.length) merged.skills.push(...result.skills);
    if (result.projects?.length) merged.projects.push(...result.projects);
  }
  
  return merged;
}
