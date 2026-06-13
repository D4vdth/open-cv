'use client';

import { useState, useMemo } from 'react';
import { useAppStore } from '@/hooks/useAppStore';
import { useShallow } from 'zustand/react/shallow';
import { ModernTemplate, ClassicTemplate, MinimalTemplate, TechTemplate, ExecutiveTemplate, CreativeTemplate } from '@/components/templates/CVTemplate';
import { COLOR_PALETTES, ColorPalette } from '@/lib/color-palettes';
import { CVData, TemplateType, CVStyles, Language, Certification } from '@/types/cv';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Plus,
  Trash2,
  Briefcase,
  GraduationCap,
  User,
  Wrench,
  Folder,
  Save,
  RotateCcw,
  Sparkles,
  Layout,
  Check,
  AlertCircle
} from 'lucide-react';
import { fontFamilies } from '@/components/templates/CVTemplate';
import { IAAssistantButton } from './IAAssistantButton';
// import { LayoutBuilder } from './LayoutBuilder';
import { DateInput } from './DateInput';
import { PhotoConfig } from './PhotoConfig';
import { CVScore } from './CVScore';
import { calculateDuration } from '@/lib/date-utils';
import Link from 'next/link';

const templates: { id: TemplateType; name: string; description: string }[] = [
  { id: 'modern', name: 'Moderno', description: 'Diseño limpio con timeline' },
  { id: 'classic', name: 'Clásico', description: 'Formato tradicional elegante' },
  { id: 'minimal', name: 'Minimalista', description: 'Diseño limpio y eficiente' },
  { id: 'tech', name: 'Tech', description: 'Sidebar de color, ideal tecnología' },
  { id: 'executive', name: 'Ejecutivo', description: 'Corporativo con serif' },
  { id: 'creative', name: 'Luxe', description: 'Elegante con banda de color' },
];

export function CVEditor() {
  const currentCV = useAppStore((s) => s.currentCV);
  const ollamaConfig = useAppStore(useShallow((s) => s.ollamaConfig));
  const updateCVData = useAppStore((s) => s.updateCVData);
  const updateCVTemplate = useAppStore((s) => s.updateCVTemplate);
  const updateCVStyles = useAppStore((s) => s.updateCVStyles);
  const saveCV = useAppStore((s) => s.saveCV);
  const [activeTab, setActiveTab] = useState('personal');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveMessage, setSaveMessage] = useState('');

  const renderedTemplate = useMemo(() => {
    if (!currentCV) return null;
    const { data, template, styles } = currentCV;
    switch (template) {
      case 'modern':
        return <ModernTemplate data={data} styles={styles} />;
      case 'classic':
        return <ClassicTemplate data={data} styles={styles} />;
      case 'minimal':
        return <MinimalTemplate data={data} styles={styles} />;
      case 'tech':
        return <TechTemplate data={data} styles={styles} />;
      case 'executive':
        return <ExecutiveTemplate data={data} styles={styles} />;
      case 'creative':
        return <CreativeTemplate data={data} styles={styles} />;
      default:
        return <ModernTemplate data={data} styles={styles} />;
    }
  }, [currentCV]);

  if (!currentCV) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">No hay CV cargado</p>
      </div>
    );
  }

  const { data, template, styles } = currentCV;

  const handleSave = () => {
    try {
      setSaveStatus('saving');
      saveCV(currentCV);
      setSaveStatus('saved');
      setSaveMessage('CV guardado correctamente');
      setTimeout(() => {
        setSaveStatus('idle');
        setSaveMessage('');
      }, 3000);
    } catch (error) {
      setSaveStatus('error');
      setSaveMessage('Error al guardar');
      setTimeout(() => {
        setSaveStatus('idle');
        setSaveMessage('');
      }, 3000);
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* Editor Sidebar */}
      <div className="w-[400px] border-r bg-muted/30 flex flex-col">
        <div className="p-4 border-b bg-background">
          <div className="flex items-center justify-between mb-2">
            <Input
              value={currentCV.title}
              onChange={(e) => {
                const updated = { ...currentCV, title: e.target.value };
                useAppStore.getState().setCurrentCV(updated);
              }}
              className="font-semibold"
            />
            <Button 
              size="icon" 
              variant={saveStatus === 'saved' ? 'default' : saveStatus === 'error' ? 'destructive' : 'ghost'}
              onClick={handleSave}
              disabled={saveStatus === 'saving'}
              className={`transition-all ${
                saveStatus === 'saved' ? 'bg-green-500 hover:bg-green-600' : 
                saveStatus === 'error' ? 'bg-red-500 hover:bg-red-600' :
                'hover:bg-primary/10 hover:text-primary'
              }`}
            >
              {saveStatus === 'saving' ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : saveStatus === 'saved' ? (
                <Check className="w-4 h-4" />
              ) : saveStatus === 'error' ? (
                <AlertCircle className="w-4 h-4" />
              ) : (
                <Save className="w-4 h-4" />
              )}
            </Button>
          </div>
          
          {/* Save Status Message */}
          {saveMessage && (
            <div className={`text-xs px-2 py-1 rounded mt-1 transition-all ${
              saveStatus === 'saved' ? 'bg-green-100 text-green-700' : 
              saveStatus === 'error' ? 'bg-red-100 text-red-700' :
              'bg-muted text-muted-foreground'
            }`}>
              {saveMessage}
            </div>
          )}

          {/* IA Status */}
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${ollamaConfig.enabled ? 'bg-green-500' : 'bg-gray-400'}`} />
              <span className="text-muted-foreground">
                {ollamaConfig.enabled ? `IA: ${ollamaConfig.model}` : 'IA no activada'}
              </span>
            </div>
            {!ollamaConfig.enabled && (
              <Link href="/settings" className="text-primary hover:underline hover:text-primary/80 transition-colors">
                Configurar
              </Link>
            )}
          </div>

          {/* CV Score */}
          <div className="mt-3">
            <CVScore data={data} />
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col h-0">
          <TabsList className="grid grid-cols-6 mx-4 mt-4 flex-shrink-0">
            <TabsTrigger value="personal" className="flex flex-col items-center gap-1 py-2">
              <User className="w-4 h-4" />
              <span className="text-[10px]">Info</span>
            </TabsTrigger>
            <TabsTrigger value="experience" className="flex flex-col items-center gap-1 py-2">
              <Briefcase className="w-4 h-4" />
              <span className="text-[10px]">Experiencia</span>
            </TabsTrigger>
            <TabsTrigger value="education" className="flex flex-col items-center gap-1 py-2">
              <GraduationCap className="w-4 h-4" />
              <span className="text-[10px]">Educación</span>
            </TabsTrigger>
            <TabsTrigger value="projects" className="flex flex-col items-center gap-1 py-2">
              <Folder className="w-4 h-4" />
              <span className="text-[10px]">Proyectos</span>
            </TabsTrigger>
            <TabsTrigger value="skills" className="flex flex-col items-center gap-1 py-2">
              <Wrench className="w-4 h-4" />
              <span className="text-[10px]">Skills</span>
            </TabsTrigger>
            <TabsTrigger value="design" className="flex flex-col items-center gap-1 py-2">
              <Layout className="w-4 h-4" />
              <span className="text-[10px]">Diseño</span>
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-hidden">
            <TabsContent value="personal" className="mt-0 h-full">
              <ScrollArea className="h-full p-4">
                <div className="space-y-4">
                  <PersonalInfoEditor
                    data={data.personalInfo}
                    onChange={(personalInfo) => updateCVData({ personalInfo })}
                  />
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="experience" className="mt-0 h-full">
              <ScrollArea className="h-full p-4">
                <div className="space-y-4">
                  <ExperienceEditor
                    items={data.experience}
                    onChange={(experience) => updateCVData({ experience })}
                  />
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="education" className="mt-0 h-full">
              <ScrollArea className="h-full p-4">
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium mb-4">Formación Académica</h3>
                    <EducationEditor
                      items={data.education}
                      onChange={(education) => updateCVData({ education })}
                    />
                  </div>
                  <Separator />
                  <div>
                    <h3 className="font-medium mb-4">Certificaciones</h3>
                    <CertificationsEditor
                      items={data.certifications || []}
                      onChange={(certifications) => updateCVData({ certifications })}
                    />
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="projects" className="mt-0 h-full">
              <ScrollArea className="h-full p-4">
                <div className="space-y-4">
                  <ProjectsEditor
                    items={data.projects}
                    onChange={(projects) => updateCVData({ projects })}
                  />
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="skills" className="mt-0 h-full">
              <ScrollArea className="h-full p-4">
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium mb-4">Habilidades</h3>
                    <SkillsEditor
                      items={data.skills}
                      onChange={(skills) => updateCVData({ skills })}
                    />
                  </div>
                  <Separator />
                  <div>
                    <h3 className="font-medium mb-4">Idiomas</h3>
                    <LanguagesEditor
                      items={data.languages || []}
                      onChange={(languages) => updateCVData({ languages })}
                    />
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="design" className="mt-0 h-full">
              <ScrollArea className="h-full p-4">
                <div className="space-y-6">
                  <DesignEditor
                    template={template}
                    styles={styles}
                    onTemplateChange={updateCVTemplate}
                    onStylesChange={updateCVStyles}
                  />
                  <Separator />
                  <div>
                    <h3 className="font-medium mb-4">Foto de Perfil</h3>
                    <PhotoConfig
                      photo={data.personalInfo.photo}
                      styles={styles}
                      onPhotoChange={(photo) => updateCVData({ personalInfo: { ...data.personalInfo, photo } })}
                      onStylesChange={updateCVStyles}
                    />
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Preview Area */}
      <div className="flex-1 bg-gray-100 overflow-auto p-8">
        <div className="max-w-[210mm] mx-auto bg-white shadow-lg">
          <div id="cv-preview" className="cv-preview">
            {renderedTemplate}
          </div>
        </div>
      </div>
    </div>
  );
}

// Personal Info Editor
function PersonalInfoEditor({ data, onChange }: { data: CVData['personalInfo']; onChange: (data: CVData['personalInfo']) => void }) {
  return (
    <div className="space-y-6">
      {/* Sección: Identidad */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Identidad</h4>
        
        <div>
          <Label className="text-sm">Nombre Completo</Label>
          <Input
            value={data.fullName || ''}
            onChange={(e) => onChange({ ...data, fullName: e.target.value })}
            placeholder="Juan Pérez"
            className="mt-1"
          />
        </div>
      </div>

      <Separator />

      {/* Sección: Contacto Directo */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Contacto Directo</h4>
        
        <div>
          <Label className="text-sm">Email</Label>
          <Input
            type="email"
            value={data.email || ''}
            onChange={(e) => onChange({ ...data, email: e.target.value })}
            placeholder="juan@ejemplo.com"
            className="mt-1"
          />
        </div>
        <div>
          <Label className="text-sm">Teléfono</Label>
          <Input
            value={data.phone || ''}
            onChange={(e) => onChange({ ...data, phone: e.target.value })}
            placeholder="+34 123 456 789"
            className="mt-1"
          />
        </div>
        <div>
          <Label className="text-sm">Ubicación</Label>
          <Input
            value={data.location || ''}
            onChange={(e) => onChange({ ...data, location: e.target.value })}
            placeholder="Madrid, España"
            className="mt-1"
          />
        </div>
      </div>

      <Separator />

      {/* Sección: Presencia Online */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Presencia Online</h4>
        
        <div>
          <Label className="text-sm">LinkedIn</Label>
          <Input
            value={data.linkedin || ''}
            onChange={(e) => onChange({ ...data, linkedin: e.target.value })}
            placeholder="linkedin.com/in/juanperez"
            className="mt-1"
          />
        </div>
        <div>
          <Label className="text-sm">Sitio Web</Label>
          <Input
            value={data.website || ''}
            onChange={(e) => onChange({ ...data, website: e.target.value })}
            placeholder="www.juanperez.com"
            className="mt-1"
          />
        </div>
      </div>

      <Separator />

      {/* Sección: Perfil Profesional */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Perfil Profesional</h4>
          <IAAssistantButton
            section="personal"
            data={{ summary: data.summary }}
            onImprove={(improved) => onChange({ ...data, summary: improved.summary || improved })}
            context="Mejora el resumen profesional"
          />
        </div>
        <Textarea
          value={data.summary || ''}
          onChange={(e) => onChange({ ...data, summary: e.target.value })}
          placeholder="Breve descripción de tu perfil profesional, experiencia y objetivos..."
          rows={5}
          className="mt-1 resize-none"
        />
      </div>
    </div>
  );
}

// Experience Editor
function ExperienceEditor({ items, onChange }: { items: CVData['experience']; onChange: (items: CVData['experience']) => void }) {
  const addItem = () => {
    const newItem = {
      id: crypto.randomUUID(),
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
      achievements: [],
    };
    onChange([...items, newItem]);
  };

  const updateItem = (id: string, updates: Partial<typeof items[0]>) => {
    onChange(items.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const removeItem = (id: string) => {
    onChange(items.filter(item => item.id !== id));
  };

  const addAchievement = (itemId: string) => {
    const item = items.find(i => i.id === itemId);
    if (item) {
      updateItem(itemId, { achievements: [...item.achievements, ''] });
    }
  };

  const updateAchievement = (itemId: string, index: number, value: string) => {
    const item = items.find(i => i.id === itemId);
    if (item) {
      const newAchievements = [...item.achievements];
      newAchievements[index] = value;
      updateItem(itemId, { achievements: newAchievements });
    }
  };

  const removeAchievement = (itemId: string, index: number) => {
    const item = items.find(i => i.id === itemId);
    if (item) {
      updateItem(itemId, { achievements: item.achievements.filter((_, i) => i !== index) });
    }
  };

  const improveItem = (id: string, improved: any) => {
    updateItem(id, {
      description: improved.description || improved,
      achievements: improved.achievements || []
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Experiencia Laboral</h3>
        <IAAssistantButton
          section="experience"
          data={items}
          onImprove={(improved) => onChange(improved)}
        />
      </div>

      {items.map((item) => (
        <Card key={item.id}>
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div className="flex-1 space-y-3">
                <Input
                  value={item.position}
                  onChange={(e) => updateItem(item.id, { position: e.target.value })}
                  placeholder="Cargo"
                  className="font-medium"
                />
                <Input
                  value={item.company}
                  onChange={(e) => updateItem(item.id, { company: e.target.value })}
                  placeholder="Empresa"
                />
                <div className="grid grid-cols-2 gap-2">
                  <DateInput
                    value={item.startDate}
                    onChange={(value) => updateItem(item.id, { startDate: value })}
                    label="Fecha inicio"
                  />
                  {!item.current ? (
                    <DateInput
                      value={item.endDate}
                      onChange={(value) => updateItem(item.id, { endDate: value })}
                      label="Fecha fin"
                    />
                  ) : (
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Fecha fin</Label>
                      <div className="h-10 flex items-center text-sm text-muted-foreground border rounded-md px-3 bg-muted/50">
                        Actualidad
                      </div>
                    </div>
                  )}
                </div>

                {/* Duración calculada */}
                {item.startDate && (
                  <div className="text-xs text-muted-foreground bg-muted/50 rounded-md px-3 py-2">
                    <span className="font-medium">Duración:</span>{' '}
                    {calculateDuration(item.startDate, item.endDate || null, item.current)}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={`current-${item.id}`}
                    checked={item.current}
                    onChange={(e) => updateItem(item.id, { current: e.target.checked })}
                  />
                  <Label htmlFor={`current-${item.id}`} className="text-sm">Actualmente aquí</Label>
                </div>

                <div className="flex items-center justify-between">
                  <Label className="text-sm">Descripción</Label>
                  <IAAssistantButton
                    section="experience"
                    data={item}
                    onImprove={(improved) => improveItem(item.id, improved)}
                    context={`Posición: ${item.position} en ${item.company}`}
                  />
                </div>
                <Textarea
                  value={item.description}
                  onChange={(e) => updateItem(item.id, { description: e.target.value })}
                  placeholder="Descripción de responsabilidades"
                  rows={2}
                />

                <div className="space-y-2">
                  <Label className="text-sm">Logros</Label>
                  {item.achievements.map((achievement, idx) => (
                    <div key={idx} className="flex gap-2">
                      <Input
                        value={achievement}
                        onChange={(e) => updateAchievement(item.id, idx, e.target.value)}
                        placeholder={`Logro ${idx + 1}`}
                        className="flex-1"
                      />
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => removeAchievement(item.id, idx)}
                        className="hover:bg-destructive/10 hover:text-destructive transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addAchievement(item.id)}
                    className="w-full hover:bg-primary/5 hover:border-primary/30 hover:text-primary transition-all"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Añadir logro
                  </Button>
                </div>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => removeItem(item.id)}
                className="ml-2 hover:bg-destructive/10 hover:text-destructive transition-all"
              >
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
      <Button 
        onClick={addItem} 
        className="w-full hover:shadow-md hover:scale-[1.02] transition-all"
      >
        <Plus className="w-4 h-4 mr-2" />
        Añadir experiencia
      </Button>
    </div>
  );
}

// Education Editor
function EducationEditor({ items, onChange }: { items: CVData['education']; onChange: (items: CVData['education']) => void }) {
  const addItem = () => {
    const newItem = {
      id: crypto.randomUUID(),
      institution: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
    };
    onChange([...items, newItem]);
  };

  const updateItem = (id: string, updates: Partial<typeof items[0]>) => {
    onChange(items.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const removeItem = (id: string) => {
    onChange(items.filter(item => item.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Educación</h3>
        <IAAssistantButton
          section="education"
          data={items}
          onImprove={(improved) => onChange(improved)}
        />
      </div>

      {items.map((item) => (
        <Card key={item.id}>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <Input
                value={item.institution}
                onChange={(e) => updateItem(item.id, { institution: e.target.value })}
                placeholder="Institución"
                className="font-medium flex-1 mr-2"
              />
              <IAAssistantButton
                section="education"
                data={item}
                onImprove={(improved) => updateItem(item.id, { ...improved })}
              />
            </div>
            <Input
              value={item.degree}
              onChange={(e) => updateItem(item.id, { degree: e.target.value })}
              placeholder="Título (ej: Licenciatura, Máster)"
            />
            <Input
              value={item.field}
              onChange={(e) => updateItem(item.id, { field: e.target.value })}
              placeholder="Campo de estudio"
            />
            <div className="grid grid-cols-2 gap-2">
              <DateInput
                value={item.startDate}
                onChange={(value) => updateItem(item.id, { startDate: value })}
                label="Fecha inicio"
              />
              {!item.current ? (
                <DateInput
                  value={item.endDate}
                  onChange={(value) => updateItem(item.id, { endDate: value })}
                  label="Fecha fin"
                />
              ) : (
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Fecha fin</Label>
                  <div className="h-10 flex items-center text-sm text-muted-foreground border rounded-md px-3 bg-muted/50">
                    En curso
                  </div>
                </div>
              )}
            </div>

            {/* Duración calculada */}
            {item.startDate && (
              <div className="text-xs text-muted-foreground bg-muted/50 rounded-md px-3 py-2">
                <span className="font-medium">Duración:</span>{' '}
                {calculateDuration(item.startDate, item.endDate || null, item.current)}
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id={`edu-current-${item.id}`}
                checked={item.current}
                onChange={(e) => updateItem(item.id, { current: e.target.checked })}
              />
              <Label htmlFor={`edu-current-${item.id}`} className="text-sm">En curso</Label>
            </div>
            <Textarea
              value={item.description || ''}
              onChange={(e) => updateItem(item.id, { description: e.target.value })}
              placeholder="Descripción adicional (opcional)"
              rows={2}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeItem(item.id)}
              className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive transition-all"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Eliminar
            </Button>
          </CardContent>
        </Card>
      ))}
      <Button onClick={addItem} className="w-full hover:shadow-md hover:scale-[1.02] transition-all">
        <Plus className="w-4 h-4 mr-2" />
        Añadir educación
      </Button>
    </div>
  );
}

// Skills Editor
function SkillsEditor({ items, onChange }: { items: CVData['skills']; onChange: (items: CVData['skills']) => void }) {
  const addItem = () => {
    const newItem = {
      id: crypto.randomUUID(),
      name: '',
      level: 'Intermedio' as const,
      category: 'tecnica',
    };
    onChange([...items, newItem]);
  };

  const updateItem = (id: string, updates: Partial<typeof items[0]>) => {
    onChange(items.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const removeItem = (id: string) => {
    onChange(items.filter(item => item.id !== id));
  };

  const levels = ['Básico', 'Intermedio', 'Avanzado', 'Experto'] as const;
  const categories = [
    { value: 'tecnica', label: 'Técnica' },
    { value: 'blanda', label: 'Blanda' },
  ] as const;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Habilidades</h3>
        <IAAssistantButton
          section="skills"
          data={items}
          onImprove={(improved) => onChange(improved)}
        />
      </div>

      {items.map((item) => (
        <Card key={item.id}>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Input
                value={item.name}
                onChange={(e) => updateItem(item.id, { name: e.target.value })}
                placeholder="Nombre de la habilidad"
                className="font-medium flex-1"
              />
              <IAAssistantButton
                section="skills"
                data={item}
                onImprove={(improved) => updateItem(item.id, { ...improved })}
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeItem(item.id)}
                className="hover:bg-destructive/10 hover:text-destructive transition-all"
              >
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
            <div className="flex gap-2">
              <select
                value={item.category || 'tecnica'}
                onChange={(e) => updateItem(item.id, { category: e.target.value })}
                className="flex-1 p-2 border rounded-md"
              >
                {categories.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
              <select
                value={item.level}
                onChange={(e) => updateItem(item.id, { level: e.target.value as typeof levels[number] })}
                className="flex-1 p-2 border rounded-md"
              >
                {levels.map(level => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>
      ))}
      <Button onClick={addItem} className="w-full hover:shadow-md hover:scale-[1.02] transition-all">
        <Plus className="w-4 h-4 mr-2" />
        Añadir habilidad
      </Button>
    </div>
  );
}

// Design Editor
function DesignEditor({
  template,
  styles,
  onTemplateChange,
  onStylesChange
}: {
  template: TemplateType;
  styles: CVStyles;
  onTemplateChange: (t: TemplateType) => void;
  onStylesChange: (s: Partial<CVStyles>) => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <Label className="mb-2 block">Plantilla</Label>
        <div className="grid grid-cols-2 gap-2">
          {templates.map((t) => (
            <button
              key={t.id}
              onClick={() => onTemplateChange(t.id)}
              className={`p-3 text-left rounded-lg border transition-all ${
                template === t.id
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <p className="font-medium text-sm">{t.name}</p>
              <p className="text-xs text-muted-foreground">{t.description}</p>
            </button>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <Label className="mb-2 block">Paletas de Colores</Label>
        <div className="grid grid-cols-4 gap-2">
          {COLOR_PALETTES.slice(0, 8).map((palette) => (
            <button
              key={palette.id}
              onClick={() => onStylesChange({ 
                primaryColor: palette.primaryColor, 
                secondaryColor: palette.secondaryColor 
              })}
              className={`group relative p-2 rounded-lg border transition-all ${
                styles.primaryColor === palette.primaryColor
                  ? 'border-primary ring-2 ring-primary/20'
                  : 'border-border hover:border-primary/50'
              }`}
              title={palette.name}
            >
              <div className="flex gap-1">
                <div 
                  className="w-4 h-4 rounded-sm" 
                  style={{ backgroundColor: palette.primaryColor }}
                />
                <div 
                  className="w-4 h-4 rounded-sm" 
                  style={{ backgroundColor: palette.secondaryColor }}
                />
              </div>
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Selecciona una paleta predefinida o personaliza los colores
        </p>
      </div>

      <Separator />

      <div>
        <Label className="mb-2 block">Color Primario</Label>
        <div className="flex gap-2">
          <input
            type="color"
            value={styles.primaryColor}
            onChange={(e) => onStylesChange({ primaryColor: e.target.value })}
            className="w-12 h-10 rounded cursor-pointer"
          />
          <Input
            value={styles.primaryColor}
            onChange={(e) => onStylesChange({ primaryColor: e.target.value })}
            placeholder="#2563eb"
            className="flex-1"
          />
        </div>
      </div>

      <div>
        <Label className="mb-2 block">Color Secundario</Label>
        <div className="flex gap-2">
          <input
            type="color"
            value={styles.secondaryColor}
            onChange={(e) => onStylesChange({ secondaryColor: e.target.value })}
            className="w-12 h-10 rounded cursor-pointer"
          />
          <Input
            value={styles.secondaryColor}
            onChange={(e) => onStylesChange({ secondaryColor: e.target.value })}
            placeholder="#64748b"
            className="flex-1"
          />
        </div>
      </div>

      <div>
        <Label className="mb-2 block">Fuente</Label>
        <select
          value={styles.fontFamily}
          onChange={(e) => onStylesChange({ fontFamily: e.target.value })}
          className="w-full p-2 border rounded-md"
        >
          {fontFamilies.map(font => (
            <option key={font.value} value={font.value}>{font.label}</option>
          ))}
        </select>
      </div>

      <div>
        <Label className="mb-2 block">Tamaño de Fuente</Label>
        <div className="flex gap-2">
          {(['small', 'normal', 'large'] as const).map(size => (
            <button
              key={size}
              onClick={() => onStylesChange({ fontSize: size })}
              className={`flex-1 py-2 px-3 rounded-md border text-sm capitalize ${
                styles.fontSize === size
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              {size === 'small' ? 'Pequeño' : size === 'normal' ? 'Normal' : 'Grande'}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label className="mb-2 block">Espaciado</Label>
        <div className="flex gap-2">
          {(['compact', 'normal', 'spacious'] as const).map(space => (
            <button
              key={space}
              onClick={() => onStylesChange({ spacing: space })}
              className={`flex-1 py-2 px-3 rounded-md border text-sm capitalize ${
                styles.spacing === space
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              {space === 'compact' ? 'Compacto' : space === 'normal' ? 'Normal' : 'Espaciado'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Languages Editor
function LanguagesEditor({ items, onChange }: { items: Language[]; onChange: (items: Language[]) => void }) {
  const addItem = () => {
    const newItem: Language = {
      id: crypto.randomUUID(),
      name: '',
      level: 'Intermedio',
    };
    onChange([...items, newItem]);
  };

  const updateItem = (id: string, updates: Partial<Language>) => {
    onChange(items.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const removeItem = (id: string) => {
    onChange(items.filter(item => item.id !== id));
  };

  const levels = ['Básico', 'Intermedio', 'Avanzado', 'Nativo'] as const;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Idiomas</h3>
      </div>

      {items.map((item) => (
        <Card key={item.id}>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Input
                value={item.name}
                onChange={(e) => updateItem(item.id, { name: e.target.value })}
                placeholder="Idioma (ej: Inglés, Francés)"
                className="font-medium flex-1"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeItem(item.id)}
                className="hover:bg-destructive/10 hover:text-destructive transition-all"
              >
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
            <select
              value={item.level}
              onChange={(e) => updateItem(item.id, { level: e.target.value as typeof levels[number] })}
              className="w-full p-2 border rounded-md"
            >
              {levels.map(level => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </CardContent>
        </Card>
      ))}
      <Button onClick={addItem} className="w-full hover:shadow-md hover:scale-[1.02] transition-all">
        <Plus className="w-4 h-4 mr-2" />
        Añadir idioma
      </Button>
    </div>
  );
}

// Certifications Editor
function CertificationsEditor({ items, onChange }: { items: Certification[]; onChange: (items: Certification[]) => void }) {
  const addItem = () => {
    const newItem: Certification = {
      id: crypto.randomUUID(),
      name: '',
      issuer: '',
      date: '',
    };
    onChange([...items, newItem]);
  };

  const updateItem = (id: string, updates: Partial<Certification>) => {
    onChange(items.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const removeItem = (id: string) => {
    onChange(items.filter(item => item.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Certificaciones</h3>
      </div>

      {items.map((item) => (
        <Card key={item.id}>
          <CardContent className="p-4 space-y-3">
            <Input
              value={item.name}
              onChange={(e) => updateItem(item.id, { name: e.target.value })}
              placeholder="Nombre de la certificación"
              className="font-medium"
            />
            <Input
              value={item.issuer}
              onChange={(e) => updateItem(item.id, { issuer: e.target.value })}
              placeholder="Organización emisora"
            />
            <DateInput
              value={item.date}
              onChange={(value) => updateItem(item.id, { date: value })}
              label="Fecha de obtención"
            />
            <Input
              value={item.url || ''}
              onChange={(e) => updateItem(item.id, { url: e.target.value })}
              placeholder="URL de verificación (opcional)"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeItem(item.id)}
              className="w-full text-destructive"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Eliminar
            </Button>
          </CardContent>
        </Card>
      ))}
      <Button onClick={addItem} className="w-full hover:shadow-md hover:scale-[1.02] transition-all">
        <Plus className="w-4 h-4 mr-2" />
        Añadir certificación
      </Button>
    </div>
  );
}

function ProjectsEditor({ items, onChange }: { items: CVData['projects']; onChange: (items: CVData['projects']) => void }) {
  const addItem = () => {
    const newItem = {
      id: crypto.randomUUID(),
      name: '',
      description: '',
      technologies: [],
      link: '',
      startDate: '',
      endDate: '',
    };
    onChange([...items, newItem]);
  };

  const updateItem = (id: string, updates: Partial<typeof items[0]>) => {
    onChange(items.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const removeItem = (id: string) => {
    onChange(items.filter(item => item.id !== id));
  };

  const addTechnology = (itemId: string, tech: string) => {
    const item = items.find(i => i.id === itemId);
    if (item && tech.trim()) {
      updateItem(itemId, { technologies: [...item.technologies, tech.trim()] });
    }
  };

  const removeTechnology = (itemId: string, index: number) => {
    const item = items.find(i => i.id === itemId);
    if (item) {
      updateItem(itemId, { technologies: item.technologies.filter((_, i) => i !== index) });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Proyectos</h3>
        <IAAssistantButton
          section="projects"
          data={items}
          onImprove={(improved) => onChange(improved)}
        />
      </div>

      {items.map((item) => (
        <Card key={item.id}>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <Input
                value={item.name}
                onChange={(e) => updateItem(item.id, { name: e.target.value })}
                placeholder="Nombre del proyecto"
                className="font-medium flex-1 mr-2"
              />
              <IAAssistantButton
                section="projects"
                data={item}
                onImprove={(improved) => updateItem(item.id, { ...improved })}
                context={`Proyecto: ${item.name}`}
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeItem(item.id)}
                className="hover:bg-destructive/10 hover:text-destructive transition-all"
              >
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
            
            <Textarea
              value={item.description}
              onChange={(e) => updateItem(item.id, { description: e.target.value })}
              placeholder="Descripción del proyecto"
              rows={3}
            />
            
            <div>
              <Label className="text-sm">Tecnologías</Label>
              <div className="flex flex-wrap gap-2 mt-2 mb-2">
                {item.technologies.map((tech, idx) => (
                  <Badge key={idx} variant="secondary" className="gap-1">
                    {tech}
                    <button
                      onClick={() => removeTechnology(item.id, idx)}
                      className="ml-1 hover:text-destructive"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Añadir tecnología"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      addTechnology(item.id, e.currentTarget.value);
                      e.currentTarget.value = '';
                    }
                  }}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-sm">Año inicio</Label>
                <select
                  value={item.startDate ? item.startDate.substring(0, 4) : ''}
                  onChange={(e) => {
                    const year = e.target.value;
                    updateItem(item.id, { startDate: year ? `${year}-01-01` : '' });
                  }}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Sin fecha</option>
                  {Array.from({ length: 80 }, (_, i) => {
                    const year = new Date().getFullYear() - 10 + i;
                    return <option key={year} value={year}>{year}</option>;
                  })}
                </select>
              </div>
              <div>
                <Label className="text-sm">Año fin</Label>
                <select
                  value={item.endDate ? item.endDate.substring(0, 4) : ''}
                  onChange={(e) => {
                    const year = e.target.value;
                    updateItem(item.id, { endDate: year ? `${year}-01-01` : '' });
                  }}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Sin fecha</option>
                  {Array.from({ length: 80 }, (_, i) => {
                    const year = new Date().getFullYear() - 10 + i;
                    return <option key={year} value={year}>{year}</option>;
                  })}
                </select>
              </div>
            </div>
            
            <Input
              value={item.link || ''}
              onChange={(e) => updateItem(item.id, { link: e.target.value })}
              placeholder="Enlace al proyecto (opcional)"
            />
          </CardContent>
        </Card>
      ))}
      <Button onClick={addItem} className="w-full hover:shadow-md hover:scale-[1.02] transition-all">
        <Plus className="w-4 h-4 mr-2" />
        Añadir proyecto
      </Button>
    </div>
  );
}
