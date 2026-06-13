'use client';

import { useState } from 'react';
import { Check, ArrowLeft, Layout, LayoutTemplate, Grid3X3, FileCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TemplateType } from '@/types/cv';

interface TemplateSelectorProps {
  selected: TemplateType;
  onSelect: (template: TemplateType) => void;
  onBack: () => void;
}

const templates = [
  {
    id: 'modern' as TemplateType,
    name: 'Moderno',
    description: 'Diseño limpio y contemporáneo con colores vibrantes',
    features: ['Colores personalizables', 'Tipografía moderna', 'Secciones bien definidas'],
    preview: 'bg-gradient-to-br from-blue-500 to-purple-600',
    popular: true,
  },
  {
    id: 'classic' as TemplateType,
    name: 'Clásico',
    description: 'Formato tradicional y profesional, ideal para cualquier industria',
    features: ['Diseño atemporal', 'Tipografía serif', 'Centrado en contenido'],
    preview: 'bg-gradient-to-br from-slate-600 to-slate-800',
    popular: false,
  },
  {
    id: 'minimal' as TemplateType,
    name: 'Minimalista',
    description: 'Diseño simple y elegante que destaca lo esencial',
    features: ['Espacio en blanco', 'Sin distracciones', 'Fechas laterales'],
    preview: 'bg-gradient-to-br from-gray-100 to-gray-300',
    popular: false,
  },
  {
    id: 'tech' as TemplateType,
    name: 'Tech',
    description: 'Diseño de dos columnas perfecto para perfiles técnicos',
    features: ['Dos columnas', 'Sidebar coloreado', 'Enfocado en skills'],
    preview: 'bg-gradient-to-br from-emerald-500 to-teal-600',
    popular: true,
  },
];

export function TemplateSelector({ selected, onSelect, onBack }: TemplateSelectorProps) {
  const [hovered, setHovered] = useState<TemplateType | null>(null);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templates.map((template) => (
          <Card
            key={template.id}
            className={`cursor-pointer transition-all duration-200 overflow-hidden ${
              selected === template.id 
                ? 'ring-2 ring-primary shadow-lg' 
                : 'hover:shadow-md hover:border-primary/50'
            }`}
            onClick={() => onSelect(template.id)}
            onMouseEnter={() => setHovered(template.id)}
            onMouseLeave={() => setHovered(null)}
          >
            {/* Preview Area */}
            <div className={`h-32 ${template.preview} relative flex items-center justify-center`}>
              {template.id === 'modern' && <LayoutTemplate className="w-12 h-12 text-white/80" />}
              {template.id === 'classic' && <Layout className="w-12 h-12 text-white/80" />}
              {template.id === 'minimal' && <FileCode className="w-12 h-12 text-gray-600/80" />}
              {template.id === 'tech' && <Grid3X3 className="w-12 h-12 text-white/80" />}
              
              {template.popular && (
                <Badge className="absolute top-3 right-3 bg-white text-primary">
                  Popular
                </Badge>
              )}
              
              {selected === template.id && (
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center">
                    <Check className="w-6 h-6 text-primary" />
                  </div>
                </div>
              )}
            </div>

            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{template.name}</CardTitle>
                {selected === template.id && (
                  <Badge variant="default">Seleccionado</Badge>
                )}
              </div>
              <CardDescription className="text-sm">
                {template.description}
              </CardDescription>
            </CardHeader>

            <CardContent>
              <div className="flex flex-wrap gap-2">
                {template.features.map((feature, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs">
                    {feature}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-3 pt-4 border-t">
        <Button variant="outline" onClick={onBack} className="flex-1">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver
        </Button>
        <Button 
          onClick={() => onSelect(selected)} 
          className="flex-1"
          size="lg"
        >
          Usar plantilla "{templates.find(t => t.id === selected)?.name}"
        </Button>
      </div>
    </div>
  );
}
