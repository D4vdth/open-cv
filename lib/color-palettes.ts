/**
 * Paletas de colores profesionales predefinidas para CV
 * Todas validadas para contraste WCAG AA
 */

import type { CVStyles } from '@/types/cv';
import { generatePalette, getSidebarColors } from './color-utils';

export interface ColorPalette {
  id: string;
  name: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  category: 'professional' | 'creative' | 'classic' | 'tech';
}

export const COLOR_PALETTES: ColorPalette[] = [
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    description: 'Profesional y confiable',
    primaryColor: '#0ea5e9',
    secondaryColor: '#0284c7',
    category: 'professional'
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    description: 'Natural y equilibrado',
    primaryColor: '#10b981',
    secondaryColor: '#059669',
    category: 'professional'
  },
  {
    id: 'royal-purple',
    name: 'Royal Purple',
    description: 'Creativo y distintivo',
    primaryColor: '#8b5cf6',
    secondaryColor: '#7c3aed',
    category: 'creative'
  },
  {
    id: 'sunset-orange',
    name: 'Sunset Orange',
    description: 'Energético y moderno',
    primaryColor: '#f97316',
    secondaryColor: '#ea580c',
    category: 'creative'
  },
  {
    id: 'midnight-dark',
    name: 'Midnight Dark',
    description: 'Elegante y sofisticado',
    primaryColor: '#1e293b',
    secondaryColor: '#334155',
    category: 'classic'
  },
  {
    id: 'rose-pink',
    name: 'Rose Pink',
    description: 'Moderno y fresco',
    primaryColor: '#ec4899',
    secondaryColor: '#db2777',
    category: 'creative'
  },
  {
    id: 'slate-professional',
    name: 'Slate Professional',
    description: 'Corporativo y serio',
    primaryColor: '#475569',
    secondaryColor: '#64748b',
    category: 'professional'
  },
  {
    id: 'amber-gold',
    name: 'Amber Gold',
    description: 'Cálido y premium',
    primaryColor: '#f59e0b',
    secondaryColor: '#d97706',
    category: 'classic'
  },
  {
    id: 'teal-modern',
    name: 'Teal Modern',
    description: 'Innovador y equilibrado',
    primaryColor: '#14b8a6',
    secondaryColor: '#0d9488',
    category: 'tech'
  },
  {
    id: 'indigo-corporate',
    name: 'Indigo Corporate',
    description: 'Profesional y moderno',
    primaryColor: '#6366f1',
    secondaryColor: '#4f46e5',
    category: 'professional'
  },
  {
    id: 'crimson-red',
    name: 'Crimson Red',
    description: 'Audaz y memorable',
    primaryColor: '#dc2626',
    secondaryColor: '#b91c1c',
    category: 'creative'
  },
  {
    id: 'emerald-fresh',
    name: 'Emerald Fresh',
    description: 'Fresco y vibrante',
    primaryColor: '#059669',
    secondaryColor: '#047857',
    category: 'professional'
  }
];

/**
 * Obtiene una paleta por su ID
 */
export function getPaletteById(id: string): ColorPalette | undefined {
  return COLOR_PALETTES.find(p => p.id === id);
}

/**
 * Obtiene paletas por categoría
 */
export function getPalettesByCategory(category: ColorPalette['category']): ColorPalette[] {
  return COLOR_PALETTES.filter(p => p.category === category);
}

/**
 * Aplica una paleta a los estilos del CV
 */
export function applyPaletteToStyles(palette: ColorPalette): Partial<CVStyles> {
  return {
    primaryColor: palette.primaryColor,
    secondaryColor: palette.secondaryColor
  };
}

/**
 * Obtiene colores sugeridos para un template específico
 */
export function getRecommendedPalettes(template: string): ColorPalette[] {
  switch (template) {
    case 'tech':
      return COLOR_PALETTES.filter(p => 
        p.category === 'tech' || p.category === 'professional'
      );
    case 'creative':
      return COLOR_PALETTES.filter(p => 
        p.category === 'creative'
      );
    case 'classic':
      return COLOR_PALETTES.filter(p => 
        p.category === 'classic' || p.category === 'professional'
      );
    default:
      return COLOR_PALETTES;
  }
}

/**
 * Valida si un color tiene buen contraste
 */
export function validatePaletteContrast(primaryColor: string): {
  valid: boolean;
  message: string;
} {
  const { validateContrastWCAG } = require('./color-utils');
  
  // Validar contraste con texto blanco
  const whiteContrast = validateContrastWCAG('#ffffff', primaryColor);
  // Validar contraste con texto negro
  const blackContrast = validateContrastWCAG('#000000', primaryColor);
  
  if (whiteContrast.valid || blackContrast.valid) {
    return {
      valid: true,
      message: `Contraste válido: ${whiteContrast.valid ? whiteContrast.ratio : blackContrast.ratio}:1`
    };
  }
  
  return {
    valid: false,
    message: `Contraste insuficiente. Máximo: ${Math.max(whiteContrast.ratio, blackContrast.ratio)}:1 (mínimo 4.5:1)`
  };
}

// Exportar utilidades desde color-utils para conveniencia
export { 
  generatePalette, 
  getSidebarColors,
  getAccessibleTextColor,
  getSecondaryTextColor,
  isColorLight,
  darken,
  lighten
} from './color-utils';
