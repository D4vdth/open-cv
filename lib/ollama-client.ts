import { OllamaConfig, CVData, PersonalInfo, Experience, Education, Skill, Project } from '@/types/cv';
import { getModelInfo, estimateTokens } from './tokens';
import { 
  determineStrategy, 
  splitIntoChunks, 
  extractPersonalInfo, 
  extractEducation, 
  extractSkills,
  mergeChunkResults,
  ProcessingStrategy,
  CHUNK_CONFIG
} from './processing-strategies';

export class OllamaClient {
  private config: OllamaConfig;

  constructor(config: OllamaConfig) {
    this.config = config;
  }

  async checkConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.url}/api/tags`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  async getModels(): Promise<string[]> {
    try {
      const response = await fetch(`${this.config.url}/api/tags`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch models');
      }

      const data = await response.json();
      return data.models?.map((m: any) => m.name) || [];
    } catch (error) {
      console.error('Error fetching models:', error);
      return [];
    }
  }

  /**
   * Prompt ultra-compacto optimizado para modelos pequeños
   * ~150 tokens
   */
  private getCompactSystemPrompt(): string {
    return `CV parser. Extract to JSON:{"personalInfo":{"fullName":"","email":"","phone":"","location":"","linkedin":"","website":"","summary":""},"experience":[{"id":"","company":"","position":"","startDate":"","endDate":"","current":false,"description":"","achievements":[""]}],"education":[{"id":"","institution":"","degree":"","field":"","startDate":"","endDate":"","current":false}],"skills":[{"id":"","name":"","level":""}],"projects":[{"id":"","name":"","description":"","technologies":[""]}]}. Rules:1)Extract all 2)Improve descriptions 3)Make achievements measurable 4)Keep facts 5)Spanish only 6)JSON only`;
  }

  /**
   * Prompt para sección específica (experiencia)
   * ~100 tokens
   */
  private getExperiencePrompt(): string {
    return `Extract work experience to JSON:[{"id":"","company":"","position":"","startDate":"","endDate":"","current":false,"description":"","achievements":[""]}]. Focus on measurable achievements. Spanish only. JSON only.`;
  }

  /**
   * Prompt para perfil/resumen
   * ~80 tokens
   */
  private getProfilePrompt(): string {
    return `Extract profile to JSON:{"fullName":"","email":"","phone":"","location":"","linkedin":"","website":"","summary":""}. Improve summary professionally. Spanish only. JSON only.`;
  }

  /**
   * Método principal con procesamiento inteligente
   */
  async generateCVFromText(
    text: string, 
    signal?: AbortSignal,
    onProgress?: (message: string) => void
  ): Promise<{ data: CVData; strategy: ProcessingStrategy }> {
    
    // Determinar estrategia óptima
    const strategy = determineStrategy(text.length, this.config.model);
    onProgress?.(`Estrategia: ${strategy.name} - ${strategy.reason}`);
    
    // Verificar modelo
    const availableModels = await this.getModels();
    const modelExists = availableModels.some(m => m.includes(this.config.model));
    
    if (!modelExists) {
      throw new Error(`Modelo "${this.config.model}" no instalado. Ejecuta: ollama pull ${this.config.model}`);
    }

    let cvData: CVData;

    switch (strategy.type) {
      case 'full':
        cvData = await this.processFull(text, signal, onProgress);
        break;
      case 'chunked':
        cvData = await this.processChunked(text, signal, onProgress);
        break;
      case 'hybrid':
        cvData = await this.processHybrid(text, signal, onProgress);
        break;
      case 'minimal':
        cvData = await this.processMinimal(text, signal, onProgress);
        break;
      default:
        cvData = await this.processFull(text, signal, onProgress);
    }

    return { data: cvData, strategy };
  }

  /**
   * Procesamiento completo (un solo prompt)
   */
  private async processFull(
    text: string, 
    signal?: AbortSignal,
    onProgress?: (message: string) => void
  ): Promise<CVData> {
    onProgress?.('Procesando CV completo...');
    
    const systemPrompt = this.getCompactSystemPrompt();
    const userPrompt = `CV:\n${text.slice(0, 3000)}`; // Limitar input
    
    const response = await this.callOllama(userPrompt, systemPrompt, signal);
    return this.parseCVResponse(response);
  }

  /**
   * Procesamiento por chunks (varios prompts)
   */
  private async processChunked(
    text: string, 
    signal?: AbortSignal,
    onProgress?: (message: string) => void
  ): Promise<CVData> {
    const chunks = splitIntoChunks(text, { type: 'chunked' } as ProcessingStrategy);
    const results: Partial<CVData>[] = [];
    
    for (let i = 0; i < chunks.length; i++) {
      if (signal?.aborted) {
        throw new Error('Proceso cancelado');
      }
      
      onProgress?.(`Procesando parte ${i + 1} de ${chunks.length}...`);
      
      const chunk = chunks[i];
      let result: Partial<CVData> = {};
      
      // Determinar qué tipo de chunk es y usar prompt apropiado
      if (chunk.includes('[CRITICAL: EXPERIENCIA]') || chunk.toLowerCase().includes('experiencia')) {
        const response = await this.callOllama(
          chunk.slice(0, 2000), 
          this.getExperiencePrompt(), 
          signal
        );
        result = { experience: this.parseExperienceResponse(response) };
      } else if (chunk.includes('[HIGH: PERFIL]') || this.isProfileChunk(chunk)) {
        const response = await this.callOllama(
          chunk.slice(0, 1500), 
          this.getProfilePrompt(), 
          signal
        );
        const profileInfo = this.parseProfileResponse(response);
        result = { personalInfo: { 
          fullName: profileInfo.fullName || '',
          email: profileInfo.email || '',
          phone: profileInfo.phone || '',
          location: profileInfo.location || '',
          linkedin: profileInfo.linkedin || '',
          website: profileInfo.website || '',
          summary: profileInfo.summary || '',
        }};
      } else {
        // Para otros chunks, usar prompt general pero más pequeño
        const response = await this.callOllama(
          chunk.slice(0, 2000), 
          this.getCompactSystemPrompt(), 
          signal
        );
        result = this.parsePartialResponse(response);
      }
      
      results.push(result);
      
      // Pequeña pausa entre llamadas para no sobrecargar
      if (i < chunks.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
    
    return mergeChunkResults(results);
  }

  /**
   * Procesamiento híbrido (IA para crítico, regex para resto)
   */
  private async processHybrid(
    text: string, 
    signal?: AbortSignal,
    onProgress?: (message: string) => void
  ): Promise<CVData> {
    onProgress?.('Extrayendo información básica...');
    
    // Extraer info personal sin IA (rápido y efectivo)
    const personalInfo = extractPersonalInfo(text);
    
    // Extraer educación sin IA
    const education = extractEducation(text);
    
    // Extraer skills sin IA
    const skills = extractSkills(text);
    
    onProgress?.('Procesando experiencia laboral con IA...');
    
    // Extraer y procesar experiencia con IA (crítico)
    const expText = this.extractExperienceSection(text);
    let experience: Experience[] = [];
    
    if (expText && expText.length > 50) {
      try {
        const response = await this.callOllama(
          expText.slice(0, 2500), 
          this.getExperiencePrompt(), 
          signal
        );
        experience = this.parseExperienceResponse(response);
      } catch (error) {
        console.warn('Error procesando experiencia:', error);
        // Fallback: crear entrada básica
        experience = [{
          id: crypto.randomUUID(),
          company: '',
          position: '',
          startDate: '',
          endDate: '',
          current: false,
          description: expText.slice(0, 300),
          achievements: [],
        }];
      }
    }
    
    onProgress?.('Procesando perfil profesional...');
    
    // Procesar resumen con IA
    let summary = personalInfo.summary || '';
    if (!summary && text.length > 200) {
      try {
        const profileText = text.slice(0, 1500);
        const response = await this.callOllama(
          profileText, 
          this.getProfilePrompt(), 
          signal
        );
        const profile = this.parseProfileResponse(response);
        if (profile.summary) summary = profile.summary;
      } catch (error) {
        console.warn('Error procesando perfil:', error);
      }
    }
    
    // Combinar todo
    return {
      personalInfo: { 
        fullName: personalInfo.fullName || '',
        email: personalInfo.email || '',
        phone: personalInfo.phone || '',
        location: personalInfo.location || '',
        linkedin: personalInfo.linkedin || '',
        website: personalInfo.website || '',
        summary: summary || personalInfo.summary || '',
      },
      experience,
      education: education.length > 0 ? education : [],
      skills: skills.length > 0 ? skills : [],
      projects: [], // En modo híbrido, proyectos no son prioridad
    };
  }

  /**
   * Procesamiento minimal (solo estructura básica)
   */
  private async processMinimal(
    text: string, 
    signal?: AbortSignal,
    onProgress?: (message: string) => void
  ): Promise<CVData> {
    onProgress?.('Usando modo ultra-ligero...');
    
    // Todo sin IA, solo parsing
    const personalInfo = extractPersonalInfo(text);
    const education = extractEducation(text);
    const skills = extractSkills(text);
    
    // Intentar extraer experiencia con regex simple
    const experience = this.extractExperienceBasic(text);
    
    return {
      personalInfo,
      experience,
      education,
      skills,
      projects: [],
    };
  }

  /**
   * Llamada a Ollama
   */
  private async callOllama(
    prompt: string, 
    systemPrompt: string, 
    signal?: AbortSignal
  ): Promise<string> {
    const response = await fetch(`${this.config.url}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.config.model,
        prompt: prompt.slice(0, 3000), // Limitar por seguridad
        system: systemPrompt,
        stream: false,
        temperature: Math.min(this.config.temperature, 0.5), // Más determinista
        options: {
          num_ctx: 4096, // Contexto estándar
          num_predict: 1500, // Limitar output
        }
      }),
      signal,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      if (response.status === 404) {
        throw new Error(`Modelo no encontrado`);
      }
      throw new Error(errorData.error || `Error ${response.status}`);
    }

    const data = await response.json();
    return data.response || '';
  }

  /**
   * Parsea respuesta completa de CV
   */
  private parseCVResponse(response: string): CVData {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('No JSON found');
      
      const parsed = JSON.parse(jsonMatch[0]);
      return this.validateCVData(parsed);
    } catch (error) {
      console.error('Parse error:', error);
      // Intentar extraer lo que se pueda
      return this.extractPartialData(response);
    }
  }

  /**
   * Parsea respuesta de experiencia
   */
  private parseExperienceResponse(response: string): Experience[] {
    try {
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (!jsonMatch) return [];
      
      const parsed = JSON.parse(jsonMatch[0]);
      if (!Array.isArray(parsed)) return [];
      
      return parsed.map((exp: any) => ({
        id: exp.id || crypto.randomUUID(),
        company: exp.company || '',
        position: exp.position || '',
        startDate: exp.startDate || '',
        endDate: exp.endDate || '',
        current: exp.current || false,
        description: exp.description || '',
        achievements: Array.isArray(exp.achievements) ? exp.achievements : [],
      }));
    } catch (error) {
      return [];
    }
  }

  /**
   * Parsea respuesta de perfil
   */
  private parseProfileResponse(response: string): Partial<PersonalInfo> {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) return {};
      
      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      return {};
    }
  }

  /**
   * Parsea respuesta parcial
   */
  private parsePartialResponse(response: string): Partial<CVData> {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) return {};
      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      return {};
    }
  }

  /**
   * Extrae sección de experiencia del texto
   */
  private extractExperienceSection(text: string): string {
    const patterns = [
      /(?:experiencia laboral|experiencia profesional|work experience)[\s\S]*?(?=(?:educaci[oó]n|formaci[oó]n|habilidades|proyectos|educacion|formacion|$))/i,
      /(?:experiencia)[\s\S]*?(?=(?:educaci[oó]n|formaci[oó]n|habilidades|$))/i,
    ];
    
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) return match[0];
    }
    
    return '';
  }

  /**
   * Determina si un chunk es de perfil
   */
  private isProfileChunk(chunk: string): boolean {
    const profileKeywords = ['perfil', 'resumen', 'objetivo', 'summary', 'profile', 'about'];
    const chunkLower = chunk.toLowerCase();
    return profileKeywords.some(kw => chunkLower.includes(kw)) && chunk.length < 1000;
  }

  /**
   * Extracción básica de experiencia (sin IA)
   */
  private extractExperienceBasic(text: string): Experience[] {
    const experiences: Experience[] = [];
    const expSection = this.extractExperienceSection(text);
    
    if (!expSection) return experiences;
    
    // Dividir por líneas en blanco dobles (entradas separadas)
    const entries = expSection.split(/\n\s*\n/).filter(e => e.trim().length > 20);
    
    for (const entry of entries.slice(0, 5)) { // Máximo 5 experiencias
      const lines = entry.split('\n').filter(l => l.trim());
      if (lines.length < 2) continue;
      
      // Primera línea suele ser empresa o cargo
      // Buscar fechas
      const dateMatch = entry.match(/(\d{4})\s*(?:-|a|–)\s*(\d{4}|presente|actual)/i);
      
      experiences.push({
        id: crypto.randomUUID(),
        company: lines[0]?.slice(0, 50) || '',
        position: lines[1]?.slice(0, 50) || '',
        startDate: dateMatch?.[1] || '',
        endDate: dateMatch?.[2] || '',
        current: !!(dateMatch?.[2]?.match(/presente|actual/i)),
        description: entry.slice(0, 300),
        achievements: [],
      });
    }
    
    return experiences;
  }

  /**
   * Extrae datos parciales del texto si el JSON falla
   */
  private extractPartialData(text: string): CVData {
    return {
      personalInfo: extractPersonalInfo(text),
      experience: this.extractExperienceBasic(text),
      education: extractEducation(text),
      skills: extractSkills(text),
      projects: [],
    };
  }

  /**
   * Valida y completa datos del CV
   */
  private validateCVData(data: any): CVData {
    return {
      personalInfo: {
        fullName: data.personalInfo?.fullName || '',
        email: data.personalInfo?.email || '',
        phone: data.personalInfo?.phone || '',
        location: data.personalInfo?.location || '',
        linkedin: data.personalInfo?.linkedin || '',
        website: data.personalInfo?.website || '',
        summary: data.personalInfo?.summary || '',
      },
      experience: Array.isArray(data.experience) ? data.experience.map((exp: any) => ({
        id: exp.id || crypto.randomUUID(),
        company: exp.company || '',
        position: exp.position || '',
        startDate: exp.startDate || '',
        endDate: exp.endDate || '',
        current: exp.current || false,
        description: exp.description || '',
        achievements: Array.isArray(exp.achievements) ? exp.achievements : [],
      })) : [],
      education: Array.isArray(data.education) ? data.education.map((edu: any) => ({
        id: edu.id || crypto.randomUUID(),
        institution: edu.institution || '',
        degree: edu.degree || '',
        field: edu.field || '',
        startDate: edu.startDate || '',
        endDate: edu.endDate || '',
        current: edu.current || false,
        description: edu.description || '',
      })) : [],
      skills: Array.isArray(data.skills) ? data.skills.map((skill: any) => ({
        id: skill.id || crypto.randomUUID(),
        name: skill.name || '',
        level: skill.level || 'Intermedio',
        category: skill.category || '',
      })) : [],
      projects: Array.isArray(data.projects) ? data.projects.map((proj: any) => ({
        id: proj.id || crypto.randomUUID(),
        name: proj.name || '',
        description: proj.description || '',
        technologies: Array.isArray(proj.technologies) ? proj.technologies : [],
        link: proj.link || '',
        startDate: proj.startDate || '',
        endDate: proj.endDate || '',
      })) : [],
    };
  }

  /**
   * Mejora una sección específica del CV
   * Nuevo método para el sistema de IA asistente
   */
  async improveSection(prompt: string, signal?: AbortSignal): Promise<string> {
    const systemPrompt = `Eres un experto en reclutamiento y redacción de CVs. Mejora el contenido según estándares 2026.
REGLAS ESTRICTAS:
1. Devuelve ÚNICAMENTE el texto mejorado, sin títulos ni explicaciones
2. NO agregues frases como "Aquí está", "Versión mejorada", "Texto optimizado"
3. NO uses emojis ni caracteres especiales innecesarios
4. Mejora claridad y profesionalismo
5. Usa verbos de acción fuertes
6. Incluye métricas cuantificables SOLO si ya existen en el texto original
7. No inventes datos, solo mejora la redacción
8. Responde en español
9. Máximo 200 palabras
10. El resultado debe ser directamente usable sin edición adicional`;

    const response = await fetch(`${this.config.url}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.config.model,
        prompt: `${systemPrompt}\n\n${prompt}`,
        stream: false,
        temperature: Math.min(this.config.temperature, 0.4),
        options: {
          num_ctx: 4096,
          num_predict: 500, // Limitar output a ~500 tokens
        }
      }),
      signal,
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    const data = await response.json();
    let response_text = data.response.trim();
    
    // Limpiar respuesta de prefijos comunes
    response_text = response_text
      .replace(/^(Aquí está|Versión mejorada|Texto optimizado|Mejora sugerida|Contenido mejorado)[:\s]+/i, '')
      .replace(/^\*\*.*?\*\*[:\s]*/gm, '')
      .replace(/^#+\s*/gm, '')
      .trim();
    
    return response_text;
  }
}

export const createOllamaClient = (config: OllamaConfig) => new OllamaClient(config);
