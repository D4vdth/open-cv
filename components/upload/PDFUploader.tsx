'use client';

import { useState, useEffect } from 'react';
import { Upload, FileText, X, Loader2, Type, AlertTriangle, CheckCircle, Info, Zap, Layers, Cpu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAppStore, createEmptyCV } from '@/hooks/useAppStore';
import { createOllamaClient } from '@/lib/ollama-client';
import { ProcessingMode } from '@/types/cv';
import { useRouter } from 'next/navigation';
import { estimateTokens, formatTokenCount, getModelInfo, getModelRecommendation } from '@/lib/tokens';
import { determineStrategy, ProcessingStrategy } from '@/lib/processing-strategies';

export function PDFUploader() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [manualText, setManualText] = useState('');
  const [mode, setMode] = useState<ProcessingMode>('recreate');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string>('');
  const [currentChunk, setCurrentChunk] = useState<number>(0);
  const [totalChunks, setTotalChunks] = useState<number>(0);
  const [inputMethod, setInputMethod] = useState<'file' | 'text'>('file');
  const [extractedText, setExtractedText] = useState('');
  const [selectedStrategy, setSelectedStrategy] = useState<ProcessingStrategy | null>(null);
  
  const ollamaConfig = useAppStore((s) => s.ollamaConfig);
  const setCurrentCV = useAppStore((s) => s.setCurrentCV);
  const addVersion = useAppStore((s) => s.addVersion);
  const saveCV = useAppStore((s) => s.saveCV);
  const router = useRouter();

  // Calculate tokens
  const currentText = inputMethod === 'file' ? extractedText : manualText;
  const textTokens = estimateTokens(currentText);
  const modelInfo = getModelInfo(ollamaConfig.model);
  const tokenRecommendation = getModelRecommendation(currentText.length);

  // Auto-detect strategy when text changes
  useEffect(() => {
    if (currentText.length > 100) {
      const strategy = determineStrategy(currentText.length, ollamaConfig.model);
      setSelectedStrategy(strategy);
    } else {
      setSelectedStrategy(null);
    }
  }, [currentText, ollamaConfig.model]);

  const handleFileSelect = (file: File) => {
    setError(null);
    if (file.type !== 'application/pdf') {
      setError('El archivo debe ser un PDF');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('El archivo no debe superar los 5MB');
      return;
    }
    setSelectedFile(file);
    extractTextFromPDF(file);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const extractTextFromPDF = async (file: File) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      
      let text = '';
      const decoder = new TextDecoder('utf-8');
      const pdfString = decoder.decode(uint8Array);
      
      const textMatches = pdfString.match(/\(([^)]+)\)/g);
      if (textMatches) {
        text = textMatches
          .map(match => match.slice(1, -1))
          .join(' ')
          .replace(/\\n/g, '\n')
          .replace(/\\t/g, '\t')
          .replace(/\\\\/g, '\\');
      }
      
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
      
      setExtractedText(text);
    } catch (err: any) {
      setError('No se pudo extraer texto del PDF. Intenta copiar y pegar el texto manualmente.');
    }
  };

  const processCV = async () => {
    let textToProcess = '';
    
    if (inputMethod === 'file') {
      if (!selectedFile || !extractedText) {
        setError('Por favor selecciona un archivo PDF válido');
        return;
      }
      textToProcess = extractedText;
    } else {
      if (!manualText.trim() || manualText.trim().length < 100) {
        setError('Por favor ingresa al menos 100 caracteres de texto');
        return;
      }
      textToProcess = manualText;
    }

    setIsProcessing(true);
    setError(null);
    setProgress('Iniciando procesamiento...');

    try {
      const ollamaClient = createOllamaClient(ollamaConfig);
      
      const isConnected = await ollamaClient.checkConnection();
      if (!isConnected) {
        throw new Error('No se pudo conectar con Ollama. Verifica que esté ejecutándose.');
      }
      
      // Progress callback para chunks
      const onProgress = (message: string) => {
        setProgress(message);
        // Extraer número de chunk si está en el mensaje
        const chunkMatch = message.match(/parte (\d+) de (\d+)/);
        if (chunkMatch) {
          setCurrentChunk(parseInt(chunkMatch[1]));
          setTotalChunks(parseInt(chunkMatch[2]));
        }
      };
      
      const { data: cvData, strategy } = await ollamaClient.generateCVFromText(
        textToProcess,
        undefined,
        onProgress
      );
      
      const newCV = createEmptyCV();
      newCV.title = `CV - ${cvData.personalInfo.fullName || 'Sin nombre'}`;
      newCV.data = cvData;
      
      setCurrentCV(newCV);
      saveCV(newCV);
      
      addVersion({
        cvId: newCV.id,
        data: cvData,
        template: newCV.template,
        styles: newCV.styles,
        description: `Procesado con ${strategy.name}`,
      });
      
      router.push('/editor');
    } catch (err: any) {
      console.error('Processing error:', err);
      setError(err.message || 'Error al procesar el CV');
    } finally {
      setIsProcessing(false);
      setProgress('');
      setCurrentChunk(0);
      setTotalChunks(0);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setExtractedText('');
    setSelectedStrategy(null);
    setError(null);
    setProgress('');
  };

  return (
    <div className="space-y-6">
      {/* Strategy Detection Card */}
      {selectedStrategy && (
        <Card className={`border-l-4 ${
          selectedStrategy.type === 'full' ? 'border-l-green-500 bg-green-50/50' :
          selectedStrategy.type === 'chunked' ? 'border-l-blue-500 bg-blue-50/50' :
          selectedStrategy.type === 'hybrid' ? 'border-l-amber-500 bg-amber-50/50' :
          'border-l-red-500 bg-red-50/50'
        }`}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  {selectedStrategy.type === 'full' && <Zap className="w-4 h-4 text-green-600" />}
                  {selectedStrategy.type === 'chunked' && <Layers className="w-4 h-4 text-blue-600" />}
                  {selectedStrategy.type === 'hybrid' && <Cpu className="w-4 h-4 text-amber-600" />}
                  <span className="font-medium text-sm">{selectedStrategy.name}</span>
                  <Badge 
                    variant={selectedStrategy.quality === 'high' ? 'default' : 
                            selectedStrategy.quality === 'medium' ? 'secondary' : 'outline'}
                    className="text-xs"
                  >
                    {selectedStrategy.quality === 'high' ? 'Alta calidad' : 
                     selectedStrategy.quality === 'medium' ? 'Calidad media' : 'Básico'}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mb-2">{selectedStrategy.description}</p>
                <p className="text-xs">{selectedStrategy.reason}</p>
                
                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                  <span>Tokens estimados: {formatTokenCount(selectedStrategy.estimatedTokens)}</span>
                  {selectedStrategy.chunks > 1 && (
                    <span>Partes: {selectedStrategy.chunks}</span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Token Counter */}
      {currentText && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-primary" />
                <span className="font-medium text-sm">Análisis del CV</span>
              </div>
              <Badge variant={textTokens > (modelInfo?.contextWindow || 4092) * 0.8 ? 'destructive' : 'default'}>
                {formatTokenCount(textTokens)} tokens
              </Badge>
            </div>
            
            {tokenRecommendation.warning && (
              <Alert variant="destructive" className="mt-2">
                <AlertTriangle className="w-4 h-4" />
                <AlertDescription className="text-xs">
                  {tokenRecommendation.message}
                  <br />
                  <strong>Modelos recomendados:</strong> {tokenRecommendation.suitable.slice(0, 3).map(m => m.name).join(', ')}
                </AlertDescription>
              </Alert>
            )}

            {!tokenRecommendation.warning && modelInfo?.contextWindow && modelInfo.contextWindow <= 4096 && (
              <Alert className="mt-2 border-amber-500/50 bg-amber-500/10">
                <Cpu className="w-4 h-4 text-amber-600" />
                <AlertDescription className="text-xs text-amber-700">
                  Modelo pequeño detectado ({formatTokenCount(modelInfo.contextWindow)} tokens). 
                  Se activará procesamiento optimizado automáticamente.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Input Method Selection */}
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
              disabled={isProcessing}
            />
            
            <div className="flex flex-col items-center text-center">
              {selectedFile ? (
                <>
                  <FileText className="w-12 h-12 text-primary mb-4" />
                  <p className="font-medium mb-1">{selectedFile.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                  {extractedText && (
                    <p className="text-xs text-green-600 mt-2">
                      <CheckCircle className="w-3 h-3 inline mr-1" />
                      Texto extraído: {formatTokenCount(estimateTokens(extractedText))} tokens
                    </p>
                  )}
                  <button
                    onClick={clearFile}
                    className="mt-4 p-2 rounded-full hover:bg-muted transition-colors"
                    disabled={isProcessing}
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
              Mínimo 100 caracteres recomendados
            </p>
            {manualText && (
              <p className="text-xs text-muted-foreground">
                {formatTokenCount(estimateTokens(manualText))} tokens estimados
              </p>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Processing Mode */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card 
          className={`cursor-pointer transition-all ${mode === 'recreate' ? 'ring-2 ring-primary' : 'hover:border-primary/50'}`}
          onClick={() => setMode('recreate')}
        >
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <h3 className="font-semibold mb-1">Recrear con IA</h3>
                <p className="text-sm text-muted-foreground">
                  La IA reestructura y mejora todo el contenido.
                </p>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 ${mode === 'recreate' ? 'bg-primary border-primary' : 'border-muted'}`}>
                {mode === 'recreate' && <div className="w-full h-full flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className={`cursor-pointer transition-all ${mode === 'maintain' ? 'ring-2 ring-primary' : 'hover:border-primary/50'}`}
          onClick={() => setMode('maintain')}
        >
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <h3 className="font-semibold mb-1">Mantener Estructura</h3>
                <p className="text-sm text-muted-foreground">
                  Conserva la organización original.
                </p>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 ${mode === 'maintain' ? 'bg-primary border-primary' : 'border-muted'}`}>
                {mode === 'maintain' && <div className="w-full h-full flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Error Message */}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="w-4 h-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Progress with Chunk Indicator */}
      {isProcessing && (
        <div className="space-y-2">
          <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <div className="flex-1">
              <span className="text-sm">{progress}</span>
              {totalChunks > 0 && (
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(currentChunk / totalChunks) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Parte {currentChunk} de {totalChunks}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Action Button */}
      <Button
        className="w-full"
        size="lg"
        onClick={processCV}
        disabled={
          isProcessing || 
          (inputMethod === 'file' && !selectedFile) ||
          (inputMethod === 'text' && manualText.trim().length < 50)
        }
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Procesando...
          </>
        ) : (
          <>
            <Upload className="w-4 h-4 mr-2" />
            {selectedStrategy?.type === 'full' ? 'Procesar CV' : 
             selectedStrategy?.type === 'chunked' ? 'Procesar en Partes' :
             selectedStrategy?.type === 'hybrid' ? 'Procesar (Optimizado)' :
             'Procesar CV'}
          </>
        )}
      </Button>
    </div>
  );
}
