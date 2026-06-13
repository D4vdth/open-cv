'use client';

import { CVData } from '@/types/cv';
import { CheckCircle, AlertCircle, Star, ChevronDown, ChevronUp } from 'lucide-react';
import { useState, useMemo, useCallback } from 'react';

interface CVScoreProps {
  data: CVData;
}

interface ScoreItem {
  category: string;
  score: number;
  maxScore: number;
  tips: string[];
}

export function CVScore({ data }: CVScoreProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const calculateScores = useMemo((): { items: ScoreItem[]; total: number; maxTotal: number } => {
    const items: ScoreItem[] = [];

    // Personal Info Score
    const personalTips: string[] = [];
    let personalScore = 0;
    if (data.personalInfo.fullName?.length > 3) personalScore += 10;
    else personalTips.push('Agrega tu nombre completo');
    
    if (data.personalInfo.email?.includes('@')) personalScore += 10;
    else personalTips.push('Agrega un email válido');
    
    if (data.personalInfo.phone?.length > 6) personalScore += 5;
    else personalTips.push('Agrega tu número de teléfono');
    
    if (data.personalInfo.location?.length > 3) personalScore += 5;
    else personalTips.push('Agrega tu ubicación');
    
    if (data.personalInfo.summary?.length > 50) personalScore += 20;
    else if (data.personalInfo.summary?.length > 20) {
      personalScore += 10;
      personalTips.push('Extiende tu resumen profesional (mínimo 50 caracteres)');
    } else {
      personalTips.push('Agrega un resumen profesional descriptivo');
    }
    
    if (data.personalInfo.linkedin) personalScore += 5;
    else personalTips.push('Agrega tu perfil de LinkedIn');

    items.push({
      category: 'Información Personal',
      score: personalScore,
      maxScore: 55,
      tips: personalTips
    });

    // Experience Score
    const expTips: string[] = [];
    let expScore = 0;
    if (data.experience.length > 0) {
      expScore += 10;
      const hasDetailedExp = data.experience.some(e => e.description?.length > 30);
      if (hasDetailedExp) expScore += 15;
      else expTips.push('Agrega descripciones detalladas a tus experiencias');
      
      const hasAchievements = data.experience.some(e => e.achievements?.length > 0);
      if (hasAchievements) expScore += 10;
      else expTips.push('Incluye logros cuantificables en tu experiencia');
      
      if (data.experience.length >= 3) expScore += 5;
    } else {
      expTips.push('Agrega al menos una experiencia laboral');
    }

    items.push({
      category: 'Experiencia',
      score: expScore,
      maxScore: 40,
      tips: expTips
    });

    // Education Score
    const eduTips: string[] = [];
    let eduScore = 0;
    if (data.education.length > 0) {
      eduScore += 10;
      if (data.education.some(e => e.institution && e.degree)) eduScore += 5;
      else eduTips.push('Completa la información de institución y título');
    } else {
      eduTips.push('Agrega tu formación académica');
    }

    items.push({
      category: 'Educación',
      score: eduScore,
      maxScore: 15,
      tips: eduTips
    });

    // Skills Score
    const skillTips: string[] = [];
    let skillScore = 0;
    if (data.skills.length >= 5) skillScore += 10;
    else if (data.skills.length > 0) {
      skillScore += 5;
      skillTips.push('Agrega al menos 5 habilidades relevantes');
    } else {
      skillTips.push('Incluye tus habilidades técnicas y blandas');
    }

    items.push({
      category: 'Habilidades',
      score: skillScore,
      maxScore: 10,
      tips: skillTips
    });

    // Languages Score
    const langTips: string[] = [];
    let langScore = 0;
    if (data.languages && data.languages.length > 0) {
      langScore += 5;
    } else {
      langTips.push('Agrega los idiomas que dominas');
    }

    items.push({
      category: 'Idiomas',
      score: langScore,
      maxScore: 5,
      tips: langTips
    });

    // Certifications Score
    const certScore = data.certifications && data.certifications.length > 0 ? 5 : 0;

    items.push({
      category: 'Certificaciones',
      score: certScore,
      maxScore: 5,
      tips: certScore < 5 ? ['Agrega certificaciones relevantes'] : []
    });

    const total = items.reduce((sum, item) => sum + item.score, 0);
    const maxTotal = items.reduce((sum, item) => sum + item.maxScore, 0);

    return { items, total, maxTotal };
  }, [data]);

  const { items, total, maxTotal } = calculateScores;
  const percentage = Math.round((total / maxTotal) * 100);

  const getScoreColor = useCallback((pct: number) => {
    if (pct >= 80) return 'text-green-500';
    if (pct >= 60) return 'text-yellow-500';
    return 'text-red-500';
  }, []);

  const getScoreBg = useCallback((pct: number) => {
    if (pct >= 80) return 'bg-green-500';
    if (pct >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  }, []);

  const getScoreMessage = useCallback((pct: number) => {
    if (pct >= 90) return '¡Excelente! Tu CV está muy completo';
    if (pct >= 75) return 'Muy bien, casi está listo';
    if (pct >= 60) return 'Buen progreso, faltan algunos detalles';
    if (pct >= 40) return 'Necesitas agregar más información';
    return 'Tu CV necesita trabajo, ¡comencemos!';
  }, []);

  const allTips = items.flatMap(item => item.tips);

  return (
    <div className="bg-card border rounded-lg p-3">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        aria-controls="cv-score-details"
        className="w-full flex items-center justify-between hover:bg-accent/50 p-1 rounded transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <svg className="w-10 h-10 transform -rotate-90">
              <circle
                cx="20"
                cy="20"
                r="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                className="text-muted-foreground/20"
              />
              <circle
                cx="20"
                cy="20"
                r="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeDasharray={`${percentage * 1.005} 100`}
                className={getScoreColor(percentage)}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <Star className={`w-4 h-4 ${getScoreColor(percentage)}`} />
            </div>
          </div>
          <div className="flex flex-col text-left">
            <span className="text-sm font-medium">{percentage}% Completado</span>
            <span className="text-xs text-muted-foreground">{total}/{maxTotal} puntos</span>
          </div>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>

      {isExpanded && (
        <div id="cv-score-details" className="mt-3 pt-3 border-t space-y-3 animate-in slide-in-from-top-2">
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className={`h-full ${getScoreBg(percentage)} transition-all duration-500`}
              style={{ width: `${percentage}%` }}
            />
          </div>
          
          <p className="text-sm text-muted-foreground">
            {getScoreMessage(percentage)}
          </p>

          {allTips.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Sugerencias:</p>
              {allTips.slice(0, 5).map((tip, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs">
                  <AlertCircle className="w-3 h-3 text-yellow-500 mt-0.5 flex-shrink-0" />
                  <span>{tip}</span>
                </div>
              ))}
              {allTips.length > 5 && (
                <p className="text-xs text-muted-foreground italic pl-5">
                  +{allTips.length - 5} más...
                </p>
              )}
            </div>
          )}

          {allTips.length === 0 && (
            <div className="flex items-center gap-2 text-xs text-green-600">
              <CheckCircle className="w-3 h-3" />
              <span>¡Todo se ve bien! Tu CV está completo.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
