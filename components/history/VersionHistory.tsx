'use client';

import { useState } from 'react';
import { useAppStore } from '@/hooks/useAppStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { History, RotateCcw, Save, Trash2, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export function VersionHistory() {
  const currentCV = useAppStore((s) => s.currentCV);
  const versions = useAppStore((s) => s.versions);
  const addVersion = useAppStore((s) => s.addVersion);
  const restoreVersion = useAppStore((s) => s.restoreVersion);
  const deleteVersion = useAppStore((s) => s.deleteVersion);
  const [newVersionDesc, setNewVersionDesc] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  if (!currentCV) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          No hay CV activo para guardar versiones
        </CardContent>
      </Card>
    );
  }

  const cvVersions = versions.filter(v => v.cvId === currentCV.id).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const handleSaveVersion = () => {
    if (!newVersionDesc.trim()) return;
    
    addVersion({
      cvId: currentCV.id,
      data: currentCV.data,
      template: currentCV.template,
      styles: currentCV.styles,
      description: newVersionDesc,
    });
    
    setNewVersionDesc('');
    setIsAddDialogOpen(false);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <History className="w-5 h-5" />
          Historial de Versiones
        </CardTitle>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Guardar Versión
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Guardar Nueva Versión</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Descripción</label>
                <Input
                  value={newVersionDesc}
                  onChange={(e) => setNewVersionDesc(e.target.value)}
                  placeholder="Ej: Versión después de revisión de IA"
                />
              </div>
              <Button onClick={handleSaveVersion} className="w-full" disabled={!newVersionDesc.trim()}>
                <Save className="w-4 h-4 mr-2" />
                Guardar Versión
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          {cvVersions.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No hay versiones guardadas. Guarda tu primera versión para empezar a hacer seguimiento de cambios.
            </p>
          ) : (
            <div className="space-y-3">
              {cvVersions.map((version, index) => (
                <div
                  key={version.id}
                  className="p-4 border rounded-lg hover:border-primary/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-xs">
                          v{cvVersions.length - index}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {format(new Date(version.createdAt), 'PPp', { locale: es })}
                        </span>
                      </div>
                      <p className="font-medium">{version.description}</p>
                      <div className="flex gap-2 mt-2 text-xs text-muted-foreground">
                        <span>Template: {version.template}</span>
                        <span>•</span>
                        <span>{version.data.personalInfo.fullName || 'Sin nombre'}</span>
                      </div>
                    </div>
                    <div className="flex gap-1 ml-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => restoreVersion(version.id)}
                        title="Restaurar esta versión"
                        aria-label={`Restaurar versión: ${version.description}`}
                      >
                        <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteVersion(version.id)}
                        className="text-destructive hover:text-destructive"
                        title="Eliminar versión"
                        aria-label={`Eliminar versión: ${version.description}`}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
