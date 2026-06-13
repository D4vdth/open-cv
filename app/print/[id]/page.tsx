import { notFound } from 'next/navigation';
import { getPrintData } from '@/lib/print-store';
import { getTemplateComponent } from '@/lib/cv-renderer';

export default async function PrintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = getPrintData(id);

  if (!data) notFound();

  const TemplateComponent = getTemplateComponent(data.template);

  return (
    <>
      {/* Force light mode and A4 print settings for Puppeteer */}
      <style>{`
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          background: white !important;
          color-scheme: light !important;
        }
        @page { size: A4; margin: 0; }
      `}</style>
      <div
        style={{
          width: '210mm',
          minHeight: '297mm',
          backgroundColor: 'white',
          colorScheme: 'light',
          margin: 0,
          padding: 0,
        }}
      >
        <TemplateComponent data={data.cvData} styles={data.styles} />
      </div>
    </>
  );
}
