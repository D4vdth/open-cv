'use client';

import { useState, useCallback } from 'react';
import { Upload, FileText, X, Loader2, AlertCircle, CheckCircle, Type } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAppStore } from '@/hooks/useAppStore';
import { CVData } from '@/types/cv';

// Simple regex-based extraction without heavy dependencies
function extractDataFromText(text: string): Partial<CVData> {
  const data: Partial<CVData> = {
    personalInfo: {
      fullName: '',
      email: '',
      phone: '',
      location: '',
      summary: '',
    },
    experience: [],
    education: [],
    skills: [],
    projects: [],
  };

  // Extract email
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  if (emailMatch && data.personalInfo) {
    data.personalInfo.email = emailMatch[0];
  }

  // Extract phone
  const phoneMatch = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  if (phoneMatch && data.personalInfo) {
    data.personalInfo.phone = phoneMatch[0];
  }

  // Extract name (first line or capitalized words at start)
  const lines = text.split('\n').filter(line => line.trim());
  if (lines.length > 0 && data.personalInfo) {
    const firstLine = lines[0].trim();
    if (firstLine.length < 50 && firstLine.split(' ').length <= 4) {
      data.personalInfo.fullName = firstLine;
    }
  }

  // Extract summary (paragraph after name, before experience)
  const summaryMatch = text.match(/(?:resumen|perfil|objetivo|about me)[\s:]*([^\n]+(?:\n[^\n]+){0,5})/i);
  if (summaryMatch && data.personalInfo) {
    data.personalInfo.summary = summaryMatch[1].trim();
  }

  // Extract experience sections
  const expSection = text.match(/(?:experiencia|experience|trabajo|employment)[\s\S]*?(?:(?:educaci[oó]n|education|estudios|skills|habilidades)|$)/i);
  if (expSection) {
    const expLines = expSection[0].split('\n').filter(line => line.trim());
    // Simple extraction - look for company/position patterns
    for (let i = 0; i < expLines.length; i++) {
      const line = expLines[i];
      if (line.length > 10 && line.length < 100) {
        // Try to find company and position
        const companyMatch = line.match(/^([A-Z][\w\s&]+(?:Inc\.?|LLC|Corp\.?|Ltd\.?)?)$/);
        if (companyMatch && data.experience) {
          data.experience.push({
            id: crypto.randomUUID(),
            company: companyMatch[1],
            position: expLines[i + 1]?.trim() || 'Posición',
            startDate: '',
            endDate: '',
            current: false,
            description: '',
            achievements: [],
          });
        }
      }
    }
  }

  // Extract education
  const eduSection = text.match(/(?:educaci[oó]n|education|estudios|acad[eé]mico)[\s\S]*?(?:(?:experiencia|experience|skills|habilidades)|$)/i);
  if (eduSection) {
    const eduLines = eduSection[0].split('\n').filter(line => line.trim());
    for (let i = 0; i < eduLines.length; i++) {
      const line = eduLines[i];
      if (line.includes('Universidad') || line.includes('University') || line.includes('Instituto') || line.includes('College')) {
        if (data.education) {
          data.education.push({
            id: crypto.randomUUID(),
            institution: line.trim(),
            degree: eduLines[i + 1]?.trim() || 'Título',
            field: eduLines[i + 2]?.trim() || '',
            startDate: '',
            endDate: '',
            current: false,
          });
        }
      }
    }
  }

  // Extract skills
  const skillsMatch = text.match(/(?:habilidades|skills|competencias|technologies)[\s:]*([^\n]+(?:\n[^\n]+){0,3})/i);
  if (skillsMatch && data.skills) {
    const skillsList = skillsMatch[1].split(/[,;•]/).map(s => s.trim()).filter(s => s.length > 0);
    data.skills = skillsList.slice(0, 20).map((skill, idx) => ({
      id: crypto.randomUUID(),
      name: skill,
      level: 'Intermedio' as const,
      category: idx < 5 ? 'Técnicas' : 'Blandas',
    }));
  }

  return data;
}

interface PDFUploaderSimpleProps {
  onComplete: () => void;
}

export function PDFUploaderSimple({ onComplete }: PDFUploaderSimpleProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [manualText, setManualText] = useState('');
  const [inputMethod, setInputMethod] = useState<'file' | 'text'>('file');
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  
  const setExtractedData = useAppStore((s) => s.setExtractedData);

  const extractTextFromPDF = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          const uint8Array = new Uint8Array(arrayBuffer);
          
          let text = '';
          const decoder = new TextDecoder('utf-8');
          const pdfString = decoder.decode(uint8Array);
          
          // Extract text from PDF content
          const textMatches = pdfString.match(/\(([^)]+)\)/g);
          if (textMatches) {
            text = textMatches
              .map(match => match.slice(1, -1))
              .join(' ')
              .replace(/\\n/g, '\n')
              .replace(/\\t/g, '\t')
              .replace(/\\\\/g, '\\');
          }
          
          // Try BT/ET blocks if not enough text
          if (text.length < 100) {
            const btMatches = pdfString.match(/BT\s*[\s\S]*?\s*ET/g);
            if (btMatches) {
              text = btMatches
                .map(match => {
                  const tjMatches = match.match(/\(([^)]+)\)\s*Tj|\[([^\]]+)\]\s*TJ/g);
                  if (tjMatches) {
                    return tjMatches
                      .map(m => m.match(/\(([^)]+)\)/)?.[1] || '')
                      .join(' ');
                  }
                  return '';
                })
                .join('\n');
            }
          }
          
          resolve(text);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('Error reading file'));
      reader.readAsArrayBuffer(file);
    });
  };

  const handleFileSelect = useCallback((file: File) => {
    setError(null);
    setSuccess(false);
    
    if (file.type !== 'application/pdf') {
      setError('El archivo debe ser un PDF');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('El archivo no debe superar los 5MB');
      return;
    }
    
    setSelectedFile(file);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleProcess = async () => {
    setIsExtracting(true);
    setError(null);
    
    try {
      let text = '';
      
      if (inputMethod === 'file') {
        if (!selectedFile) {
          throw new Error('Por favor selecciona un archivo PDF');
        }
        text = await extractTextFromPDF(selectedFile);
      } else {
        if (!manualText.trim() || manualText.trim().length < 50) {
          throw new Error('Por favor ingresa al menos 50 caracteres');
        }
        text = manualText;
      }

      if (text.length < 100) {
        throw new Error('No se pudo extraer suficiente texto. Intenta pegar el texto manualmente.');
      }

      // Extract structured data
      const extractedData = extractDataFromText(text);
      setExtractedData(extractedData);
      
      setSuccess(true);
      setTimeout(() => {
        onComplete();
      }, 500);
    } catch (err: any) {
      setError(err.message || 'Error al procesar el archivo');
    } finally {
      setIsExtracting(false);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setError(null);
    setSuccess(false);
  };

  return (
    <div className="space-y-4">
      <Tabs value={inputMethod} onValueChange={(v) => setInputMethod(v as 'file' | 'text')}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="file">
            <Upload className="w-4 h-4 mr-2" />
            Subir PDF
          </TabsTrigger>
          <TabsTrigger value="text">
            <Type className="w-4 h-4 mr-2" />
            Pegar Texto
          </TabsTrigger>
        </TabsList>

        <TabsContent value="file" className="mt-4">
          <div
            className={`
              relative border-2 border-dashed rounded-xl p-8 transition-all
              ${selectedFile ? 'bg-muted/50' : 'hover:border-primary/50 hover:bg-muted/30'}
            `}
          >
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileInput}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={isExtracting}
            />
            
            <div className="flex flex-col items-center text-center">
              {selectedFile ? (
                <>
                  <FileText className="w-12 h-12 text-primary mb-4" />
                  <p className="font-medium mb-1">{selectedFile.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                  <button
                    onClick={clearFile}
                    className="mt-4 p-2 rounded-full hover:bg-muted transition-colors"
                    disabled={isExtracting}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <Upload className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="font-medium mb-1">
                    Arrastra tu CV aquí o haz clic para seleccionar
                  </p>
                  <p className="text-sm text-muted-foreground">
                    PDF hasta 5MB
                  </p>
                </>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="text" className="mt-4">
          <Textarea
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            placeholder="Copia y pega aquí el contenido de tu CV..."
            rows={10}
            className="resize-none"
          />
          <div className="flex justify-between items-center mt-2">
            <p className="text-xs text-muted-foreground">
              Mínimo 50 caracteres recomendados
            </p>
            {manualText && (
              <p className="text-xs text-muted-foreground">
                {manualText.length} caracteres
              </p>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-500/50 bg-green-500/10">
          <CheckCircle className="w-4 h-4 text-green-600" />
          <AlertDescription className="text-green-700">
            ¡Información extraída correctamente! Redirigiendo...
          </AlertDescription>
        </Alert>
      )}

      <Button
        className="w-full"
        size="lg"
        onClick={handleProcess}
        disabled={
          isExtracting || 
          success ||
          (inputMethod === 'file' && !selectedFile) ||
          (inputMethod === 'text' && manualText.trim().length < 50)
        }
      >
        {isExtracting ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Extrayendo información...
          </>
        ) : success ? (
          <>
            <CheckCircle className="w-4 h-4 mr-2" />
            ¡Listo!
          </>
        ) : (
          <>
            <Upload className="w-4 h-4 mr-2" />
            Extraer información
          </>
        )}
      </Button>
    </div>
  );
}
