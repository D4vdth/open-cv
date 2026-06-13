import { NextRequest, NextResponse } from 'next/server';
import puppeteer, { Browser } from 'puppeteer';
import { storePrintData } from '@/lib/print-store';
import { CVData, CVStyles, TemplateType } from '@/types/cv';

interface PDFRequest {
  cvData: CVData;
  styles: CVStyles;
  template: TemplateType;
  filename?: string;
}

let browser: Browser | null = null;

async function getBrowser(): Promise<Browser> {
  try {
    if (browser && browser.connected) return browser;
  } catch {
    browser = null;
  }

  browser = await puppeteer.launch({
    headless: true,
    // In Docker, PUPPETEER_EXECUTABLE_PATH points to system Chromium.
    // In development, puppeteer uses its own bundled Chromium when this is unset.
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--disable-web-security',
      '--user-data-dir=/tmp/chrome-data',
    ],
  });

  return browser;
}

export async function POST(request: NextRequest) {
  let page: Awaited<ReturnType<Browser['newPage']>> | null = null;

  try {
    const body: PDFRequest = await request.json();
    const { cvData, styles, template, filename = 'CV.pdf' } = body;

    if (!cvData || !styles || !template) {
      return NextResponse.json(
        { error: 'cvData, styles and template are required' },
        { status: 400 }
      );
    }

    // Store CV data for the headless print page
    const printId = storePrintData({ cvData, styles, template });
    const port = process.env.PORT ?? 3000;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? `http://localhost:${port}`;
    const printUrl = `${appUrl}/print/${printId}`;

    const browserInstance = await getBrowser();
    page = await browserInstance.newPage();

    // A4 at 2x pixel density for crisp rendering
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });

    // Navigate to the real Next.js print page — uses bundled CSS, identical to the preview
    await page.goto(printUrl, { waitUntil: 'networkidle0', timeout: 30000 });

    // Ensure all fonts are loaded before capture
    await page.evaluate(() => document.fonts.ready).catch(() => {});

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
      preferCSSPageSize: true,
    });

    return new NextResponse(Buffer.from(pdfBuffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(filename)}"`,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[PDF] Generation error:', message);
    return NextResponse.json({ error: `Failed to generate PDF: ${message}` }, { status: 500 });
  } finally {
    if (page) await page.close().catch(() => {});
  }
}
