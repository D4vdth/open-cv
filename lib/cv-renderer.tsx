import { ModernTemplate, ClassicTemplate, MinimalTemplate, TechTemplate, ExecutiveTemplate, CreativeTemplate } from '@/components/templates/CVTemplate';
import { CVData, CVStyles, TemplateType } from '@/types/cv';

export function getTemplateComponent(template: TemplateType): React.ComponentType<{ data: CVData; styles: CVStyles }> {
  switch (template) {
    case 'modern':
      return ModernTemplate;
    case 'classic':
      return ClassicTemplate;
    case 'minimal':
      return MinimalTemplate;
    case 'tech':
      return TechTemplate;
    case 'executive':
      return ExecutiveTemplate;
    case 'creative':
      return CreativeTemplate;
    default:
      return ModernTemplate;
  }
}

export function getGoogleFontUrl(fontFamily: string): string {
  const fonts: Record<string, string> = {
    'Inter': 'Inter:wght@400;500;600;700',
    'Roboto': 'Roboto:wght@400;500;700',
    'Merriweather': 'Merriweather:wght@400;700',
    'Source Sans Pro': 'Source+Sans+3:wght@400;600;700',
    'Playfair Display': 'Playfair+Display:wght@400;600;700',
  };
  
  const font = fonts[fontFamily] || fonts['Inter'];
  return `https://fonts.googleapis.com/css2?family=${font}&display=swap`;
}

export function generateFullHtmlDocument(content: string, styles: CVStyles): string {
  const fontUrl = getGoogleFontUrl(styles.fontFamily);
  
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CV</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="${fontUrl}" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: ${styles.fontFamily}, sans-serif;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    @page {
      size: A4;
      margin: 0;
    }
    .cv-page {
      width: 210mm;
      min-height: 297mm;
      page-break-after: always;
    }
  </style>
</head>
<body>
  <div class="cv-page">
    ${content}
  </div>
</body>
</html>`;
}
