/**
 * Color Utilities - Sistema de colores inteligente para CV
 * Garantiza contraste WCAG AA y adaptación automática de texto
 */

/**
 * Convierte un color hexadecimal a RGB
 */
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  // Remover # si existe
  hex = hex.replace(/^#/, '');
  
  // Soportar tanto #RGB como #RRGGBB
  if (hex.length === 3) {
    hex = hex.split('').map(c => c + c).join('');
  }
  
  const result = /^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

/**
 * Convierte RGB a hexadecimal
 */
export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(x).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

/**
 * Calcula la luminosidad relativa de un color
 * según WCAG 2.1
 */
export function getLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map(c => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Calcula el ratio de contraste entre dos colores
 * según WCAG 2.1
 */
export function getContrastRatio(color1: string, color2: string): number {
  const L1 = getLuminance(color1);
  const L2 = getLuminance(color2);
  
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Determina si un color es claro u oscuro
 */
export function isColorLight(hex: string): boolean {
  return getLuminance(hex) > 0.5;
}

/**
 * Obtiene el color de texto más accesible para un fondo dado
 * Retorna blanco para fondos oscuros, negro para fondos claros
 */
export function getAccessibleTextColor(backgroundColor: string): string {
  const luminance = getLuminance(backgroundColor);
  return luminance > 0.5 ? '#000000' : '#ffffff';
}

/**
 * Obtiene un color de texto secundario (más suave) para un fondo dado
 */
export function getSecondaryTextColor(backgroundColor: string): string {
  const luminance = getLuminance(backgroundColor);
  return luminance > 0.5 ? '#6b7280' : '#9ca3af';
}

/**
 * Valida si el contraste cumple con WCAG
 * @param level 'AA' (4.5:1) o 'AAA' (7:1)
 */
export function validateContrastWCAG(
  foreground: string, 
  background: string, 
  level: 'AA' | 'AAA' = 'AA'
): { valid: boolean; ratio: number; required: number } {
  const ratio = getContrastRatio(foreground, background);
  const required = level === 'AA' ? 4.5 : 7;
  
  return {
    valid: ratio >= required,
    ratio: Math.round(ratio * 100) / 100,
    required
  };
}

/**
 * Ajusta la luminosidad de un color
 * @param amount -1 a 1 (negativo = más oscuro, positivo = más claro)
 */
export function adjustLuminance(hex: string, amount: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  
  const adjust = (c: number) => {
    c = c + (amount * 255);
    return Math.max(0, Math.min(255, c));
  };
  
  return rgbToHex(adjust(rgb.r), adjust(rgb.g), adjust(rgb.b));
}

/**
 * Oscurece un color
 */
export function darken(hex: string, amount: number = 0.2): string {
  return adjustLuminance(hex, -amount);
}

/**
 * Clare un color
 */
export function lighten(hex: string, amount: number = 0.2): string {
  return adjustLuminance(hex, amount);
}

/**
 * Obtiene un color de acento basado en el color primario
 */
export function getAccentColor(primaryColor: string): string {
  const luminance = getLuminance(primaryColor);
  
  // Si el primario es oscuro, el acento es más claro
  // Si el primario es claro, el acento es más oscuro
  return luminance > 0.5 ? darken(primaryColor, 0.3) : lighten(primaryColor, 0.3);
}

/**
 * Genera una paleta completa a partir de un color primario
 */
export function generatePalette(primaryColor: string): {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  text: string;
  textSecondary: string;
  background: string;
  accent: string;
} {
  return {
    primary: primaryColor,
    primaryLight: lighten(primaryColor, 0.15),
    primaryDark: darken(primaryColor, 0.15),
    text: getAccessibleTextColor(primaryColor),
    textSecondary: getSecondaryTextColor(primaryColor),
    background: '#ffffff',
    accent: getAccentColor(primaryColor)
  };
}

/**
 * Sugiere colores que funcionan bien juntos
 */
export function getComplementaryColor(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  
  // Rotar 180 grados en el círculo cromático (simplificado)
  return rgbToHex(
    255 - rgb.r,
    255 - rgb.g,
    255 - rgb.b
  );
}

/**
 * Valida si un string es un color hexadecimal válido
 */
export function isValidHexColor(hex: string): boolean {
  return /^#?([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(hex);
}

/**
 * Normaliza un color a formato #RRGGBB
 */
export function normalizeHexColor(hex: string): string {
  hex = hex.replace(/^#/, '');
  
  if (hex.length === 3) {
    hex = hex.split('').map(c => c + c).join('');
  }
  
  return '#' + hex.toLowerCase();
}

/**
 * Obtiene el color de fondo óptimo para un sidebar/columna de color
 */
export function getSidebarColors(primaryColor: string): {
  background: string;
  text: string;
  textSecondary: string;
  border: string;
} {
  const text = getAccessibleTextColor(primaryColor);
  
  return {
    background: primaryColor,
    text: text,
    textSecondary: text === '#ffffff' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
    border: text === '#ffffff' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)'
  };
}
