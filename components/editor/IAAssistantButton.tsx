'use client';

import { useState, useRef } from 'react';
import { Sparkles, Loader2, Check, X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/hooks/useAppStore';
import { createOllamaClient } from '@/lib/ollama-client';
import { estimateTokens } from '@/lib/tokens';
import { PersonalInfo, Experience, Education, Skill, Project } from '@/types/cv';

type SectionType = 'personal' | 'experience' | 'education' | 'skills' | 'projects';

interface IAAssistantButtonProps {
  section: SectionType;
  data: any;
  onImprove: (improvedData: any) => void;
  context?: string;
  className?: string;
}

interface ImprovementResult {
  improved: any;
  explanation: string;
  changes: string[];
}

export function IAAssistantButton({ 
  section, 
  data, 
  onImprove, 
  context,
  className 
}: IAAssistantButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ImprovementResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tokenInfo, setTokenInfo] = useState<{ input: number; output: number } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const ollamaConfig = useAppStore((s) => s.ollamaConfig);
  const addIAUsage = useAppStore((s) => s.addIAUsage);

  const canUseIA = ollamaConfig.enabled;

  const handleOpen = () => {
    if (!canUseIA) {
      setError('La IA no está configurada. Ve a Configuración para activarla.');
    }
    setIsOpen(true);
    setResult(null);
    setError(null);
  };

  const handleImprove = async () => {
    if (!canUseIA) return;

    abortRef.current?.abort();
    abortRef.current = new AbortController();
    const { signal } = abortRef.current;

    setIsLoading(true);
    setError(null);
    setResult(null);

    const startTime = Date.now();

    try {
      // Validar que haya suficiente contenido para mejorar
      const validation = validateContent(section, data);
      if (!validation.valid) {
        throw new Error(validation.message);
      }

      const client = createOllamaClient(ollamaConfig);
      const isConnected = await client.checkConnection();
      
      if (!isConnected) {
        throw new Error('No se pudo conectar con Ollama. Verifica que esté ejecutándose.');
      }

      // Check token limit
      const dataString = JSON.stringify(data);
      const estimatedInputTokens = estimateTokens(dataString + getSystemPrompt(section));
      
      if (estimatedInputTokens > ollamaConfig.maxTokensPerRequest) {
        throw new Error(`Los datos son demasiado largos (${estimatedInputTokens} tokens). Máximo permitido: ${ollamaConfig.maxTokensPerRequest} tokens.`);
      }

      const prompt = buildPrompt(section, data, context);
      const response = await client.improveSection(prompt, signal);
      
      const responseTime = Date.now() - startTime;
      const outputTokens = estimateTokens(response);
      
      setTokenInfo({
        input: estimatedInputTokens,
        output: outputTokens,
      });

      const parsed = parseResponse(response, section);
      setResult(parsed);
      
      // Track usage
      addIAUsage(section, estimatedInputTokens, outputTokens, responseTime, false);
      
    } catch (err: any) {
      setError(err.message || 'Error al mejorar la sección');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccept = () => {
    if (result) {
      onImprove(result.improved);
      if (tokenInfo) {
        addIAUsage(section, tokenInfo.input, tokenInfo.output, 0, true);
      }
      setIsOpen(false);
      setResult(null);
    }
  };

  const handleReject = () => {
    setResult(null);
    if (tokenInfo) {
      addIAUsage(section, tokenInfo.input, tokenInfo.output, 0, false);
    }
  };

  if (!canUseIA) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className={`opacity-50 cursor-not-allowed ${className}`}
        disabled
        title="IA no configurada"
      >
        <Sparkles className="w-4 h-4" />
      </Button>
    );
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleOpen}
        className={`hover:bg-primary/10 hover:text-primary ${className}`}
        title="Mejorar con IA"
        aria-label={`Mejorar ${getSectionName(section)} con IA`}
      >
        <Sparkles className="w-4 h-4" aria-hidden="true" />
      </Button>

      <Dialog open={isOpen} onOpenChange={(open) => { if (!open) abortRef.current?.abort(); setIsOpen(open); }}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Mejorar {getSectionName(section)} con IA
            </DialogTitle>
            <DialogDescription>
              La IA mejorará tu contenido según los estándares de reclutamiento 2026
            </DialogDescription>
          </DialogHeader>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="w-4 h-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {!result && !isLoading && (
            <div className="space-y-4">
              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm font-medium mb-2">¿Qué hará la IA?</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {getImprovementsList(section).map((item, idx) => (
                    <li key={idx}>• {item}</li>
                  ))}
                </ul>
              </div>

              {context && (
                <div>
                  <p className="text-sm font-medium mb-2">Contexto adicional:</p>
                  <p className="text-sm text-muted-foreground">{context}</p>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="text-xs text-muted-foreground">
                  Modelo: {ollamaConfig.model} • Temp: {ollamaConfig.temperature}
                </div>
                <Button onClick={handleImprove}>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Mejorar ahora
                </Button>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="py-12 text-center space-y-4">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
              <p className="text-muted-foreground">Analizando y mejorando tu contenido...</p>
              <p className="text-xs text-muted-foreground">Esto puede tomar unos segundos</p>
            </div>
          )}

          {result && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-green-600" />
                  <span className="font-medium text-green-800">Mejoras sugeridas</span>
                </div>
                <ul className="text-sm text-green-700 space-y-1">
                  {result.changes.map((change, idx) => (
                    <li key={idx}>• {change}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">Contenido mejorado:</p>
                <div className="bg-muted p-3 rounded-lg text-sm">
                  {renderImprovedContent(result.improved, section)}
                </div>
              </div>

              {tokenInfo && (
                <div className="flex gap-2">
                  <Badge variant="secondary">Input: {tokenInfo.input} tokens</Badge>
                  <Badge variant="secondary">Output: {tokenInfo.output} tokens</Badge>
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t">
                <Button variant="outline" onClick={handleReject} className="flex-1">
                  <X className="w-4 h-4 mr-2" />
                  Descartar
                </Button>
                <Button onClick={handleAccept} className="flex-1">
                  <Check className="w-4 h-4 mr-2" />
                  Aplicar cambios
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function getSectionName(section: SectionType): string {
  const names = {
    personal: 'Información Personal',
    experience: 'Experiencia Laboral',
    education: 'Educación',
    skills: 'Habilidades',
    projects: 'Proyectos',
  };
  return names[section];
}

function getSystemPrompt(section: SectionType): string {
  const basePrompt = `Eres un experto en reclutamiento y redacción de CVs. Tu tarea es mejorar el contenido proporcionado según los estándares profesionales 2026.

REGLAS:
1. Mejora la claridad y profesionalismo
2. Usa verbos de acción fuertes
3. Incluye métricas y resultados cuantificables cuando sea posible
4. Elimina información redundante
5. Mantén la información factual (no inventes datos)
6. Responde ÚNICAMENTE en formato JSON

FORMATO DE RESPUESTA:
{
  "improved": { ...datos mejorados... },
  "explanation": "explicación breve de los cambios",
  "changes": ["cambio 1", "cambio 2", ...]
}`;

  return basePrompt;
}

function validateContent(section: SectionType, data: any): { valid: boolean; message?: string } {
  switch (section) {
    case 'experience':
      // Si es un array de experiencias
      if (Array.isArray(data)) {
        const hasContent = data.some((exp: any) => 
          (exp.description && exp.description.trim().length > 10) ||
          (exp.achievements && exp.achievements.length > 0)
        );
        if (!hasContent) {
          return {
            valid: false,
            message: 'Para mejorar la experiencia laboral, primero debes agregar una descripción o al menos un logro. La IA necesita contenido base para trabajar.'
          };
        }
      } else {
        // Si es una experiencia individual
        const hasContent = (data.description && data.description.trim().length > 10) ||
                          (data.achievements && data.achievements.length > 0);
        if (!hasContent) {
          return {
            valid: false,
            message: 'Para mejorar esta experiencia, primero debes agregar una descripción o al menos un logro. La IA necesita contenido base para trabajar.'
          };
        }
      }
      break;
    
    case 'personal':
      if (data.summary && data.summary.trim().length < 20) {
        return {
          valid: false,
          message: 'El resumen profesional es muy corto. Escribe al menos 20 caracteres para que la IA pueda mejorarlo.'
        };
      }
      break;
    
    case 'education':
      if (Array.isArray(data)) {
        const hasContent = data.some((edu: any) => 
          edu.description && edu.description.trim().length > 10
        );
        if (!hasContent) {
          return {
            valid: false,
            message: 'Para mejorar la educación, al menos una entrada debe tener una descripción.'
          };
        }
      }
      break;
    
    case 'projects':
      if (Array.isArray(data)) {
        const hasContent = data.some((proj: any) => 
          proj.description && proj.description.trim().length > 10
        );
        if (!hasContent) {
          return {
            valid: false,
            message: 'Para mejorar los proyectos, al menos uno debe tener una descripción.'
          };
        }
      }
      break;
  }
  
  return { valid: true };
}

function buildPrompt(section: SectionType, data: any, context?: string): string {
  const sectionPrompts: Record<SectionType, string> = {
    personal: `Mejora la siguiente información personal y resumen profesional. El resumen debe ser atractivo, conciso (3-5 oraciones) y destacar el valor único del candidato.

DATOS ACTUALES:
${JSON.stringify(data, null, 2)}

${context ? `CONTEXTO ADICIONAL: ${context}` : ''}`,

    experience: buildExperiencePrompt(data, context),

    education: `Mejora la siguiente información educativa. Destaca logros académicos relevantes, becas, reconocimientos y proyectos destacados.

DATOS ACTUALES:
${JSON.stringify(data, null, 2)}

${context ? `CONTEXTO ADICIONAL: ${context}` : ''}`,

    skills: `Organiza y mejora las siguientes habilidades. Agrupa por categorías relevantes y añade nivel de competencia cuando sea apropiado. Prioriza habilidades demandadas en el mercado 2026.

DATOS ACTUALES:
${JSON.stringify(data, null, 2)}

${context ? `CONTEXTO ADICIONAL: ${context}` : ''}`,

    projects: `Mejora las descripciones de los siguientes proyectos. Destaca el problema resuelto, tecnologías usadas, tu rol específico y los resultados obtenidos.

DATOS ACTUALES:
${JSON.stringify(data, null, 2)}

${context ? `CONTEXTO ADICIONAL: ${context}` : ''}`,
  };

  return sectionPrompts[section];
}

function buildExperiencePrompt(data: any, context?: string): string {
  // Check if this is a single experience or an array
  const isArray = Array.isArray(data);
  const experiences = isArray ? data : [data];
  
  // Check if there's any content to improve
  const hasDescriptions = experiences.some((exp: any) => 
    exp.description && exp.description.trim().length > 10
  );
  
  if (!hasDescriptions) {
    // Prompt for generating content when there's no description
    return `Genera descripciones profesionales para las siguientes posiciones laborales basándote en el cargo y la empresa. 
INSTRUCCIONES:
- Usa verbos de acción fuertes (Lideré, Desarrollé, Implementé, Optimicé, etc.)
- Incluye 3-4 responsabilidades clave por posición
- Usa lenguaje profesional y específico del sector
- NO inventes logros específicos ni métricas exactas
- Sé realista sobre lo que implica el cargo

DATOS DE LAS POSICIONES:
${JSON.stringify(experiences.map((exp: any) => ({
  cargo: exp.position,
  empresa: exp.company,
  fecha_inicio: exp.startDate,
  fecha_fin: exp.current ? 'Actualidad' : exp.endDate
})), null, 2)}

${context ? `CONTEXTO ADICIONAL: ${context}` : ''}

Responde en formato JSON con el mismo ID de cada experiencia y la descripción generada.`;
  }
  
  // Prompt for improving existing content
  return `Mejora las siguientes experiencias laborales. Para cada posición:
- Mejora las descripciones usando verbos de acción fuerte
- Convierte responsabilidades en logros medibles cuando sea posible
- Usa el formato STAR (Situación, Tarea, Acción, Resultado) cuando aplique
- Incluye números y métricas (%, $, tiempos, etc.) SOLO si ya están en el texto original
- NO inventes métricas que no existan en el texto original
- Mantén la información factual, solo mejora la redacción

DATOS ACTUALES:
${JSON.stringify(data, null, 2)}

${context ? `CONTEXTO ADICIONAL: ${context}` : ''}`;
}

function parseResponse(response: string, section: SectionType): ImprovementResult {
  try {
    // Clean the response - remove markdown code blocks if present
    let cleanedResponse = response.trim();
    if (cleanedResponse.startsWith('```json')) {
      cleanedResponse = cleanedResponse.replace(/```json\n?/, '').replace(/```\n?$/, '');
    } else if (cleanedResponse.startsWith('```')) {
      cleanedResponse = cleanedResponse.replace(/```\n?/, '').replace(/```\n?$/, '');
    }
    
    // Extract JSON from response
    const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      // If no JSON found but response is not empty, treat it as plain text improvement
      if (cleanedResponse.length > 10) {
        return {
          improved: cleanedResponse,
          explanation: 'Texto mejorado por la IA',
          changes: ['Contenido reescrito profesionalmente'],
        };
      }
      throw new Error('La IA no devolvió contenido válido. Intenta de nuevo.');
    }
    
    const parsed = JSON.parse(jsonMatch[0]);
    
    // Validate that we have some content
    if (!parsed.improved && !parsed.description && !parsed.summary) {
      throw new Error('La respuesta de la IA no contiene datos mejorados');
    }
    
    return {
      improved: parsed.improved || parsed,
      explanation: parsed.explanation || 'Contenido mejorado según estándares profesionales',
      changes: parsed.changes || ['Mejora general del contenido'],
    };
  } catch (e: any) {
    // If response is substantial plain text, use it
    if (response.trim().length > 20) {
      return {
        improved: response.trim(),
        explanation: 'Texto mejorado (formato no estructurado)',
        changes: ['Contenido mejorado por la IA'],
      };
    }
    
    // Otherwise throw error
    throw new Error(e.message || 'Error al procesar la respuesta de la IA. Intenta de nuevo.');
  }
}

function getImprovementsList(section: SectionType): string[] {
  const improvements: Record<SectionType, string[]> = {
    personal: [
      'Mejorar el resumen profesional para destacar tu valor único',
      'Optimizar la redacción para mayor claridad',
      'Asegurar que la información sea profesional y concisa',
    ],
    experience: [
      'Transformar responsabilidades en logros cuantificables',
      'Usar verbos de acción fuertes y específicos',
      'Aplicar el formato STAR (Situación, Tarea, Acción, Resultado)',
      'Destacar impacto medible en resultados de negocio',
    ],
    education: [
      'Destacar logros académicos relevantes',
      'Mencionar proyectos o investigaciones destacadas',
      'Incluir reconocimientos o becas',
    ],
    skills: [
      'Organizar habilidades por categorías lógicas',
      'Priorizar skills demandadas en 2026',
      'Añadir niveles de competencia cuando sea relevante',
    ],
    projects: [
      'Mejorar descripción del problema y solución',
      'Destacar tecnologías y metodologías usadas',
      'Cuantificar resultados e impacto del proyecto',
    ],
  };
  return improvements[section];
}

function renderImprovedContent(improved: any, section: SectionType): React.ReactNode {
  if (typeof improved === 'string') {
    return <p>{improved}</p>;
  }
  
  if (section === 'personal' && improved.summary) {
    return (
      <div className="space-y-2">
        <p><strong>Nombre:</strong> {improved.fullName || improved.name}</p>
        <p><strong>Resumen:</strong></p>
        <p className="italic">{improved.summary}</p>
      </div>
    );
  }
  
  if (Array.isArray(improved)) {
    return (
      <ul className="space-y-2">
        {improved.slice(0, 3).map((item, idx) => (
          <li key={idx}>
            {item.position || item.name || item.institution || item}
          </li>
        ))}
        {improved.length > 3 && (
          <li className="text-muted-foreground">... y {improved.length - 3} más</li>
        )}
      </ul>
    );
  }
  
  return <pre className="text-xs overflow-auto">{JSON.stringify(improved, null, 2)}</pre>;
}
