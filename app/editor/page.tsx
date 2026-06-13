'use client';

import { useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { CVEditor } from '@/components/editor/CVEditor';
import { VersionHistory } from '@/components/history/VersionHistory';
import { PDFExport } from '@/components/export/PDFExport';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { ArrowLeft, Sparkles, Save } from 'lucide-react';
import Link from 'next/link';
import { useAppStore } from '@/hooks/useAppStore';

function EditorSkeleton() {
  return (
    <div className="flex-1 flex overflow-hidden animate-pulse">
      <div className="w-80 border-r bg-muted/30 flex-shrink-0" />
      <div className="flex-1 bg-muted/10" />
    </div>
  );
}

export default function EditorPage() {
  const currentCV = useAppStore((s) => s.currentCV);
  const saveCV = useAppStore((s) => s.saveCV);
  const addVersion = useAppStore((s) => s.addVersion);
  const router = useRouter();

  useEffect(() => {
    if (!currentCV) {
      router.push('/');
    }
  }, [currentCV, router]);

  if (!currentCV) {
    return null;
  }

  const handleSave = () => {
    saveCV(currentCV);
  };

  const handleSaveVersion = () => {
    addVersion({
      cvId: currentCV.id,
      data: currentCV.data,
      template: currentCV.template,
      styles: currentCV.styles,
      description: 'Versión manual',
    });
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 h-16 flex items-center px-4 justify-between">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="font-semibold">CV Optimizer</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="outline" size="sm" onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" />
            Guardar
          </Button>
          <Button variant="outline" size="sm" onClick={handleSaveVersion}>
            Guardar Versión
          </Button>
          <PDFExport cvTitle={currentCV.title} />
        </div>
      </header>

      {/* Main Editor */}
      <Suspense fallback={<EditorSkeleton />}>
        <div className="flex-1 overflow-hidden">
          <CVEditor />
        </div>
      </Suspense>
    </div>
  );
}
