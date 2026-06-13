'use client';

import { useState } from 'react';
import { GripVertical, Layout, Columns, FileCode, ArrowUp, ArrowDown, Eye, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAppStore } from '@/hooks/useAppStore';
import { LayoutConfig, LayoutMode } from '@/types/cv';

const defaultSectionOrder = ['personal', 'experience', 'education', 'skills', 'projects'];

const sectionLabels: Record<string, string> = {
  personal: 'Información Personal',
  experience: 'Experiencia Laboral',
  education: 'Educación',
  skills: 'Habilidades',
  projects: 'Proyectos',
};

const sectionIcons: Record<string, string> = {
  personal: '👤',
  experience: '💼',
  education: '🎓',
  skills: '⚡',
  projects: '🚀',
};

export function LayoutBuilder() {
  const currentCV = useAppStore((s) => s.currentCV);
  const updateCVLayout = useAppStore((s) => s.updateCVLayout);
  const [activeTab, setActiveTab] = useState<LayoutMode>('simple');
  const [customCSS, setCustomCSS] = useState(currentCV?.layout?.customCSS || '');
  const [sectionOrder, setSectionOrder] = useState(currentCV?.layout?.sectionOrder || defaultSectionOrder);
  const [columns, setColumns] = useState(currentCV?.layout?.columns || 1);

  const handleMoveSection = (index: number, direction: 'up' | 'down') => {
    const newOrder = [...sectionOrder];
    if (direction === 'up' && index > 0) {
      [newOrder[index], newOrder[index - 1]] = [newOrder[index - 1], newOrder[index]];
    } else if (direction === 'down' && index < newOrder.length - 1) {
      [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
    }
    setSectionOrder(newOrder);
    updateCVLayout({ sectionOrder: newOrder });
  };

  const handleApplyLayout = () => {
    updateCVLayout({
      mode: activeTab,
      sectionOrder,
      columns,
      customCSS: activeTab === 'custom' ? customCSS : undefined,
    });
  };

  const getColumnPreview = () => {
    switch (columns) {
      case 1:
        return (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-8 bg-muted rounded" />
            ))}
          </div>
        );
      case 2:
        return (
          <div className="grid grid-cols-2 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-8 bg-muted rounded" />
            ))}
          </div>
        );
      case 3:
        return (
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-8 bg-muted rounded" />
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as LayoutMode)}>
        <TabsList className="grid grid-cols-3 w-full">
          <TabsTrigger value="simple" className="flex items-center gap-2">
            <Layout className="w-4 h-4" />
            <span className="hidden sm:inline">Simple</span>
          </TabsTrigger>
          <TabsTrigger value="grid" className="flex items-center gap-2">
            <Columns className="w-4 h-4" />
            <span className="hidden sm:inline">Grid</span>
          </TabsTrigger>
          <TabsTrigger value="custom" className="flex items-center gap-2">
            <FileCode className="w-4 h-4" />
            <span className="hidden sm:inline">CSS</span>
          </TabsTrigger>
        </TabsList>

        {/* Simple Layout - Reorder sections */}
        <TabsContent value="simple" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Orden de secciones</CardTitle>
              <CardDescription>
                Arrastra o usa las flechas para cambiar el orden de las secciones en tu CV
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {sectionOrder.map((section, index) => (
                <div
                  key={section}
                  className="flex items-center gap-3 p-3 border rounded-lg bg-background"
                >
                  <GripVertical className="w-4 h-4 text-muted-foreground" />
                  <span className="text-lg">{sectionIcons[section]}</span>
                  <span className="flex-1 font-medium">{sectionLabels[section]}</span>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleMoveSection(index, 'up')}
                      disabled={index === 0}
                    >
                      <ArrowUp className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleMoveSection(index, 'down')}
                      disabled={index === sectionOrder.length - 1}
                    >
                      <ArrowDown className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Button onClick={handleApplyLayout} className="w-full">
            <Check className="w-4 h-4 mr-2" />
            Aplicar orden
          </Button>
        </TabsContent>

        {/* Grid Layout - Column selection */}
        <TabsContent value="grid" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Distribución en columnas</CardTitle>
              <CardDescription>
                Selecciona cuántas columnas tendrá tu CV
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                {[1, 2, 3].map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setColumns(col)}
                    aria-pressed={columns === col}
                    aria-label={`${col} columna${col > 1 ? 's' : ''}`}
                    className={`p-4 border rounded-lg transition-all ${
                      columns === col
                        ? 'border-primary bg-primary/5'
                        : 'hover:border-primary/50'
                    }`}
                  >
                    <div className="aspect-video bg-muted rounded mb-2 flex items-center justify-center">
                      {col === 1 && <Layout className="w-6 h-6 text-muted-foreground" />}
                      {col === 2 && <Columns className="w-6 h-6 text-muted-foreground" />}
                      {col === 3 && <div className="grid grid-cols-3 gap-1">
                        <div className="w-2 h-6 bg-muted-foreground rounded" />
                        <div className="w-2 h-6 bg-muted-foreground rounded" />
                        <div className="w-2 h-6 bg-muted-foreground rounded" />
                      </div>}
                    </div>
                    <p className="font-medium text-center">{col} columna{col > 1 ? 's' : ''}</p>
                  </button>
                ))}
              </div>

              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm font-medium mb-2">Vista previa:</p>
                {getColumnPreview()}
              </div>
            </CardContent>
          </Card>

          <Button onClick={handleApplyLayout} className="w-full">
            <Check className="w-4 h-4 mr-2" />
            Aplicar layout
          </Button>
        </TabsContent>

        {/* Custom CSS */}
        <TabsContent value="custom" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">CSS Personalizado</CardTitle>
              <CardDescription>
                Añade tus propios estilos CSS para personalizar el CV
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert className="border-amber-500/50 bg-amber-500/10">
                <AlertDescription className="text-amber-700 text-sm">
                  Esta función es para usuarios avanzados. El CSS personalizado se aplicará 
                  al contenedor del CV y puede anular los estilos de la plantilla.
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label>CSS Personalizado</Label>
                <Textarea
                  value={customCSS}
                  onChange={(e) => setCustomCSS(e.target.value)}
                  placeholder={`/* Ejemplo: Cambiar el tamaño de fuente */
.cv-preview {
  font-size: 11pt;
}

/* Ejemplo: Cambiar márgenes */
.section {
  margin-bottom: 12px;
}`}
                  rows={12}
                  className="font-mono text-sm"
                />
              </div>

              <div className="bg-muted p-3 rounded-lg">
                <p className="text-xs font-medium mb-1">Clases disponibles:</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="text-xs">.cv-preview</Badge>
                  <Badge variant="secondary" className="text-xs">.section</Badge>
                  <Badge variant="secondary" className="text-xs">.header</Badge>
                  <Badge variant="secondary" className="text-xs">.content</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button onClick={handleApplyLayout} className="w-full">
            <Check className="w-4 h-4 mr-2" />
            Aplicar CSS
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}
