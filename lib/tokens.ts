/**
 * Estimación simple de tokens
 * Aproximadamente 4 caracteres = 1 token (promedio para inglés/español)
 * Es una estimación conservadora (real suele ser 3-4 chars/token)
 */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  // Usamos 3.5 como promedio para ser más precisos
  return Math.ceil(text.length / 3.5);
}

export function formatTokenCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }
  return count.toString();
}

export interface ModelInfo {
  name: string;
  params: string;
  contextWindow: number;
  description: string;
  category: 'small' | 'medium' | 'large';
  recommended: boolean;
  pros: string[];
  cons: string[];
}

export const RECOMMENDED_MODELS: ModelInfo[] = [
  {
    name: 'gemma3:1b',
    params: '1B',
    contextWindow: 4096,
    description: 'Ultra ligero, ideal para CVs simples',
    category: 'small',
    recommended: true,
    pros: ['Muy rápido', 'Bajo consumo de RAM', 'Perfecto para CVs cortos'],
    cons: ['Límite de 4k tokens', 'Menos capacidad para textos largos'],
  },
  {
    name: 'phi3:mini',
    params: '3.8B',
    contextWindow: 4096,
    description: 'Excelente relación calidad/tamaño',
    category: 'small',
    recommended: true,
    pros: ['Buen rendimiento', 'Contexto de 4k tokens', 'Rápido'],
    cons: ['Puede tener problemas con CVs muy largos'],
  },
  {
    name: 'gemma3:4b',
    params: '4B',
    contextWindow: 8192,
    description: 'Balance perfecto para CVs',
    category: 'medium',
    recommended: true,
    pros: ['Doble contexto que 1B', 'Buena calidad', 'Versátil'],
    cons: ['Requiere más RAM que 1B'],
  },
  {
    name: 'llama3.2',
    params: '3B',
    contextWindow: 8192,
    description: 'Popular y confiable',
    category: 'medium',
    recommended: true,
    pros: ['Muy estable', 'Contexto de 8k', 'Buena calidad general'],
    cons: ['Más lento que modelos pequeños'],
  },
  {
    name: 'codellama',
    params: '7B',
    contextWindow: 16384,
    description: 'Especializado en CVs técnicos',
    category: 'medium',
    recommended: false,
    pros: ['Excelente para tech', 'Contexto grande', 'Entiende código'],
    cons: ['Más pesado', 'No necesario para CVs generales'],
  },
  {
    name: 'mistral',
    params: '7B',
    contextWindow: 8192,
    description: 'Alta calidad para español',
    category: 'large',
    recommended: false,
    pros: ['Excelente en español', 'Contexto grande', 'Muy preciso'],
    cons: ['Requiere más recursos', 'Overkill para CVs simples'],
  },
  {
    name: 'llama3.1',
    params: '8B',
    contextWindow: 8192,
    description: 'Modelo grande para CVs complejos',
    category: 'large',
    recommended: false,
    pros: ['Máxima calidad', 'Entiende contexto complejo', 'Preciso'],
    cons: ['Lento', 'Alto consumo de RAM', 'No necesario para CVs estándar'],
  },
];

export function getModelRecommendation(tokenCount: number): {
  suitable: ModelInfo[];
  warning: boolean;
  message: string;
} {
  // Calculamos tokens necesarios: input + system prompt optimizado (~500 tokens) + margen de seguridad (20%)
  const estimatedNeeded = Math.ceil(tokenCount * 1.2) + 500;
  
  const suitable = RECOMMENDED_MODELS.filter(m => m.contextWindow >= estimatedNeeded);
  
  if (suitable.length === 0) {
    return {
      suitable: RECOMMENDED_MODELS.filter(m => m.category === 'large'),
      warning: true,
      message: `⚠️ Tu CV requiere ~${formatTokenCount(estimatedNeeded)} tokens. Considera dividirlo en secciones o usar un modelo con contexto mayor.`,
    };
  }
  
  const smallEnough = suitable.filter(m => m.category === 'small');
  if (smallEnough.length > 0) {
    return {
      suitable: smallEnough,
      warning: false,
      message: `✓ Tu CV usa ~${formatTokenCount(estimatedNeeded)} tokens. Modelos pequeños son suficientes.`,
    };
  }
  
  return {
    suitable,
    warning: estimatedNeeded > 6000,
    message: `ℹ️ Tu CV usa ~${formatTokenCount(estimatedNeeded)} tokens. Se recomienda modelo mediano.`,
  };
}

export function getModelInfo(modelName: string): ModelInfo | undefined {
  return RECOMMENDED_MODELS.find(m => 
    modelName.toLowerCase().includes(m.name.toLowerCase()) ||
    m.name.toLowerCase().includes(modelName.toLowerCase())
  );
}
