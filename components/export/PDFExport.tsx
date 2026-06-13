'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Loader2, FileText, AlertCircle, Check, FileCode } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { useAppStore } from '@/hooks/useAppStore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface PDFExportProps {
  cvTitle: string;
}

export function PDFExport({ cvTitle }: PDFExportProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportType, setExportType] = useState<'pdf' | 'word'>('pdf');
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  
  const currentCV = useAppStore((s) => s.currentCV);

  const generatePDF = async () => {
    if (!currentCV) {
      setError('No hay CV cargado para exportar');
      return;
    }

    setIsExporting(true);
    setExportType('pdf');
    setError(null);
    setSuccess(false);
    setProgress(10);
    setProgressMessage('Preparando datos...');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000);

    try {
      setProgress(20);
      setProgressMessage('Generando PDF...');

      const requestData = {
        cvData: currentCV.data,
        styles: currentCV.styles,
        template: currentCV.template,
        filename: `${cvTitle.replace(/[^a-zA-Z0-9\s]/g, '_').replace(/\s+/g, '_')}_CV.pdf`,
      };

      setProgress(40);
      setProgressMessage('Renderizando documento...');

      const response = await fetch('/api/pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      setProgress(70);
      setProgressMessage('Finalizando...');

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Error desconocido' }));
        throw new Error(errorData.error || `Error del servidor: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/pdf')) {
        const text = await response.text();
        throw new Error(`La respuesta no es un PDF válido: ${text.substring(0, 200)}`);
      }

      setProgress(90);
      setProgressMessage('Descargando archivo...');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${cvTitle.replace(/[^a-zA-Z0-9\s]/g, '_').replace(/\s+/g, '_')}_CV.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setProgress(100);
      setSuccess(true);
      setProgressMessage('¡PDF descargado exitosamente!');

      setTimeout(() => {
        setIsExporting(false);
        setProgress(0);
        setProgressMessage('');
        setSuccess(false);
      }, 2500);

    } catch (err: any) {
      console.error('PDF export error:', err);
      if (err.name === 'AbortError') {
        setError('La generación tardó demasiado. Por favor intenta de nuevo.');
      } else {
        setError(err.message || 'Error al generar el PDF');
      }
      setIsExporting(false);
      setProgress(0);
    }
  };

  const generateWord = async () => {
    if (!currentCV) {
      setError('No hay CV cargado para exportar');
      return;
    }

    setExportType('word');
    setIsExporting(true);
    setError(null);
    setSuccess(false);
    setProgress(10);
    setProgressMessage('Preparando datos...');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000);

    try {
      setProgress(20);
      setProgressMessage('Generando plantilla...');

      const requestData = {
        cvData: currentCV.data,
        styles: currentCV.styles,
        template: currentCV.template,
        filename: `${cvTitle.replace(/[^a-zA-Z0-9\s]/g, '_').replace(/\s+/g, '_')}_CV.docx`,
      };

      setProgress(40);
      setProgressMessage('Enviando a servidor...');

      const response = await fetch('/api/word', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      setProgress(60);
      setProgressMessage('Generando documento Word...');

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Error desconocido' }));
        throw new Error(errorData.error || `Error del servidor: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('word')) {
        const text = await response.text();
        throw new Error(`La respuesta no es un Word válido: ${text.substring(0, 200)}`);
      }

      setProgress(80);
      setProgressMessage('Descargando archivo...');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${cvTitle.replace(/[^a-zA-Z0-9\s]/g, '_').replace(/\s+/g, '_')}_CV.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setProgress(100);
      setSuccess(true);
      setProgressMessage('¡Word descargado exitosamente!');

      setTimeout(() => {
        setIsExporting(false);
        setProgress(0);
        setProgressMessage('');
        setSuccess(false);
      }, 2500);

    } catch (err: any) {
      console.error('Word export error:', err);
      if (err.name === 'AbortError') {
        setError('La generación tardó demasiado. Por favor intenta de nuevo.');
      } else {
        setError(err.message || 'Error al generar el Word');
      }
      setIsExporting(false);
      setProgress(0);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          className="gap-2 hover:bg-primary/10 hover:text-primary transition-colors"
          disabled={isExporting}
        >
          <Download className="w-4 h-4" />
          Exportar
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Exportar CV
          </DialogTitle>
          <DialogDescription>
            Elige el formato de exportación
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="pdf" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pdf">PDF</TabsTrigger>
            <TabsTrigger value="word">Word</TabsTrigger>
          </TabsList>
          
          <TabsContent value="pdf" className="mt-4">
            <div className="space-y-4">
              {isExporting && exportType === 'pdf' && (
                <div className="space-y-2">
                  <Progress value={progress} className="w-full" />
                  <p className="text-sm text-muted-foreground text-center">
                    {progressMessage}
                  </p>
                </div>
              )}

              {error && exportType === 'pdf' && (
                <Alert variant="destructive">
                  <AlertCircle className="w-4 h-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && exportType === 'pdf' && (
                <Alert className="border-green-500/50 bg-green-500/10">
                  <Check className="w-4 h-4 text-green-600" />
                  <AlertDescription className="text-green-700">
                    {progressMessage}
                  </AlertDescription>
                </Alert>
              )}

              {!isExporting && !error && !success && (
                <div className="bg-muted p-4 rounded-lg space-y-3">
                  <p className="text-sm text-muted-foreground">
                    El PDF se genera con tecnología profesional,
                    garantizando máxima calidad y fidelidad.
                  </p>
                  <ul className="text-xs text-muted-foreground space-y-1.5">
                    <li className="flex items-center gap-2">
                      <Check className="w-3 h-3 text-green-500 flex-shrink-0" />
                      <span>Alta calidad profesional</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3 h-3 text-green-500 flex-shrink-0" />
                      <span>Formato A4 estándar</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3 h-3 text-green-500 flex-shrink-0" />
                      <span>Fidelidad 100%</span>
                    </li>
                  </ul>
                </div>
              )}

              <Button 
                onClick={generatePDF} 
                className="w-full"
                disabled={isExporting || !currentCV}
                size="lg"
              >
                {isExporting && exportType === 'pdf' ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generando PDF...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Descargar PDF
                  </>
                )}
              </Button>
            </div>
          </TabsContent>
          
          <TabsContent value="word" className="mt-4">
            <div className="space-y-4">
              {isExporting && exportType === 'word' && (
                <div className="space-y-2">
                  <Progress value={progress} className="w-full" />
                  <p className="text-sm text-muted-foreground text-center">
                    {progressMessage}
                  </p>
                </div>
              )}

              {error && exportType === 'word' && (
                <Alert variant="destructive">
                  <AlertCircle className="w-4 h-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && exportType === 'word' && (
                <Alert className="border-green-500/50 bg-green-500/10">
                  <Check className="w-4 h-4 text-green-600" />
                  <AlertDescription className="text-green-700">
                    {progressMessage}
                  </AlertDescription>
                </Alert>
              )}

              {!isExporting && !error && !success && (
                <div className="bg-muted p-4 rounded-lg space-y-3">
                  <p className="text-sm text-muted-foreground">
                    El documento Word se genera usando los mismos componentes React,
                    garantizando una fidelidad visual del 100%.
                  </p>
                  <ul className="text-xs text-muted-foreground space-y-1.5">
                    <li className="flex items-center gap-2">
                      <Check className="w-3 h-3 text-green-500 flex-shrink-0" />
                      <span>Fidelidad visual 100%</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3 h-3 text-green-500 flex-shrink-0" />
                      <span>Editable en Word</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3 h-3 text-green-500 flex-shrink-0" />
                      <span>Formato .docx</span>
                    </li>
                  </ul>
                </div>
              )}

              <Button 
                onClick={generateWord} 
                className="w-full"
                disabled={isExporting || !currentCV}
                size="lg"
                variant="secondary"
              >
                {isExporting && exportType === 'word' ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generando Word...
                  </>
                ) : (
                  <>
                    <FileCode className="w-4 h-4 mr-2" />
                    Descargar Word
                  </>
                )}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
        
        {!currentCV && (
          <p className="text-xs text-muted-foreground text-center">
            Guarda tu CV primero para poder exportarlo
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}