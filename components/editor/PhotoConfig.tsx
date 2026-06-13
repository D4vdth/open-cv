'use client';

import { PhotoUpload } from './PhotoUpload';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { CVStyles } from '@/types/cv';
import { Input } from '@/components/ui/input';

interface PhotoConfigProps {
  photo?: string;
  styles: CVStyles;
  onPhotoChange: (photo: string | undefined) => void;
  onStylesChange: (styles: Partial<CVStyles>) => void;
}

export function PhotoConfig({ photo, styles, onPhotoChange, onStylesChange }: PhotoConfigProps) {
  const hasPhoto = !!photo;
  
  return (
    <div className="space-y-6">
      <div>
        <Label className="text-base font-medium">Foto de Perfil</Label>
        <p className="text-sm text-muted-foreground">
          {hasPhoto 
            ? "Personaliza la apariencia de tu foto en el CV."
            : "Sube una foto para tu CV. Las opciones de personalización aparecerán después."}
        </p>
      </div>
      
      <div className="flex justify-center py-4">
        <PhotoUpload
          value={photo}
          onChange={onPhotoChange}
        />
      </div>
      
      {hasPhoto && (
        <>
          <Separator />
          
          <div className="space-y-6">
            <Label className="text-base font-medium">Personalización</Label>
            
            <div className="space-y-2">
              <Label className="text-sm">Tamaño</Label>
              <div className="grid grid-cols-4 gap-2">
                {(['small', 'medium', 'large', 'custom'] as const).map((size) => (
                  <button
                    key={size}
                    onClick={() => onStylesChange({ photoSize: size })}
                    className={`py-2 px-3 rounded-md border text-sm capitalize transition-all ${
                      styles.photoSize === size
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    {size === 'small' ? 'Pequeño' : size === 'medium' ? 'Mediano' : size === 'large' ? 'Grande' : 'Personalizado'}
                  </button>
                ))}
              </div>
            </div>
            
            {styles.photoSize === 'custom' && (
              <div className="space-y-3 p-3 bg-muted/50 rounded-lg">
                <Label className="text-sm font-medium">Dimensiones personalizadas (px)</Label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Ancho</Label>
                    <Input
                      type="number"
                      value={styles.photoCustomWidth || 120}
                      onChange={(e) => onStylesChange({ photoCustomWidth: parseInt(e.target.value) || 120 })}
                      min={50}
                      max={400}
                      className="h-8"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Alto</Label>
                    <Input
                      type="number"
                      value={styles.photoCustomHeight || 120}
                      onChange={(e) => onStylesChange({ photoCustomHeight: parseInt(e.target.value) || 120 })}
                      min={50}
                      max={400}
                      className="h-8"
                    />
                  </div>
                </div>
              </div>
            )}
            
            <div className="space-y-2">
              <Label className="text-sm">Modo de ajuste</Label>
              <div className="grid grid-cols-3 gap-2">
                {(['cover', 'contain', 'none'] as const).map((fit) => (
                  <button
                    key={fit}
                    onClick={() => onStylesChange({ photoObjectFit: fit })}
                    className={`py-2 px-2 rounded-md border text-xs capitalize transition-all ${
                      (styles.photoObjectFit || 'cover') === fit
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    {fit === 'cover' ? 'Recortar' : fit === 'contain' ? 'Completa' : 'Original'}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm">Forma</Label>
              <div className="grid grid-cols-3 gap-2">
                {(['circle', 'rounded', 'square'] as const).map((shape) => (
                  <button
                    key={shape}
                    onClick={() => onStylesChange({ photoShape: shape })}
                    className={`py-2 px-3 rounded-md border text-sm capitalize transition-all ${
                      styles.photoShape === shape
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    {shape === 'circle' ? 'Círculo' : shape === 'rounded' ? 'Redondeado' : 'Cuadrado'}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm">Borde</Label>
              <div className="grid grid-cols-4 gap-2">
                {(['none', 'thin', 'medium', 'thick'] as const).map((border) => (
                  <button
                    key={border}
                    onClick={() => onStylesChange({ photoBorder: border })}
                    className={`py-2 px-3 rounded-md border text-sm capitalize transition-all ${
                      styles.photoBorder === border
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    {border === 'none' ? 'Ninguno' : border === 'thin' ? 'Fino' : border === 'medium' ? 'Medio' : 'Grueso'}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm">Color del Borde</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={styles.photoBorderColor || '#e5e7eb'}
                  onChange={(e) => onStylesChange({ photoBorderColor: e.target.value })}
                  className="w-12 h-10 rounded cursor-pointer"
                />
                <Input
                  value={styles.photoBorderColor || '#e5e7eb'}
                  onChange={(e) => onStylesChange({ photoBorderColor: e.target.value })}
                  placeholder="#e5e7eb"
                  className="flex-1"
                />
              </div>
            </div>
            
            {styles.photoShape === 'rounded' && (
              <div className="space-y-2">
                <Label className="text-sm">Radio de Esquinas</Label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min={0}
                    max={50}
                    value={styles.photoBorderRadius || 8}
                    onChange={(e) => onStylesChange({ photoBorderRadius: parseInt(e.target.value) })}
                    className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-sm text-muted-foreground w-12">
                    {styles.photoBorderRadius || 8}px
                  </span>
                </div>
              </div>
            )}
            
            <div className="space-y-2">
              <Label className="text-sm">Posición</Label>
              <div className="grid grid-cols-3 gap-2">
                {(['left', 'center', 'right'] as const).map((position) => (
                  <button
                    key={position}
                    onClick={() => onStylesChange({ photoPosition: position })}
                    className={`py-2 px-3 rounded-md border text-sm capitalize transition-all ${
                      (styles.photoPosition || 'center') === position
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    {position === 'left' ? 'Izquierda' : position === 'center' ? 'Centro' : 'Derecha'}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm">Color de Fondo</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={styles.photoBackgroundColor || '#ffffff'}
                  onChange={(e) => onStylesChange({ photoBackgroundColor: e.target.value })}
                  className="w-12 h-10 rounded cursor-pointer"
                />
                <Input
                  value={styles.photoBackgroundColor || '#ffffff'}
                  onChange={(e) => onStylesChange({ photoBackgroundColor: e.target.value })}
                  placeholder="#ffffff"
                  className="flex-1"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm">Filtro</Label>
              <div className="grid grid-cols-2 gap-2">
                {(['none', 'grayscale', 'sepia', 'brightness'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => onStylesChange({ photoFilter: filter })}
                    className={`py-2 px-3 rounded-md border text-sm capitalize transition-all ${
                      (styles.photoFilter || 'none') === filter
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    {filter === 'none' ? 'Normal' : filter === 'grayscale' ? 'Escala de Grises' : filter === 'sepia' ? 'Sepia' : 'Brillante'}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <Label className="text-sm">Sombra</Label>
              <button
                onClick={() => onStylesChange({ photoShadow: !styles.photoShadow })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  styles.photoShadow ? 'bg-primary' : 'bg-input'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    styles.photoShadow ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
