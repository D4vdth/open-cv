'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Brain, 
  ArrowLeft, 
  Check, 
  AlertCircle, 
  Loader2, 
  Sparkles,
  TrendingUp,
  Clock,
  Zap,
  Trash2,
  RefreshCw,
  AlertTriangle,
  BarChart3,
  Activity,
  Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';

import { ScrollArea } from '@/components/ui/scroll-area';
import { useAppStore } from '@/hooks/useAppStore';
import { createOllamaClient } from '@/lib/ollama-client';
import { estimateTokens, formatTokenCount } from '@/lib/tokens';

export default function SettingsPage() {
  const router = useRouter();
  const ollamaConfig = useAppStore((s) => s.ollamaConfig);
  const updateOllamaConfig = useAppStore((s) => s.updateOllamaConfig);
  const iaMetrics = useAppStore((s) => s.iaMetrics);
  const iaHistorial = useAppStore((s) => s.iaHistorial);
  const clearIAHistorial = useAppStore((s) => s.clearIAHistorial);
  const resetIAMetrics = useAppStore((s) => s.resetIAMetrics);

  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [localConfig, setLocalConfig] = useState(ollamaConfig);
  const [hasChanges, setHasChanges] = useState(false);

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);

    try {
      const client = createOllamaClient(localConfig);
      const isConnected = await client.checkConnection();
      
      if (isConnected) {
        const models = await client.getModels();
        const modelExists = models.some(m => m.includes(localConfig.model));
        
        if (modelExists) {
          setTestResult({ 
            success: true, 
            message: `Conexión exitosa. Modelo "${localConfig.model}" disponible.` 
          });
        } else {
          setTestResult({ 
            success: false, 
            message: `Conectado, pero el modelo "${localConfig.model}" no está instalado. Modelos disponibles: ${models.slice(0, 5).join(', ')}${models.length > 5 ? '...' : ''}` 
          });
        }
      } else {
        setTestResult({ 
          success: false, 
          message: 'No se pudo conectar con Ollama. Verifica que esté ejecutándose en la URL indicada.' 
        });
      }
    } catch (error: any) {
      setTestResult({ 
        success: false, 
        message: error.message || 'Error al probar la conexión' 
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = () => {
    updateOllamaConfig(localConfig);
    setHasChanges(false);
  };

  const handleChange = (updates: Partial<typeof localConfig>) => {
    setLocalConfig(prev => ({ ...prev, ...updates }));
    setHasChanges(true);
    setTestResult(null);
  };

  const getSectionColor = (section: string) => {
    const colors: Record<string, string> = {
      personal: 'bg-blue-500',
      experience: 'bg-green-500',
      education: 'bg-purple-500',
      skills: 'bg-amber-500',
      projects: 'bg-pink-500',
    };
    return colors[section] || 'bg-gray-500';
  };

  const getSectionName = (section: string) => {
    const names: Record<string, string> = {
      personal: 'Personal',
      experience: 'Experiencia',
      education: 'Educación',
      skills: 'Habilidades',
      projects: 'Proyectos',
    };
    return names[section] || section;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.push('/')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Settings className="w-6 h-6" />
              <h1 className="text-xl font-bold">Configuración</h1>
            </div>
          </div>
          {hasChanges && (
            <Button onClick={handleSave}>
              <Check className="w-4 h-4 mr-2" />
              Guardar cambios
            </Button>
          )}
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* IA Configuration */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5" />
                  Configuración de IA
                </CardTitle>
                <CardDescription>
                  Configura Ollama para usar mejoras inteligentes en tu CV
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Enable/Disable IA */}
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${localConfig.enabled ? 'bg-green-100' : 'bg-gray-100'}`}>
                      <Sparkles className={`w-5 h-5 ${localConfig.enabled ? 'text-green-600' : 'text-gray-500'}`} />
                    </div>
                    <div>
                      <p className="font-medium">Activar asistente de IA</p>
                      <p className="text-sm text-muted-foreground">
                        {localConfig.enabled 
                          ? 'La IA está activada y lista para usar' 
                          : 'Activa la IA para mejorar secciones de tu CV'}
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={localConfig.enabled}
                    onChange={(e) => handleChange({ enabled: e.target.checked })}
                    className="w-5 h-5"
                  />
                </div>

                {localConfig.enabled && (
                  <>
                    <Separator />

                    {/* Connection Settings */}
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>URL de Ollama</Label>
                          <Input
                            value={localConfig.url}
                            onChange={(e) => handleChange({ url: e.target.value })}
                            placeholder="http://localhost:11434"
                          />
                          <p className="text-xs text-muted-foreground">
                            URL donde se ejecuta Ollama (por defecto: localhost:11434)
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label>Modelo</Label>
                          <Input
                            value={localConfig.model}
                            onChange={(e) => handleChange({ model: e.target.value })}
                            placeholder="llama3.2"
                          />
                          <p className="text-xs text-muted-foreground">
                            Modelo instalado en Ollama
                          </p>
                        </div>
                      </div>

                      {/* Temperature */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>Temperatura (Creatividad)</Label>
                          <Badge variant="secondary">{localConfig.temperature}</Badge>
                        </div>
                        <Slider
                          value={[localConfig.temperature]}
                          onValueChange={([value]) => handleChange({ temperature: value })}
                          min={0}
                          max={1}
                          step={0.1}
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Preciso (0.0)</span>
                          <span>Balanceado (0.5)</span>
                          <span>Creativo (1.0)</span>
                        </div>
                      </div>

                      {/* Max Tokens */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>Límite de tokens por solicitud</Label>
                          <Badge variant="secondary">{localConfig.maxTokensPerRequest}</Badge>
                        </div>
                        <Slider
                          value={[localConfig.maxTokensPerRequest]}
                          onValueChange={([value]) => handleChange({ maxTokensPerRequest: value })}
                          min={512}
                          max={8192}
                          step={256}
                        />
                        <p className="text-xs text-muted-foreground">
                          Máximo de tokens permitidos por mejora. Reduce este valor si experimentas errores.
                        </p>
                      </div>
                    </div>

                    {/* Test Connection */}
                    <div className="flex gap-3">
                      <Button 
                        variant="outline" 
                        onClick={handleTestConnection}
                        disabled={isTesting}
                      >
                        {isTesting ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Probando...
                          </>
                        ) : (
                          <>
                            <Zap className="w-4 h-4 mr-2" />
                            Probar conexión
                          </>
                        )}
                      </Button>
                    </div>

                    {testResult && (
                      <Alert variant={testResult.success ? 'default' : 'destructive'}>
                        {testResult.success ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <AlertCircle className="w-4 h-4" />
                        )}
                        <AlertDescription>{testResult.message}</AlertDescription>
                      </Alert>
                    )}
                  </>
                )}
              </CardContent>
            </Card>

            {/* Metrics Overview */}
            {iaMetrics.totalCalls > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Métricas de Uso
                  </CardTitle>
                  <CardDescription>
                    Estadísticas de uso del asistente de IA
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card className="bg-muted/50">
                      <CardContent className="p-4">
                        <p className="text-xs text-muted-foreground mb-1">Total de llamadas</p>
                        <p className="text-2xl font-bold">{iaMetrics.totalCalls}</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-muted/50">
                      <CardContent className="p-4">
                        <p className="text-xs text-muted-foreground mb-1">Tokens usados</p>
                        <p className="text-2xl font-bold">{formatTokenCount(iaMetrics.totalInputTokens + iaMetrics.totalOutputTokens)}</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-muted/50">
                      <CardContent className="p-4">
                        <p className="text-xs text-muted-foreground mb-1">Tiempo promedio</p>
                        <p className="text-2xl font-bold">{(iaMetrics.averageResponseTime / 1000).toFixed(1)}s</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-muted/50">
                      <CardContent className="p-4">
                        <p className="text-xs text-muted-foreground mb-1">Última llamada</p>
                        <p className="text-sm font-medium">
                          {iaMetrics.lastCall 
                            ? new Date(iaMetrics.lastCall).toLocaleDateString() 
                            : 'Nunca'}
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Calls by Section */}
                  <div>
                    <h4 className="text-sm font-medium mb-3">Llamadas por sección</h4>
                    <div className="space-y-2">
                      {Object.entries(iaMetrics.callsBySection).map(([section, count]) => (
                        <div key={section} className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${getSectionColor(section)}`} />
                          <span className="text-sm flex-1">{getSectionName(section)}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${getSectionColor(section)}`}
                                style={{ 
                                  width: `${Math.max((count / Math.max(...Object.values(iaMetrics.callsBySection))) * 100, 5)}%` 
                                }}
                              />
                            </div>
                            <span className="text-sm font-medium w-8 text-right">{count}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Token Usage */}
                  <div>
                    <h4 className="text-sm font-medium mb-3">Uso de tokens</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-3 p-3 border rounded-lg">
                        <TrendingUp className="w-5 h-5 text-blue-500" />
                        <div>
                          <p className="text-xs text-muted-foreground">Input</p>
                          <p className="font-medium">{formatTokenCount(iaMetrics.totalInputTokens)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 border rounded-lg">
                        <Activity className="w-5 h-5 text-green-500" />
                        <div>
                          <p className="text-xs text-muted-foreground">Output</p>
                          <p className="font-medium">{formatTokenCount(iaMetrics.totalOutputTokens)}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={resetIAMetrics}
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Reiniciar métricas
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Help Card */}
            <Card className="border-dashed">
              <CardHeader>
                <CardTitle className="text-base">¿Cómo configurar Ollama?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <ol className="space-y-2 list-decimal list-inside text-muted-foreground">
                  <li>Descarga Ollama desde <a href="https://ollama.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">ollama.com</a></li>
                  <li>Instálalo y ejecútalo</li>
                  <li>Abre una terminal y ejecuta: <code className="bg-muted px-1 rounded">ollama pull llama3.2</code></li>
                  <li>Espera a que se descargue el modelo</li>
                  <li>¡Listo! La IA está configurada</li>
                </ol>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            {iaHistorial.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Actividad reciente
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64">
                    <div className="space-y-3">
                      {iaHistorial.slice(0, 20).map((item) => (
                        <div key={item.id} className="flex items-start gap-3 text-sm">
                          <div className={`w-2 h-2 rounded-full mt-1.5 ${getSectionColor(item.section)}`} />
                          <div className="flex-1">
                            <p className="font-medium">{getSectionName(item.section)}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(item.timestamp).toLocaleString()} • {item.inputTokens + item.outputTokens} tokens
                            </p>
                          </div>
                          <Badge 
                            variant={item.accepted ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {item.accepted ? 'Aceptado' : 'Rechazado'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="w-full mt-4"
                    onClick={clearIAHistorial}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Limpiar historial
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Token Limit Warning */}
            <Alert className="border-amber-500/50 bg-amber-500/10">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <AlertDescription className="text-amber-700 text-sm">
                Recuerda que cada mejora con IA consume tokens. Si experimentas errores, 
                reduce el límite de tokens en la configuración.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </div>
    </div>
  );
}
