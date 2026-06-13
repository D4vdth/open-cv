import { NextRequest, NextResponse } from 'next/server';
import { renderToBuffer } from '@react-pdf/renderer';
import { getPDFDocument } from '@/lib/pdf-generator';
import { CVData, CVStyles, TemplateType } from '@/types/cv';

interface PDFRequest {
  cvData: CVData;
  styles: CVStyles;
  template: TemplateType;
  filename?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: PDFRequest = await request.json();
    const { cvData, styles, template, filename = 'CV.pdf' } = body;

    if (!cvData || !styles || !template) {
      return NextResponse.json(
        { error: 'cvData, styles and template are required' },
        { status: 400 }
      );
    }

    console.log('[PDF] Generating PDF with @react-pdf/renderer, template:', template);

    const pdfBuffer = await renderToBuffer(getPDFDocument(template, cvData, styles));

    console.log('[PDF] PDF generated, size:', pdfBuffer.length);

    // Create blob from buffer
    const blob = new Blob([pdfBuffer as any], { type: 'application/pdf' });
    const arrayBuffer = await blob.arrayBuffer();

    return new NextResponse(arrayBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(filename)}"`,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  } catch (error) {
    console.error('[PDF] Generation Error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? (error.stack || '') : '';
    
    return NextResponse.json(
      { 
        error: `Failed to generate PDF: ${errorMessage}`,
        details: errorStack.substring(0, 500)
      },
      { status: 500 }
    );
  }
}