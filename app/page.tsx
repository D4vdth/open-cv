'use client';

import { CVUploadFlow } from '@/components/upload/CVUploadFlow';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { Sparkles, FileText, Palette, History, Zap, Brain, Download, Settings, Sparkle } from 'lucide-react';
import { useAppStore } from '@/hooks/useAppStore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Home() {
  const savedCVs = useAppStore((s) => s.savedCVs);
  const setCurrentCV = useAppStore((s) => s.setCurrentCV);
  const ollamaConfig = useAppStore((s) => s.ollamaConfig);
  const router = useRouter();

  const loadCV = (cv: typeof savedCVs[0]) => {
    setCurrentCV(cv);
    router.push('/editor');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary rounded-lg">
              <Sparkles className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold">CV Optimizer</h1>
            <Badge variant="secondary" className="ml-2">v0.1</Badge>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link 
              href="/settings"
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <Settings className="w-4 h-4" />
              Configuración
            </Link>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-4xl md:text-6xl font-bold mb-6">
          Crea tu CV{' '}
          <span className="text-primary">Profesional</span>
        </h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-12">
          Diseña tu currículum paso a paso. Usa la IA opcionalmente para mejorar secciones específicas 
          según los estándares 2026. Tus datos nunca salen de tu computadora.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-5xl mx-auto mb-16">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Fácil de usar</h3>
            <p className="text-sm text-muted-foreground">Crea desde cero o importa desde PDF en minutos</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Palette className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">4 Templates</h3>
            <p className="text-sm text-muted-foreground">Diseños modernos, clásicos, minimalistas y tech</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Sparkle className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">IA Opcional</h3>
            <p className="text-sm text-muted-foreground">Mejora secciones específicas con un clic (✨)</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <History className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">100% Privado</h3>
            <p className="text-sm text-muted-foreground">Todo permanece local en tu navegador</p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Upload Flow - Takes 2 columns */}
          <div className="lg:col-span-2">
            <CVUploadFlow />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* IA Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Brain className="w-4 h-4" />
                  Estado de IA
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-2 h-2 rounded-full ${ollamaConfig.enabled ? 'bg-green-500' : 'bg-gray-400'}`} />
                  <span className="text-sm">
                    {ollamaConfig.enabled ? 'IA disponible' : 'IA no configurada'}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {ollamaConfig.enabled 
                    ? `Modelo: ${ollamaConfig.model}` 
                    : 'Configura Ollama en ajustes para usar mejoras con IA'}
                </p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full mt-3"
                  asChild
                >
                  <Link href="/settings">
                    <Settings className="w-3 h-3 mr-2" />
                    Configurar IA
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Saved CVs */}
            {savedCVs.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Download className="w-4 h-4" />
                    CVs Guardados ({savedCVs.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {savedCVs.map((cv) => (
                      <button
                        key={cv.id}
                        type="button"
                        onClick={() => loadCV(cv)}
                        aria-label={cv.title}
                        className="w-full p-3 text-left border rounded-lg hover:border-primary transition-colors"
                      >
                        <p className="font-medium text-sm truncate">{cv.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {cv.data.personalInfo.fullName || 'Sin nombre'} • {cv.template}
                        </p>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Tip */}
            <Card className="border-dashed bg-muted/50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Zap className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium mb-1">Consejo rápido</p>
                    <p className="text-xs text-muted-foreground">
                      En el editor, busca el icono ✨ en cada sección para mejorar tu contenido con IA.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works - Updated */}
      <section className="container mx-auto px-4 py-16 border-t">
        <h2 className="text-3xl font-bold text-center mb-4">¿Cómo funciona?</h2>
        <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
          Diseña tu CV profesional en 4 simples pasos. La IA es opcional pero potente.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-5xl mx-auto">
          <div className="text-center">
            <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-4 font-bold">1</div>
            <h3 className="font-semibold mb-2">Elige tu método</h3>
            <p className="text-sm text-muted-foreground">Crea desde cero o importa desde PDF existente</p>
          </div>
          <div className="text-center">
            <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-4 font-bold">2</div>
            <h3 className="font-semibold mb-2">Selecciona plantilla</h3>
            <p className="text-sm text-muted-foreground">4 diseños profesionales para elegir</p>
          </div>
          <div className="text-center">
            <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-4 font-bold">3</div>
            <h3 className="font-semibold mb-2">Edita y mejora</h3>
            <p className="text-sm text-muted-foreground">Personaliza cada sección. Usa ✨ para mejoras con IA</p>
          </div>
          <div className="text-center">
            <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-4 font-bold">4</div>
            <h3 className="font-semibold mb-2">Exporta en PDF</h3>
            <p className="text-sm text-muted-foreground">Descarga tu CV profesional de alta calidad</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>CV Optimizer v0.1 - Desarrollado con Next.js, shadcn/ui y Ollama</p>
          <p className="mt-2">Tus datos permanecen 100% locales en tu navegador</p>
        </div>
      </footer>
    </div>
  );
}
