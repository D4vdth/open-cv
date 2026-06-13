'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/hooks/useAppStore';
import { createOllamaClient } from '@/lib/ollama-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { 
  Check, 
  X, 
  RefreshCw, 
  Server, 
  Cpu, 
  Zap, 
  AlertTriangle,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Sparkles
} from 'lucide-react';
import { RECOMMENDED_MODELS, getModelInfo } from '@/lib/tokens';

export function OllamaConfig() {
  const { ollamaConfig, updateOllamaConfig } = useAppStore();
  const [localConfig, setLocalConfig] = useState(ollamaConfig);
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [models, setModels] = useState<string[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [modelStatus, setModelStatus] = useState<{ exists: boolean; message: string } | null>(null);
  const [showRecommendations, setShowRecommendations] = useState(false);

  const checkConnection = async () => {
    setIsChecking(true);
    setModelStatus(null);
    try {
      const client = createOllamaClient(localConfig);
      const connected = await client.checkConnection();
      setIsConnected(connected);
      
      if (connected) {
        const availableModels = await client.getModels();
        setModels(availableModels);
        
        // Check if current model exists
        const currentModelExists = availableModels.some(m => 
          m === localConfig.model || m.startsWith(localConfig.model + ':')
        );
        
        if (currentModelExists) {
          setModelStatus({ exists: true, message: `✓ Modelo "${localConfig.model}" disponible` });
        } else {
          setModelStatus({ 
            exists: false, 
            message: `✗ Modelo "${localConfig.model}" no encontrado. Modelos disponibles: ${availableModels.join(', ') || 'ninguno'}` 
          });
        }
      }
    } catch {
      setIsConnected(false);
      setModels([]);
      setModelStatus({ exists: false, message: 'No se pudo verificar el modelo' });
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    checkConnection();
  }, []);

  const handleSave = () => {
    updateOllamaConfig(localConfig);
  };

  const selectModel = (modelName: string) => {
    setLocalConfig({ ...localConfig, model: modelName });
    setModelStatus(null);
  };

  const currentModelInfo = getModelInfo(localConfig.model);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Server className="w-5 h-5" />
          Configuración de Ollama
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>URL de Ollama</Label>
          <div className="flex gap-2">
            <Input
              value={localConfig.url}
              onChange={(e) => setLocalConfig({ ...localConfig, url: e.target.value })}
              placeholder="http://localhost:11434"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={checkConnection}
              disabled={isChecking}
              title="Verificar conexión"
            >
              <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Por defecto: http://localhost:11434
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm">Estado:</span>
          {isConnected === null ? (
            <Badge variant="outline">Verificando...</Badge>
          ) : isConnected ? (
            <Badge className="bg-green-500">
              <Check className="w-3 h-3 mr-1" />
              Conectado
            </Badge>
          ) : (
            <Badge variant="destructive">
              <X className="w-3 h-3 mr-1" />
              Desconectado
            </Badge>
          )}
        </div>

        <div>
          <Label className="flex items-center gap-2">
            <Cpu className="w-4 h-4" />
            Modelo
          </Label>
          <Input
            value={localConfig.model}
            onChange={(e) => {
              setLocalConfig({ ...localConfig, model: e.target.value });
              setModelStatus(null);
            }}
            placeholder="gemma3:1b, llama3.2, codellama, mistral..."
            className="mt-1"
          />
          
          {modelStatus && (
            <p className={`text-xs mt-1 ${modelStatus.exists ? 'text-green-600' : 'text-amber-600'}`}>
              {modelStatus.message}
            </p>
          )}
          
          {currentModelInfo && (
            <div className="mt-2 p-3 bg-muted/50 rounded-lg border">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-sm">{currentModelInfo.name}</span>
                <div className="flex gap-1">
                  <Badge variant="secondary" className="text-xs">
                    {currentModelInfo.params}
                  </Badge>
                  <Badge 
                    variant={currentModelInfo.category === 'small' ? 'default' : 
                            currentModelInfo.category === 'medium' ? 'secondary' : 'outline'} 
                    className="text-xs"
                  >
                    {currentModelInfo.category === 'small' ? 'Pequeño' : 
                     currentModelInfo.category === 'medium' ? 'Mediano' : 'Grande'}
                  </Badge>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mb-2">{currentModelInfo.description}</p>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-muted-foreground">Contexto:</span>
                <span className="font-medium">{currentModelInfo.contextWindow.toLocaleString()} tokens</span>
                {currentModelInfo.contextWindow <= 4096 && (
                  <Badge variant="destructive" className="text-[10px]">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    Limitado
                  </Badge>
                )}
              </div>
            </div>
          )}
          
          {models.length > 0 && (
            <div className="mt-3">
              <p className="text-xs text-muted-foreground mb-2">Modelos instalados (haz clic para seleccionar):</p>
              <div className="flex flex-wrap gap-1">
                {models.map((model) => (
                  <button
                    key={model}
                    onClick={() => selectModel(model)}
                    className={`text-xs px-2 py-1 rounded border transition-colors ${
                      localConfig.model === model 
                        ? 'bg-primary text-primary-foreground border-primary' 
                        : 'bg-muted hover:bg-muted/80 border-border'
                    }`}
                  >
                    {model}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Recommendations Section */}
        <div className="border rounded-lg">
          <button
            onClick={() => setShowRecommendations(!showRecommendations)}
            className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="font-medium text-sm">Modelos Recomendados</span>
            </div>
            {showRecommendations ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          {showRecommendations && (
            <div className="p-3 border-t space-y-3">
              {RECOMMENDED_MODELS.filter(m => m.recommended).map((model) => (
                <div 
                  key={model.name} 
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    localConfig.model === model.name 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => selectModel(model.name)}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{model.name}</span>
                        <Badge variant="secondary" className="text-xs">{model.params}</Badge>
                        {model.category === 'small' && (
                          <Badge className="text-xs bg-green-500">
                            <Zap className="w-3 h-3 mr-1" />
                            Económico
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{model.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs text-muted-foreground">Contexto: {model.contextWindow.toLocaleString()} tokens</span>
                        {model.contextWindow <= 4096 && (
                          <Badge variant="outline" className="text-[10px] text-amber-600 border-amber-600">
                            4K límite
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              <div className="p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <span className="font-medium text-sm">Recomendación según tu CV</span>
                </div>
                <div className="text-xs text-muted-foreground space-y-1">
                  <p><strong>CVs cortos (1-2 páginas):</strong> gemma3:1b, phi3:mini - Perfectos y rápidos</p>
                  <p><strong>CVs estándar (2-3 páginas):</strong> gemma3:4b, llama3.2 - Balance ideal</p>
                  <p><strong>CVs largos o técnicos:</strong> mistral, codellama - Mayor capacidad</p>
                  <p className="text-amber-600 mt-2">
                    <AlertTriangle className="w-3 h-3 inline mr-1" />
                    Modelos con 4K de contexto pueden tener problemas con CVs muy largos
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div>
          <Label>Temperatura: {localConfig.temperature}</Label>
          <Slider
            value={[localConfig.temperature]}
            onValueChange={([value]) => setLocalConfig({ ...localConfig, temperature: value })}
            min={0}
            max={1}
            step={0.1}
            className="mt-2"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>Más preciso</span>
            <span>Más creativo</span>
          </div>
        </div>

        <Button onClick={handleSave} className="w-full">
          Guardar Configuración
        </Button>

        <div className="text-xs text-muted-foreground p-3 bg-muted rounded-lg space-y-1">
          <p className="font-medium mb-1">¿Necesitas ayuda?</p>
          <p>
            1. Instala Ollama desde{' '}
            <a href="https://ollama.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              ollama.com
            </a>
          </p>
          <p>2. Descarga un modelo: <code className="bg-background px-1 rounded">ollama pull gemma3:1b</code></p>
          <p>3. Verifica modelos: <code className="bg-background px-1 rounded">ollama list</code></p>
          <p>4. Asegúrate de que Ollama esté corriendo antes de usar la app</p>
        </div>
      </CardContent>
    </Card>
  );
}
