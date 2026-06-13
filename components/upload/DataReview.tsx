'use client';

import { useState } from 'react';
import { User, Building2, GraduationCap, Lightbulb, FolderGit2, ArrowLeft, ArrowRight, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAppStore } from '@/hooks/useAppStore';
import { CVData, PersonalInfo, Experience, Education, Skill, Project } from '@/types/cv';

interface DataReviewProps {
  onConfirm: (data: Partial<CVData>) => void;
  onBack: () => void;
}

export function DataReview({ onConfirm, onBack }: DataReviewProps) {
  const extractedData = useAppStore((s) => s.extractedData);
  const [data, setData] = useState<Partial<CVData>>(extractedData || {});
  const [activeTab, setActiveTab] = useState('personal');

  const updatePersonalInfo = (field: keyof PersonalInfo, value: string) => {
    setData(prev => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: value,
      } as PersonalInfo,
    }));
  };

  const updateExperience = (id: string, field: keyof Experience, value: any) => {
    setData(prev => ({
      ...prev,
      experience: prev.experience?.map(exp => 
        exp.id === id ? { ...exp, [field]: value } : exp
      ) || [],
    }));
  };

  const removeExperience = (id: string) => {
    setData(prev => ({
      ...prev,
      experience: prev.experience?.filter(exp => exp.id !== id) || [],
    }));
  };

  const updateEducation = (id: string, field: keyof Education, value: any) => {
    setData(prev => ({
      ...prev,
      education: prev.education?.map(edu => 
        edu.id === id ? { ...edu, [field]: value } : edu
      ) || [],
    }));
  };

  const removeEducation = (id: string) => {
    setData(prev => ({
      ...prev,
      education: prev.education?.filter(edu => edu.id !== id) || [],
    }));
  };

  const updateSkill = (id: string, field: keyof Skill, value: any) => {
    setData(prev => ({
      ...prev,
      skills: prev.skills?.map(skill => 
        skill.id === id ? { ...skill, [field]: value } : skill
      ) || [],
    }));
  };

  const removeSkill = (id: string) => {
    setData(prev => ({
      ...prev,
      skills: prev.skills?.filter(skill => skill.id !== id) || [],
    }));
  };

  const updateProject = (id: string, field: keyof Project, value: any) => {
    setData(prev => ({
      ...prev,
      projects: prev.projects?.map(proj => 
        proj.id === id ? { ...proj, [field]: value } : proj
      ) || [],
    }));
  };

  const removeProject = (id: string) => {
    setData(prev => ({
      ...prev,
      projects: prev.projects?.filter(proj => proj.id !== id) || [],
    }));
  };

  const getSectionCount = (section: keyof CVData) => {
    const value = data[section];
    if (Array.isArray(value)) return value.length;
    return 0;
  };

  const hasData = getSectionCount('experience') > 0 || 
                  getSectionCount('education') > 0 || 
                  getSectionCount('skills') > 0 ||
                  data.personalInfo?.fullName ||
                  data.personalInfo?.email;

  return (
    <div className="space-y-4">
      {!hasData && (
        <Alert className="border-amber-500/50 bg-amber-500/10">
          <AlertCircle className="w-4 h-4 text-amber-600" />
          <AlertDescription className="text-amber-700">
            No se detectó mucha información en tu PDF. Puedes continuar y añadirla manualmente en el editor.
          </AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-5 w-full">
          <TabsTrigger value="personal" className="flex items-center gap-2">
            <User className="w-4 h-4" />
            <span className="hidden sm:inline">Personal</span>
          </TabsTrigger>
          <TabsTrigger value="experience" className="flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            <span className="hidden sm:inline">Experiencia</span>
            {getSectionCount('experience') > 0 && (
              <Badge variant="secondary" className="ml-1">{getSectionCount('experience')}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="education" className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4" />
            <span className="hidden sm:inline">Educación</span>
            {getSectionCount('education') > 0 && (
              <Badge variant="secondary" className="ml-1">{getSectionCount('education')}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="skills" className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4" />
            <span className="hidden sm:inline">Habilidades</span>
            {getSectionCount('skills') > 0 && (
              <Badge variant="secondary" className="ml-1">{getSectionCount('skills')}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="projects" className="flex items-center gap-2">
            <FolderGit2 className="w-4 h-4" />
            <span className="hidden sm:inline">Proyectos</span>
            {getSectionCount('projects') > 0 && (
              <Badge variant="secondary" className="ml-1">{getSectionCount('projects')}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <ScrollArea className="h-[400px] mt-4 border rounded-lg p-4">
          <TabsContent value="personal" className="mt-0 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nombre completo</Label>
                <Input
                  value={data.personalInfo?.fullName || ''}
                  onChange={(e) => updatePersonalInfo('fullName', e.target.value)}
                  placeholder="Tu nombre"
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={data.personalInfo?.email || ''}
                  onChange={(e) => updatePersonalInfo('email', e.target.value)}
                  placeholder="tu@email.com"
                />
              </div>
              <div className="space-y-2">
                <Label>Teléfono</Label>
                <Input
                  value={data.personalInfo?.phone || ''}
                  onChange={(e) => updatePersonalInfo('phone', e.target.value)}
                  placeholder="+1 234 567 890"
                />
              </div>
              <div className="space-y-2">
                <Label>Ubicación</Label>
                <Input
                  value={data.personalInfo?.location || ''}
                  onChange={(e) => updatePersonalInfo('location', e.target.value)}
                  placeholder="Ciudad, País"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>LinkedIn</Label>
                <Input
                  value={data.personalInfo?.linkedin || ''}
                  onChange={(e) => updatePersonalInfo('linkedin', e.target.value)}
                  placeholder="linkedin.com/in/tu-perfil"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Sitio Web</Label>
                <Input
                  value={data.personalInfo?.website || ''}
                  onChange={(e) => updatePersonalInfo('website', e.target.value)}
                  placeholder="www.tusitio.com"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Resumen / Perfil</Label>
                <Textarea
                  value={data.personalInfo?.summary || ''}
                  onChange={(e) => updatePersonalInfo('summary', e.target.value)}
                  placeholder="Breve descripción de tu perfil profesional..."
                  rows={4}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="experience" className="mt-0 space-y-4">
            {data.experience?.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No se detectaron experiencias laborales. Podrás añadirlas en el editor.
              </p>
            ) : (
              data.experience?.map((exp, index) => (
                <Card key={exp.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">Experiencia {index + 1}</CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeExperience(exp.id)}
                        className="text-destructive"
                      >
                        Eliminar
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Empresa</Label>
                        <Input
                          value={exp.company}
                          onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Posición</Label>
                        <Input
                          value={exp.position}
                          onChange={(e) => updateExperience(exp.id, 'position', e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Descripción</Label>
                      <Textarea
                        value={exp.description}
                        onChange={(e) => updateExperience(exp.id, 'description', e.target.value)}
                        rows={2}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="education" className="mt-0 space-y-4">
            {data.education?.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No se detectó educación. Podrás añadirla en el editor.
              </p>
            ) : (
              data.education?.map((edu, index) => (
                <Card key={edu.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">Educación {index + 1}</CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeEducation(edu.id)}
                        className="text-destructive"
                      >
                        Eliminar
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Institución</Label>
                        <Input
                          value={edu.institution}
                          onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Título</Label>
                        <Input
                          value={edu.degree}
                          onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="skills" className="mt-0">
            {data.skills?.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No se detectaron habilidades. Podrás añadirlas en el editor.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.skills?.map((skill) => (
                  <Card key={skill.id}>
                    <CardContent className="p-3 flex items-center gap-3">
                      <Input
                        value={skill.name}
                        onChange={(e) => updateSkill(skill.id, 'name', e.target.value)}
                        className="flex-1"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSkill(skill.id)}
                        className="text-destructive"
                      >
                        ×
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="projects" className="mt-0 space-y-4">
            {data.projects?.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No se detectaron proyectos. Podrás añadirlos en el editor.
              </p>
            ) : (
              data.projects?.map((proj, index) => (
                <Card key={proj.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">Proyecto {index + 1}</CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeProject(proj.id)}
                        className="text-destructive"
                      >
                        Eliminar
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Nombre</Label>
                      <Input
                        value={proj.name}
                        onChange={(e) => updateProject(proj.id, 'name', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Descripción</Label>
                      <Textarea
                        value={proj.description}
                        onChange={(e) => updateProject(proj.id, 'description', e.target.value)}
                        rows={2}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </ScrollArea>
      </Tabs>

      <div className="flex gap-3 pt-4 border-t">
        <Button variant="outline" onClick={onBack} className="flex-1">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver
        </Button>
        <Button onClick={() => onConfirm(data)} className="flex-1">
          Continuar
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
