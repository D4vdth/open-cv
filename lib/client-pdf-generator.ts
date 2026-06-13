import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface GeneratePDFOptions {
  elementId: string;
  filename?: string;
  onProgress?: (progress: number) => void;
}

export async function generatePDFClient(options: GeneratePDFOptions): Promise<void> {
  const { elementId, filename = 'CV.pdf', onProgress } = options;
  
  onProgress?.(5);
  
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error('Element not found');
  }
  
  onProgress?.(15);
  
  // Clonar el elemento para modificar estilos sin afectar la vista previa
  const clone = element.cloneNode(true) as HTMLElement;
  
  // Forzar fondo blanco en el clon
  clone.style.backgroundColor = '#ffffff';
  clone.style.background = '#ffffff';
  
  // Aplicar estilos inline para asegurar que se rendericen correctamente
  const allElements = clone.querySelectorAll('*');
  allElements.forEach((el) => {
    const htmlEl = el as HTMLElement;
    // Forzar colores de fondo válidos
    if (htmlEl.style.backgroundColor && htmlEl.style.backgroundColor.includes('oklch')) {
      htmlEl.style.backgroundColor = '#ffffff';
    }
    if (htmlEl.style.backgroundColor && htmlEl.style.backgroundColor.includes('lab')) {
      htmlEl.style.backgroundColor = '#ffffff';
    }
    if (htmlEl.style.backgroundColor && htmlEl.style.backgroundColor.includes('lch')) {
      htmlEl.style.backgroundColor = '#ffffff';
    }
  });
  
  // Insertar el clon temporalmente (oculto)
  clone.style.position = 'absolute';
  clone.style.left = '-9999px';
  clone.style.top = '-9999px';
  clone.style.width = '794px';
  document.body.appendChild(clone);
  
  onProgress?.(25);
  
  try {
    const canvas = await html2canvas(clone, {
      scale: 3,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: 794,
      windowHeight: 1123,
      onclone: (clonedDoc) => {
        // Eliminar funciones de color problemáticas en el clon
        const all = clonedDoc.querySelectorAll('*');
        all.forEach((el) => {
          const htmlEl = el as HTMLElement;
          const style = htmlEl.style;
          
          // Reemplazar colores problemáticos
          const props = ['backgroundColor', 'color', 'borderColor', 'background'] as const;
          props.forEach(prop => {
            const value = style[prop];
            if (value && (
              value.includes('oklch') ||
              value.includes('lab(') ||
              value.includes('lch(') ||
              value.includes('color-mix')
            )) {
              style[prop] = '#ffffff';
            }
          });
        });
      },
      // Ignorar errores de recursos externos
      ignoreElements: (element) => {
        return element.tagName === 'SCRIPT' || element.tagName === 'STYLE';
      },
    });
    
    onProgress?.(60);
    
    // Usar JPEG para mejor compatibilidad
    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });
    
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    
    // Calcular dimensiones para ajustar a A4 sin deformar
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    
    const width = imgWidth * ratio;
    const height = imgHeight * ratio;
    const x = (pdfWidth - width) / 2;
    const y = (pdfHeight - height) / 2;
    
    onProgress?.(75);
    
    // Agregar imagen al PDF
    pdf.addImage(imgData, 'JPEG', x, y, width, height);
    
    onProgress?.(90);
    
    // Guardar PDF
    pdf.save(filename);
    
    onProgress?.(100);
    
  } finally {
    // Limpiar el clon
    document.body.removeChild(clone);
  }
}