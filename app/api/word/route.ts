import { NextRequest, NextResponse } from 'next/server';
import HTMLToDOCX from 'html-to-docx';
import { getTemplateComponent, generateFullHtmlDocument } from '@/lib/cv-renderer';
import { CVData, CVStyles, TemplateType } from '@/types/cv';

interface ExportRequest {
  cvData: CVData;
  styles: CVStyles;
  template: TemplateType;
  filename?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: ExportRequest = await request.json();
    const { cvData, styles, template, filename = 'CV.docx' } = body;

    if (!cvData || !styles || !template) {
      return NextResponse.json(
        { error: 'cvData, styles and template are required' },
        { status: 400 }
      );
    }

    console.log('[WORD] Rendering React template:', template);
    console.log('[WORD] Primary color:', styles.primaryColor);
    console.log('[WORD] Font family:', styles.fontFamily);
    
    // Dynamic import to avoid static analysis issues with react-dom/server
    const { renderToString } = await import('react-dom/server');
    const React = await import('react');
    
    // Get the template component
    const TemplateComponent = getTemplateComponent(template);
    const templateProps = { data: cvData, styles };
    
    // Render React component to HTML string
    const htmlContent = renderToString(React.createElement(TemplateComponent as any, templateProps));
    
    // Wrap in full HTML document
    const html = generateFullHtmlDocument(htmlContent, styles);
    
    if (!html || html.length < 100) {
      throw new Error('Generated HTML is empty or invalid');
    }
    
    console.log('[WORD] HTML rendered, length:', html.length);

    // Extract body content for Word document
    const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/);
    const bodyContent = bodyMatch ? bodyMatch[1] : html;

    // Add Word-specific styles
    const wordHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" 
            xmlns:w="urn:schemas-microsoft-com:office:word" 
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>CV</title>
        <!--[if gte mso 9]>
        <xml>
          <w:WordDocument>
            <w:View>Print</w:View>
          </w:WordDocument>
        </xml>
        <![endif]-->
        <style>
          body { 
            font-family: ${styles.fontFamily}, sans-serif;
            font-size: 11pt;
            margin: 0;
            padding: 0;
          }
          @page {
            size: A4;
            margin: 0;
          }
          table {
            border-collapse: collapse;
            width: 100%;
          }
          td, th {
            vertical-align: top;
          }
        </style>
      </head>
      <body>
        ${bodyContent}
      </body>
      </html>
    `;

    // Generate DOCX buffer
    const docxBuffer = await HTMLToDOCX(wordHtml, null, {
      margins: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
      },
    });

    // Convert to Uint8Array properly
    let uint8Array: Uint8Array;
    if (Buffer.isBuffer(docxBuffer)) {
      uint8Array = new Uint8Array(docxBuffer);
    } else if (docxBuffer instanceof Uint8Array) {
      uint8Array = docxBuffer;
    } else if (docxBuffer instanceof ArrayBuffer) {
      uint8Array = new Uint8Array(docxBuffer);
    } else {
      throw new Error(`Unexpected buffer type: ${typeof docxBuffer}`);
    }

    console.log('[WORD] DOCX generated, size:', uint8Array.length);

    // Create a proper Blob and return it
    const blob = new Blob([uint8Array.buffer as ArrayBuffer], { 
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
    });
    
    return new Response(blob, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(filename.replace('.pdf', '.docx'))}"`,
        'Content-Length': blob.size.toString(),
      },
    });
  } catch (error) {
    console.error('[WORD] Generation Error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? (error.stack || '') : '';
    
    return NextResponse.json(
      { 
        error: `Failed to generate Word document: ${errorMessage}`,
        details: errorStack.substring(0, 500)
      },
      { status: 500 }
    );
  }
}
