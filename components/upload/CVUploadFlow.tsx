'use client';

import { useState } from 'react';
import { Sparkles, FileText, Plus, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAppStore, createEmptyCV, createCVFromData } from '@/hooks/useAppStore';
import { TemplateType } from '@/types/cv';
import { useRouter } from 'next/navigation';
import { PDFUploaderSimple } from './PDFUploaderSimple';
import { DataReview } from './DataReview';
import { TemplateSelector } from './TemplateSelector';

type UploadStep = 'choose-method' | 'upload-pdf' | 'review-data' | 'select-template';

export function CVUploadFlow() {
  const [currentStep, setCurrentStep] = useState<UploadStep>('choose-method');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType>('modern');
  const router = useRouter();
  
  const extractedData = useAppStore((s) => s.extractedData);
  const setExtractedData = useAppStore((s) => s.setExtractedData);
  const setCurrentCV = useAppStore((s) => s.setCurrentCV);
  const saveCV = useAppStore((s) => s.saveCV);

  const handleCreateFromScratch = () => {
    setExtractedData(null);
    setCurrentStep('select-template');
  };

  const handleUploadPDF = () => {
    setCurrentStep('upload-pdf');
  };

  const handlePDFProcessed = () => {
    setCurrentStep('review-data');
  };

  const handleDataConfirmed = (data: typeof extractedData) => {
    setExtractedData(data);
    setCurrentStep('select-template');
  };

  const handleTemplateSelected = (template: TemplateType) => {
    setSelectedTemplate(template);
    
    let newCV;
    if (extractedData) {
      newCV = createCVFromData(extractedData, template);
    } else {
      newCV = createEmptyCV(template);
    }
    
    setCurrentCV(newCV);
    saveCV(newCV);
    router.push('/editor');
  };

  const renderStep = () => {
    switch (currentStep) {
      case 'choose-method':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card 
              className="cursor-pointer hover:border-primary/50 hover:shadow-lg transition-all group"
              onClick={handleCreateFromScratch}
            >
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Plus className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Crear desde cero</h3>
                <p className="text-muted-foreground text-sm">
                  Empieza con un CV vacío y ve añadiendo tu información paso a paso
                </p>
                <Button className="mt-6" variant="outline">
                  Comenzar
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            <Card 
              className="cursor-pointer hover:border-primary/50 hover:shadow-lg transition-all group"
              onClick={handleUploadPDF}
            >
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <FileText className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Importar desde PDF</h3>
                <p className="text-muted-foreground text-sm">
                  Sube tu CV actual y extrae automáticamente la información
                </p>
                <Button className="mt-6" variant="outline">
                  Subir PDF
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            <Card className="md:col-span-2 border-dashed">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-6 h-6 text-amber-600" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium">¿Sabías que puedes usar IA para mejorar tu CV?</h4>
                  <p className="text-sm text-muted-foreground">
                    Una vez en el editor, puedes usar el botón ✨ en cada sección para mejorar tu contenido según los estándares 2026
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'upload-pdf':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Importar desde PDF
              </CardTitle>
              <CardDescription>
                Sube tu CV en formato PDF. Extraeremos la información automáticamente para que puedas revisarla.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PDFUploaderSimple onComplete={handlePDFProcessed} />
              <Button 
                variant="ghost" 
                className="mt-4" 
                onClick={() => setCurrentStep('choose-method')}
              >
                ← Volver
              </Button>
            </CardContent>
          </Card>
        );

      case 'review-data':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Revisar datos extraídos
              </CardTitle>
              <CardDescription>
                Hemos extraído la información de tu PDF. Revisa y corrige si es necesario antes de continuar.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataReview 
                onConfirm={handleDataConfirmed}
                onBack={() => setCurrentStep('upload-pdf')}
              />
            </CardContent>
          </Card>
        );

      case 'select-template':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Seleccionar plantilla</CardTitle>
              <CardDescription>
                Elige el diseño que mejor se adapte a tu perfil profesional
              </CardDescription>
            </CardHeader>
            <CardContent>
              <TemplateSelector 
                selected={selectedTemplate}
                onSelect={handleTemplateSelected}
                onBack={() => setCurrentStep(extractedData ? 'review-data' : 'choose-method')}
              />
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-center gap-2">
          {[
            { id: 'choose-method', label: 'Método' },
            { id: 'upload-pdf', label: 'PDF' },
            { id: 'review-data', label: 'Revisar' },
            { id: 'select-template', label: 'Plantilla' },
          ].map((step, index) => {
            const isActive = currentStep === step.id;
            const isPast = ['upload-pdf', 'review-data', 'select-template'].indexOf(currentStep) > 
                          ['upload-pdf', 'review-data', 'select-template'].indexOf(step.id);
            const isVisible = step.id === 'choose-method' || 
                            (step.id === 'upload-pdf' && currentStep !== 'choose-method' && extractedData === null) ||
                            (step.id === 'review-data' && extractedData !== null) ||
                            step.id === 'select-template';
            
            if (!isVisible) return null;
            
            return (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  isActive ? 'bg-primary text-primary-foreground' :
                  isPast ? 'bg-primary/20 text-primary' :
                  'bg-muted text-muted-foreground'
                }`}>
                  {isPast ? <CheckCircle className="w-4 h-4" /> : <span>{index + 1}</span>}
                  <span className="hidden sm:inline">{step.label}</span>
                </div>
                {index < 3 && isVisible && (
                  <div className="w-8 h-px bg-border mx-2" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Content */}
      {renderStep()}
    </div>
  );
}
