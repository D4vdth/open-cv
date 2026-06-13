import { CVData, CVStyles, Skill } from '@/types/cv';
import { formatDate, formatDateRangeWithDuration } from '@/lib/date-utils';
import { 
  getAccessibleTextColor, 
  getSecondaryTextColor, 
  isColorLight,
  getSidebarColors 
} from '@/lib/color-utils';

function separateSkillsByCategory(skills: Skill[]) {
  const technicalSkills = skills.filter(s => s.category === 'tecnica' || s.category === 'técnica' || !s.category);
  const softSkills = skills.filter(s => s.category === 'blanda');
  return { technicalSkills, softSkills };
}

export const fontFamilies = [
  { value: 'Inter', label: 'Inter (Moderno)' },
  { value: 'Roboto', label: 'Roboto (Profesional)' },
  { value: 'Merriweather', label: 'Merriweather (Elegante)' },
  { value: 'Source Sans Pro', label: 'Source Sans Pro (Limpio)' },
  { value: 'Playfair Display', label: 'Playfair Display (Clásico)' },
];

const ICONS = {
  email: '✉',
  phone: '☎',
  location: '📍',
  linkedin: 'linkedin',
  website: 'web',
  profile: '▸',
  experience: '▸',
  education: '▸',
  skills: '⚙',
  languages: '▪',
  certifications: '▪',
  projects: '▸',
};

// Font size system based on container
function getFontSizes(size: 'small' | 'normal' | 'large') {
  switch (size) {
    case 'small':
      return {
        container: '0.65rem',
        h1: '1.1rem',
        h2: '0.85rem',
        h3: '0.75rem',
        body: '0.7rem',
        small: '0.6rem',
      };
    case 'large':
      return {
        container: '1.1rem',
        h1: '1.9rem',
        h2: '1.3rem',
        h3: '1.1rem',
        body: '1rem',
        small: '0.85rem',
      };
    default:
      return {
        container: '0.85rem',
        h1: '1.5rem',
        h2: '1rem',
        h3: '0.9rem',
        body: '0.8rem',
        small: '0.7rem',
      };
  }
}

function getPhotoSize(size: 'small' | 'medium' | 'large'): string {
  switch (size) {
    case 'small':
      return 'w-16 h-16';
    case 'large':
      return 'w-32 h-32';
    default:
      return 'w-20 h-20';
  }
}

const getPhotoBorder = (border: 'none' | 'thin' | 'medium' | 'thick'): string => {
  switch (border) {
    case 'none':
      return 'border-0';
    case 'thin':
      return 'border';
    case 'thick':
      return 'border-4';
    default:
      return 'border-2';
  }
};

const getPhotoShape = (shape: 'circle' | 'square' | 'rounded'): string => {
  switch (shape) {
    case 'circle':
      return 'rounded-full';
    case 'square':
      return 'rounded-none';
    default:
      return 'rounded-lg';
  }
};

const getPhotoFilter = (filter: 'none' | 'grayscale' | 'sepia' | 'brightness' | undefined): string => {
  switch (filter) {
    case 'grayscale':
      return 'grayscale(100%)';
    case 'sepia':
      return 'sepia(100%)';
    case 'brightness':
      return 'brightness(1.2)';
    default:
      return 'none';
  }
};

function PhotoWithConfig({ 
  photo, 
  fullName, 
  styles,
  size = 'medium'
}: { 
  photo: string; 
  fullName: string; 
  styles: CVStyles;
  size?: 'small' | 'medium' | 'large';
}) {
  const sizeMap = { small: 'w-16 h-16', medium: 'w-20 h-20', large: 'w-24 h-24' };
  const sizeClass = styles.photoSize === 'custom' ? '' : sizeMap[size];
  const borderClass = getPhotoBorder(styles.photoBorder);
  const shapeClass = getPhotoShape(styles.photoShape);
  const filter = getPhotoFilter(styles.photoFilter);
  const position = styles.photoPosition || 'center';
  const bgColor = styles.photoBackgroundColor || '#ffffff';
  const borderColor = styles.photoBorderColor || `${styles.primaryColor}30`;
  const borderRadius = styles.photoShape === 'rounded' ? `${styles.photoBorderRadius || 8}px` : undefined;
  const objectFit = styles.photoObjectFit || 'cover';
  
  const positionClass = position === 'left' ? 'mr-auto' : position === 'right' ? 'ml-auto' : 'mx-auto';
  const shadowClass = styles.photoShadow ? 'shadow-lg' : '';
  
  const customWidth = styles.photoSize === 'custom' ? (styles.photoCustomWidth || 120) : undefined;
  const customHeight = styles.photoSize === 'custom' ? (styles.photoCustomHeight || 120) : undefined;
  
  return (
    <div 
      className={`${sizeClass} ${positionClass} flex-shrink-0 overflow-hidden ${shadowClass}`}
      style={{ 
        width: customWidth ? `${customWidth}px` : undefined,
        height: customHeight ? `${customHeight}px` : undefined,
        backgroundColor: bgColor,
        borderRadius: borderRadius || (shapeClass === 'rounded-full' ? '9999px' : shapeClass === 'rounded-lg' ? '0.5rem' : '0'),
        border: styles.photoBorder !== 'none' ? `2px solid ${borderColor}` : undefined,
      }}
    >
      <img
        src={photo}
        alt={fullName}
        className="w-full h-full"
        style={{ filter, objectFit }}
      />
    </div>
  );
}

const getSpacingClass = (spacing: 'compact' | 'normal' | 'spacious') => {
  switch (spacing) {
    case 'compact':
      return 'space-y-2';
    case 'spacious':
      return 'space-y-6';
    default:
      return 'space-y-4';
  }
};

const getSectionSpacing = (spacing: 'compact' | 'normal' | 'spacious') => {
  switch (spacing) {
    case 'compact':
      return 'mb-3';
    case 'spacious':
      return 'mb-8';
    default:
      return 'mb-5';
  }
};

// Skill progress bar component
function SkillBar({ name, level }: { name: string; level: string }) {
  const levelWidths: Record<string, string> = {
    'Básico': 'w-1/4',
    'Intermedio': 'w-1/2',
    'Avanzado': 'w-3/4',
    'Experto': 'w-full'
  };
  
  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1">
        <span className="font-medium" style={{ color: '#374151' }}>{name}</span>
        <span style={{ color: '#6b7280' }}>{level}</span>
      </div>
      <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className="h-full rounded-full" 
          style={{ width: levelWidths[level] || 'w-1/2' }}
        />
      </div>
    </div>
  );
}

interface TemplateProps {
  data: CVData;
  styles: CVStyles;
}

// Helper to create text style based on fontSize setting
function useTextStyles(fontSize: 'small' | 'normal' | 'large') {
  const sizes = getFontSizes(fontSize);
  return {
    container: { fontSize: sizes.container },
    h1: { fontSize: sizes.h1 },
    h2: { fontSize: sizes.h2 },
    h3: { fontSize: sizes.h3 },
    body: { fontSize: sizes.body },
    small: { fontSize: sizes.small },
    label: { fontSize: sizes.small, color: '#6b7280' },
  };
}

// Modern Template
export function ModernTemplate({ data, styles }: TemplateProps) {
  const { personalInfo, experience, education, skills, projects, languages, certifications } = data;
  const textStyles = useTextStyles(styles.fontSize);
  const spacingClass = getSpacingClass(styles.spacing);
  const sectionSpacing = getSectionSpacing(styles.spacing);

  return (
    <div className="bg-white p-8" style={{ fontFamily: styles.fontFamily, ...textStyles.container }}>
      {/* Header */}
      <div className={`${sectionSpacing} border-b-3 pb-4`} style={{ borderColor: styles.primaryColor, borderBottomWidth: '3px' }}>
        <div className="flex items-start gap-4">
          {personalInfo.photo && (
            <PhotoWithConfig photo={personalInfo.photo} fullName={personalInfo.fullName} styles={styles} size="small" />
          )}
          <div className="flex-1">
            <h1 style={{ color: styles.primaryColor, fontWeight: 700, ...textStyles.h1 }}>
              {personalInfo.fullName}
            </h1>
            <div className="flex flex-wrap gap-2" style={textStyles.label}>
              {personalInfo.email && <span>{personalInfo.email}</span>}
              {personalInfo.phone && <span>• {personalInfo.phone}</span>}
              {personalInfo.location && <span>• {personalInfo.location}</span>}
              {personalInfo.linkedin && <span>• {personalInfo.linkedin}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Summary */}
      {personalInfo.summary && (
        <div className={sectionSpacing}>
          <h2 style={{ color: styles.primaryColor, ...textStyles.h2, paddingBottom: '4px' }}>
            ▸ Perfil Profesional
          </h2>
          <p style={{ color: '#4b5563', ...textStyles.body, lineHeight: 1.6 }}>{personalInfo.summary}</p>
        </div>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <div className={sectionSpacing}>
          <h2 style={{ color: styles.primaryColor, ...textStyles.h2, paddingBottom: '4px' }}>
            ▸ Experiencia Profesional
          </h2>
          <div className={spacingClass}>
            {experience.map((exp) => (
              <div key={exp.id} className="pl-4 border-l-2 relative" style={{ borderColor: styles.primaryColor }}>
                <div className="absolute -left-[5px] top-1 w-2 h-2 rounded-full" style={{ backgroundColor: styles.primaryColor }} />
                <div className="flex justify-between items-start mb-1">
                  <h3 style={{ ...textStyles.h3, color: '#111827' }}>{exp.position}</h3>
                  <span className="bg-gray-100 px-2 py-0.5 rounded-full whitespace-nowrap" style={textStyles.small}>
                    {formatDateRangeWithDuration(exp.startDate, exp.endDate || null, exp.current)}
                  </span>
                </div>
                <p style={{ fontWeight: 500, marginBottom: '4px', ...textStyles.body, color: styles.primaryColor }}>{exp.company}</p>
                {exp.description && <p style={{ color: '#4b5563', marginBottom: '4px', ...textStyles.small }}>{exp.description}</p>}
                {exp.achievements.length > 0 && (
                  <ul className="list-disc list-inside" style={{ color: '#4b5563', ...textStyles.small }}>
                    {exp.achievements.map((achievement, idx) =>
                      achievement.trim() ? <li key={`${exp.id}-ach-${idx}`}>{achievement}</li> : null
                    )}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {education.length > 0 && (
        <div className={sectionSpacing}>
          <h2 style={{ color: styles.primaryColor, ...textStyles.h2, paddingBottom: '4px' }}>
            ▸ Educación
          </h2>
          <div className={spacingClass}>
            {education.map((edu) => (
              <div key={edu.id} className="pl-4 border-l-2 relative" style={{ borderColor: styles.primaryColor }}>
                <div className="absolute -left-[5px] top-1 w-2 h-2 rounded-full" style={{ backgroundColor: styles.primaryColor }} />
                <div className="flex justify-between items-start">
                  <div>
                    <h3 style={{ fontWeight: 600, color: '#111827', ...textStyles.h3 }}>{edu.degree}</h3>
                    <p style={{ color: '#4b5563', ...textStyles.small }}>{edu.institution}</p>
                  </div>
                  <span style={textStyles.small}>
                    {formatDateRangeWithDuration(edu.startDate, edu.endDate || null, edu.current)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <div className={sectionSpacing}>
          <h2 style={{ color: styles.primaryColor, ...textStyles.h2, paddingBottom: '4px' }}>
            ▸ Proyectos
          </h2>
          <div className="space-y-3">
            {projects.map((project) => (
              <div key={project.id} className="p-3 bg-gray-50 rounded-lg border-l-3" style={{ borderLeft: `3px solid ${styles.primaryColor}` }}>
                <div className="flex justify-between items-start mb-1">
                  <h3 style={{ fontWeight: 600, color: '#111827', ...textStyles.h3 }}>{project.name}</h3>
                  {project.link && <span style={{ color: styles.primaryColor, ...textStyles.small }}>{project.link}</span>}
                </div>
                {project.description && <p style={{ color: '#4b5563', marginBottom: '8px', ...textStyles.small }}>{project.description}</p>}
                {project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {project.technologies.map((tech, idx) => (
                      <span key={`${project.id}-tech-${idx}`} className="px-2 py-0.5 rounded" style={{ backgroundColor: `${styles.primaryColor}20`, color: styles.primaryColor, ...textStyles.small }}>
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skills */}
      {skills.length > 0 && (() => {
        const { technicalSkills, softSkills } = separateSkillsByCategory(skills);
        return (
          <div className={sectionSpacing}>
            <h2 style={{ color: styles.primaryColor, ...textStyles.h2, paddingBottom: '4px' }}>
              ⚙ Habilidades
            </h2>
            {technicalSkills.length > 0 && (
              <>
                <p style={{ color: '#6b7280', fontWeight: 500, ...textStyles.small, marginBottom: '6px' }}>Habilidades Técnicas:</p>
                <div className="grid grid-cols-2 gap-3">
                  {technicalSkills.map((skill) => (
                    <SkillBar key={skill.id} name={skill.name} level={skill.level} />
                  ))}
                </div>
              </>
            )}
            {softSkills.length > 0 && (
              <div className="mt-3">
                <p style={{ color: '#6b7280', fontWeight: 500, ...textStyles.small }}>Habilidades Blandas:</p>
                <p style={{ color: '#374151', ...textStyles.body }}>{softSkills.map(s => s.name).join(' • ')}</p>
              </div>
            )}
          </div>
        );
      })()}

      {/* Languages */}
      {languages && languages.length > 0 && (
        <div className={sectionSpacing}>
          <h2 style={{ color: styles.primaryColor, ...textStyles.h2, paddingBottom: '4px' }}>
            ▪ Idiomas
          </h2>
          <div className="space-y-1">
            {languages.map((lang) => (
              <div key={lang.id} className="flex justify-between">
                <span style={{ color: '#374151', ...textStyles.body }}>{lang.name}</span>
                <span style={{ color: '#6b7280', ...textStyles.small }}>{lang.level}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Certifications */}
      {certifications && certifications.length > 0 && (
        <div className={sectionSpacing}>
          <h2 style={{ color: styles.primaryColor, ...textStyles.h2, paddingBottom: '4px' }}>
            ▪ Certificaciones
          </h2>
          <div className="space-y-2">
            {certifications.map((cert) => (
              <div key={cert.id} style={textStyles.body}>
                <span style={{ fontWeight: 500, color: '#111827' }}>{cert.name}</span>
                <span style={{ color: '#6b7280' }}> • {cert.issuer}</span>
                {cert.date && <span style={{ color: '#9ca3af', fontSize: textStyles.small.fontSize }}> • {formatDate(cert.date)}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Classic Template
export function ClassicTemplate({ data, styles }: TemplateProps) {
  const { personalInfo, experience, education, skills, projects, languages, certifications } = data;
  const textStyles = useTextStyles(styles.fontSize);
  const spacingClass = getSpacingClass(styles.spacing);
  const sectionSpacing = getSectionSpacing(styles.spacing);
  const skillsList = skills.length > 0 ? skills.map(s => s.name).join(' • ') : '';

  return (
    <div className="bg-white p-8 text-center" style={{ fontFamily: styles.fontFamily, ...textStyles.container }}>
      {/* Header */}
      <div className="mb-4 pb-4 border-b border-gray-200">
        {personalInfo.photo && (
          <div className="flex justify-center mb-3">
            <PhotoWithConfig photo={personalInfo.photo} fullName={personalInfo.fullName} styles={styles} size="medium" />
          </div>
        )}
        <h1 style={{ color: styles.primaryColor, fontWeight: 700, ...textStyles.h1 }}>{personalInfo.fullName}</h1>
        <div style={textStyles.label}>
          {[personalInfo.email, personalInfo.phone, personalInfo.location].filter(Boolean).join(' • ')}
        </div>
      </div>

      <div className="text-center my-3" style={{ color: styles.primaryColor, letterSpacing: '8px' }}>• • •</div>

      <div className="text-left max-w-2xl mx-auto">
        {/* Summary */}
        {personalInfo.summary && (
          <div className={sectionSpacing}>
            <h2 style={{ color: styles.primaryColor, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', paddingBottom: '4px', borderBottom: '1px solid', textAlign: 'center', ...textStyles.h3 }}>
              Objetivo Profesional
            </h2>
            <p style={{ color: '#374151', textAlign: 'justify', ...textStyles.body }}>{personalInfo.summary}</p>
          </div>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <div className={sectionSpacing}>
            <h2 style={{ color: styles.primaryColor, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', paddingBottom: '4px', borderBottom: '1px solid', textAlign: 'center', ...textStyles.h3 }}>
              ▸ Experiencia Laboral
            </h2>
            {experience.map((exp) => (
              <div key={exp.id} className="mb-4">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 style={{ fontWeight: 700, color: '#111827', ...textStyles.h3 }}>{exp.company}</h3>
                  <span style={{ color: '#6b7280', fontStyle: 'italic', ...textStyles.small }}>{formatDateRangeWithDuration(exp.startDate, exp.endDate || null, exp.current)}</span>
                </div>
                <p style={{ fontStyle: 'italic', marginBottom: '4px', color: styles.primaryColor, ...textStyles.body }}>{exp.position}</p>
                {exp.description && <p style={{ color: '#4b5563', marginBottom: '4px', ...textStyles.small }}>{exp.description}</p>}
                {exp.achievements.length > 0 && (
                  <ul className="list-disc list-inside" style={{ color: '#4b5563', ...textStyles.small }}>
                    {exp.achievements.map((a, i) => a.trim() ? <li key={`${exp.id}-ach-${i}`}>{a}</li> : null)}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {education.length > 0 && (
          <div className={sectionSpacing}>
            <h2 style={{ color: styles.primaryColor, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', paddingBottom: '4px', borderBottom: '1px solid', textAlign: 'center', ...textStyles.h3 }}>
              ▸ Formación Académica
            </h2>
            {education.map((edu) => (
              <div key={edu.id} className="mb-2">
                <div className="flex justify-between">
                  <h3 style={{ fontWeight: 600, color: '#111827', ...textStyles.h3 }}>{edu.institution}</h3>
                  <span style={{ color: '#6b7280', ...textStyles.small }}>{formatDateRangeWithDuration(edu.startDate, edu.endDate || null, edu.current)}</span>
                </div>
                <p style={{ color: '#4b5563', ...textStyles.body }}>{edu.degree}{edu.field ? ` en ${edu.field}` : ''}</p>
              </div>
            ))}
          </div>
        )}

        {/* Skills */}
        {skillsList && (
          <div className={sectionSpacing}>
            <h2 style={{ color: styles.primaryColor, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', paddingBottom: '4px', borderBottom: '1px solid', textAlign: 'center', ...textStyles.h3 }}>
              ⚙ Competencias
            </h2>
            <p style={{ color: '#374151', textAlign: 'center', lineHeight: 1.8, ...textStyles.body }}>{skillsList}</p>
          </div>
        )}

        {/* Languages */}
        {languages && languages.length > 0 && (
          <div className={sectionSpacing}>
            <h2 style={{ color: styles.primaryColor, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', paddingBottom: '4px', borderBottom: '1px solid', textAlign: 'center', ...textStyles.h3 }}>
              ▪ Idiomas
            </h2>
            <p style={{ color: '#374151', textAlign: 'center', ...textStyles.body }}>
              {languages.map(l => `${l.name} (${l.level})`).join(' • ')}
            </p>
          </div>
        )}

        {/* Certifications */}
        {certifications && certifications.length > 0 && (
          <div className={sectionSpacing}>
            <h2 style={{ color: styles.primaryColor, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', paddingBottom: '4px', borderBottom: '1px solid', textAlign: 'center', ...textStyles.h3 }}>
              ▪ Certificaciones
            </h2>
            {certifications.map((cert) => (
              <p key={cert.id} style={{ color: '#374151', marginBottom: '4px', ...textStyles.body }}>
                <strong>{cert.name}</strong> - {cert.issuer}{cert.date ? ` (${formatDate(cert.date)})` : ''}
              </p>
            ))}
          </div>
        )}

        {/* Projects */}
        {projects && projects.length > 0 && (
          <div className={sectionSpacing}>
            <h2 style={{ color: styles.primaryColor, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', paddingBottom: '4px', borderBottom: '1px solid', textAlign: 'center', ...textStyles.h3 }}>
              ▸ Proyectos Relevantes
            </h2>
            {projects.map((project) => (
              <div key={project.id} className="mb-3">
                <h3 style={{ fontWeight: 600, color: '#111827', ...textStyles.h3 }}>{project.name}</h3>
                {project.description && <p style={{ color: '#4b5563', ...textStyles.small }}>{project.description}</p>}
                {project.technologies.length > 0 && (
                  <p style={{ color: '#4b5563', marginTop: '4px', ...textStyles.small }}><strong>Tecnologías:</strong> {project.technologies.join(', ')}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Minimal Template
export function MinimalTemplate({ data, styles }: TemplateProps) {
  const { personalInfo, experience, education, skills, projects, languages, certifications } = data;
  const textStyles = useTextStyles(styles.fontSize);
  const spacingClass = getSpacingClass(styles.spacing);
  const sectionSpacing = getSectionSpacing(styles.spacing);

  return (
    <div className="bg-white p-8" style={{ fontFamily: styles.fontFamily, ...textStyles.container }}>
      {/* Header */}
      <div className={sectionSpacing}>
        <div className="flex items-start gap-4">
          {personalInfo.photo && (
            <PhotoWithConfig photo={personalInfo.photo} fullName={personalInfo.fullName} styles={styles} size="small" />
          )}
          <div className="flex-1">
            <h1 style={{ fontWeight: 300, color: '#111827', letterSpacing: '0.5px', ...textStyles.h1 }}>{personalInfo.fullName}</h1>
            <div style={{ color: '#9ca3af', ...textStyles.small }}>
              {[personalInfo.email, personalInfo.phone, personalInfo.location].filter(Boolean).join(' · ')}
            </div>
          </div>
        </div>
      </div>

      {/* Summary */}
      {personalInfo.summary && (
        <div className={sectionSpacing} style={{ backgroundColor: '#f9fafb', padding: '12px', borderLeft: `3px solid ${styles.primaryColor}` }}>
          <p style={{ color: '#4b5563', lineHeight: 1.5, ...textStyles.body }}>{personalInfo.summary}</p>
        </div>
      )}

      {/* Experience with grid */}
      {experience.length > 0 && (
        <div className={sectionSpacing}>
          <h2 style={{ fontWeight: 600, color: '#d1d5db', textTransform: 'uppercase', letterSpacing: '2px', ...textStyles.h3 }}>
            Experiencia
          </h2>
          {experience.map((exp) => (
            <div key={exp.id} className="grid grid-cols-12 gap-3 mb-3">
              <div className="col-span-3" style={{ color: '#9ca3af', paddingTop: '4px', ...textStyles.small }}>
                {formatDateRangeWithDuration(exp.startDate, exp.endDate || null, exp.current)}
              </div>
              <div className="col-span-9">
                <h3 style={{ fontWeight: 500, color: '#111827', ...textStyles.h3 }}>{exp.position}</h3>
                <p style={{ color: styles.primaryColor, ...textStyles.small }}>{exp.company}</p>
                {exp.description && <p style={{ color: '#6b7280', marginTop: '2px', ...textStyles.small }}>{exp.description}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {education.length > 0 && (
        <div className={sectionSpacing}>
          <h2 style={{ fontWeight: 600, color: '#d1d5db', textTransform: 'uppercase', letterSpacing: '2px', ...textStyles.h3 }}>
            Educación
          </h2>
          {education.map((edu) => (
            <div key={edu.id} className="grid grid-cols-12 gap-3 mb-2">
              <div className="col-span-3" style={{ color: '#9ca3af', paddingTop: '4px', ...textStyles.small }}>
                {formatDateRangeWithDuration(edu.startDate, edu.endDate || null, edu.current)}
              </div>
              <div className="col-span-9">
                <h3 style={{ fontWeight: 500, color: '#111827', ...textStyles.h3 }}>{edu.degree}</h3>
                <p style={{ color: '#6b7280', ...textStyles.small }}>{edu.institution}{edu.field ? ` - ${edu.field}` : ''}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <div className={sectionSpacing}>
          <h2 style={{ fontWeight: 600, color: '#d1d5db', textTransform: 'uppercase', letterSpacing: '2px', ...textStyles.h3 }}>
            Habilidades
          </h2>
          <p style={{ color: '#4b5563', lineHeight: 1.6, ...textStyles.body }}>{skills.map(s => s.name).join(', ')}</p>
        </div>
      )}

      {/* Two column */}
      <div className="grid grid-cols-2 gap-6">
        <div>
          {languages && languages.length > 0 && (
            <div className="mb-4">
              <h2 style={{ fontWeight: 600, color: '#d1d5db', textTransform: 'uppercase', letterSpacing: '2px', ...textStyles.h3 }}>Idiomas</h2>
              {languages.map(l => (
                <div key={l.id} style={{ color: '#4b5563', ...textStyles.small }}>{l.name}: {l.level}</div>
              ))}
            </div>
          )}
          {projects && projects.length > 0 && (
            <div>
              <h2 style={{ fontWeight: 600, color: '#d1d5db', textTransform: 'uppercase', letterSpacing: '2px', ...textStyles.h3 }}>Proyectos</h2>
              {projects.map(p => (
                <div key={p.id} className="mb-2">
                  <span style={{ fontWeight: 500, color: '#111827' }}>{p.name}</span>
                  {p.description && <p style={{ color: '#6b7280', ...textStyles.small }}>{p.description}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
        <div>
          {certifications && certifications.length > 0 && (
            <div>
              <h2 style={{ fontWeight: 600, color: '#d1d5db', textTransform: 'uppercase', letterSpacing: '2px', ...textStyles.h3 }}>Certificaciones</h2>
              {certifications.map(cert => (
                <div key={cert.id} className="mb-1">
                  <span style={{ color: '#111827' }}>{cert.name}</span>
                  <span style={{ color: '#9ca3af', ...textStyles.small }}> - {cert.issuer}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Tech Template
export function TechTemplate({ data, styles }: TemplateProps) {
  const { personalInfo, experience, education, skills, projects, languages, certifications } = data;
  const textStyles = useTextStyles(styles.fontSize);
  const sidebarColors = getSidebarColors(styles.primaryColor);

  return (
    <div className="bg-white flex min-h-[1123px]" style={{ fontFamily: styles.fontFamily }}>
      {/* Sidebar */}
      <div className="w-1/3 p-4 min-h-[1123px]" style={{ backgroundColor: styles.primaryColor, color: sidebarColors.text }}>
        {/* Profile */}
        <div className="text-center mb-5">
          {personalInfo.photo && (
            <div className="flex justify-center mb-3">
              <PhotoWithConfig photo={personalInfo.photo} fullName={personalInfo.fullName} styles={styles} size="medium" />
            </div>
          )}
          <h1 style={{ fontWeight: 700, marginBottom: '6px', ...textStyles.h2 }}>{personalInfo.fullName}</h1>
          
          {/* Contacto Directo */}
          <div className="mb-3 text-left" style={{ color: sidebarColors.textSecondary, ...textStyles.small }}>
            <div className="font-semibold mb-1" style={{ color: sidebarColors.text, fontSize: textStyles.small.fontSize }}>Contacto</div>
            {personalInfo.email && <div>✉ {personalInfo.email}</div>}
            {personalInfo.phone && <div>☎ {personalInfo.phone}</div>}
            {personalInfo.location && <div>⌖ {personalInfo.location}</div>}
          </div>

          {/* Links */}
          {(personalInfo.linkedin || personalInfo.website) && (
            <div className="text-left" style={{ color: sidebarColors.textSecondary, ...textStyles.small }}>
              <div className="font-semibold mb-1" style={{ color: sidebarColors.text, fontSize: textStyles.small.fontSize }}>Links</div>
              {personalInfo.linkedin && (
                <div>• <a href={personalInfo.linkedin.startsWith('http') ? personalInfo.linkedin : `https://${personalInfo.linkedin}`} target="_blank" rel="noopener noreferrer" style={{ color: sidebarColors.text, opacity: 0.8 }}>
                  {personalInfo.linkedin.replace(/^https?:\/\//, '')}
                </a></div>
              )}
              {personalInfo.website && (
                <div>• <a href={personalInfo.website.startsWith('http') ? personalInfo.website : `https://${personalInfo.website}`} target="_blank" rel="noopener noreferrer" style={{ color: sidebarColors.text, opacity: 0.8 }}>
                  {personalInfo.website.replace(/^https?:\/\//, '')}
                </a></div>
              )}
            </div>
          )}
        </div>

        {/* Skills with bars */}
        {skills.length > 0 && (() => {
          const { technicalSkills, softSkills } = separateSkillsByCategory(skills);
          return (
            <div className="mb-5">
              <h2 style={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px', paddingBottom: '6px', borderBottom: `1px solid ${sidebarColors.border}`, ...textStyles.h3 }}>
                ⚙ Habilidades
              </h2>
              {technicalSkills.length > 0 && (
                <>
                  <p style={{ color: sidebarColors.textSecondary, fontWeight: 500, ...textStyles.small, marginBottom: '6px' }}>Habilidades Técnicas:</p>
                  {technicalSkills.map((skill) => (
                    <div key={skill.id} className="mb-2">
                      <div className="flex justify-between items-center mb-1">
                        <span style={{ fontWeight: 500, ...textStyles.small }}>{skill.name}</span>
                        <span style={{ color: sidebarColors.textSecondary, ...textStyles.small }}>{skill.level}</span>
                      </div>
                      <div className="h-1 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
                        <div 
                          className="h-full rounded-full" 
                          style={{ 
                            width: skill.level === 'Básico' ? '25%' : skill.level === 'Intermedio' ? '50%' : skill.level === 'Avanzado' ? '75%' : '100%',
                            backgroundColor: sidebarColors.text
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </>
              )}
              {softSkills.length > 0 && (
                <div className="mt-3 pt-2 border-t border-dashed" style={{ borderColor: sidebarColors.border }}>
                  <p style={{ color: sidebarColors.textSecondary, fontWeight: 500, ...textStyles.small, marginBottom: '4px' }}>Habilidades Blandas:</p>
                  <p style={{ color: sidebarColors.text, ...textStyles.small }}>{softSkills.map(s => s.name).join(' • ')}</p>
                </div>
              )}
            </div>
          );
        })()}

        {/* Languages */}
        {languages && languages.length > 0 && (
          <div className="mb-5">
            <h2 style={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px', paddingBottom: '6px', borderBottom: `1px solid ${sidebarColors.border}`, ...textStyles.h3 }}>
              ▪ Idiomas
            </h2>
            {languages.map((lang) => (
              <div key={lang.id} className="flex justify-between py-1" style={{ ...textStyles.small }}>
                <span>{lang.name}</span>
                <span style={{ color: sidebarColors.textSecondary }}>{lang.level}</span>
              </div>
            ))}
          </div>
        )}

        {/* Certifications */}
        {certifications && certifications.length > 0 && (
          <div className="mb-5">
            <h2 style={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px', paddingBottom: '6px', borderBottom: `1px solid ${sidebarColors.border}`, ...textStyles.h3 }}>
              ▪ Certificaciones
            </h2>
            {certifications.map((cert) => (
              <div key={cert.id} className="mb-2" style={{ ...textStyles.small }}>
                <p style={{ fontWeight: 500 }}>{cert.name}</p>
                <p style={{ color: sidebarColors.textSecondary }}>{cert.issuer}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="w-2/3 p-4 bg-white" style={textStyles.container}>
        {/* Summary */}
        {personalInfo.summary && (
          <div className="mb-5 p-3 bg-gray-50 rounded-lg border-l-3" style={{ borderLeftColor: styles.primaryColor }}>
            <h2 style={{ fontWeight: 600, marginBottom: '4px', color: styles.primaryColor, ...textStyles.h2 }}>▸ Perfil</h2>
            <p style={{ color: '#4b5563', lineHeight: 1.4 }}>{personalInfo.summary}</p>
          </div>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <div className="mb-5">
            <h2 style={{ fontWeight: 600, marginBottom: '10px', paddingBottom: '4px', color: styles.primaryColor, borderBottom: `2px solid ${styles.primaryColor}`, ...textStyles.h2 }}>
              ▸ Experiencia Profesional
            </h2>
            {experience.map((exp) => (
              <div key={exp.id} className="mb-4 pl-3 border-l-2" style={{ borderColor: styles.primaryColor }}>
                <div className="flex justify-between items-start mb-1">
                  <h3 style={{ fontWeight: 600, color: '#111827', ...textStyles.h3 }}>{exp.position}</h3>
                  <span className="bg-gray-100 px-2 py-0.5 rounded-full" style={textStyles.small}>
                    {formatDateRangeWithDuration(exp.startDate, exp.endDate || null, exp.current)}
                  </span>
                </div>
                <p style={{ fontWeight: 500, marginBottom: '4px', color: styles.primaryColor, ...textStyles.body }}>{exp.company}</p>
                {exp.description && <p style={{ color: '#4b5563', marginBottom: '4px', ...textStyles.small }}>{exp.description}</p>}
                {exp.achievements.length > 0 && (
                  <ul className="list-disc list-inside" style={{ color: '#4b5563', ...textStyles.small }}>
                    {exp.achievements.map((a, i) => a.trim() ? <li key={`${exp.id}-ach-${i}`}>{a}</li> : null)}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {education.length > 0 && (
          <div className="mb-5">
            <h2 style={{ fontWeight: 600, marginBottom: '10px', paddingBottom: '4px', color: styles.primaryColor, borderBottom: `2px solid ${styles.primaryColor}`, ...textStyles.h2 }}>
              ▸ Educación
            </h2>
            {education.map((edu) => (
              <div key={edu.id} className="mb-3 pl-3 border-l-2" style={{ borderColor: styles.primaryColor }}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 style={{ fontWeight: 600, color: '#111827', ...textStyles.h3 }}>{edu.degree}</h3>
                    <p style={{ color: '#4b5563', ...textStyles.small }}>{edu.institution}</p>
                  </div>
                  <span className="bg-gray-100 px-2 py-0.5 rounded-full" style={textStyles.small}>
                    {formatDateRangeWithDuration(edu.startDate, edu.endDate || null, edu.current)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <div>
            <h2 style={{ fontWeight: 600, marginBottom: '10px', paddingBottom: '4px', color: styles.primaryColor, borderBottom: `2px solid ${styles.primaryColor}`, ...textStyles.h2 }}>
              ▸ Proyectos
            </h2>
            {projects.map((project) => (
              <div key={project.id} className="mb-4 pl-3 border-l-2" style={{ borderColor: styles.primaryColor }}>
                <div className="flex justify-between items-start mb-1">
                  <h3 style={{ fontWeight: 600, color: '#111827', ...textStyles.h3 }}>{project.name}</h3>
                  <div className="flex items-center gap-2">
                    {project.link && (
                      <a href={project.link.startsWith('http') ? project.link : `https://${project.link}`} target="_blank" rel="noopener noreferrer" style={{ color: styles.primaryColor, ...textStyles.small }}>
                        ↗ Ver
                      </a>
                    )}
                    {(project.startDate || project.endDate) && (
                      <span className="bg-gray-100 px-2 py-0.5 rounded-full whitespace-nowrap" style={textStyles.small}>
                        {project.startDate ? new Date(project.startDate).getFullYear().toString() : ''}
                        {project.startDate && project.endDate && ' - '}
                        {project.endDate ? new Date(project.endDate).getFullYear().toString() : ''}
                      </span>
                    )}
                  </div>
                </div>
                {project.description && <p style={{ color: '#4b5563', marginBottom: '6px', ...textStyles.small }}>{project.description}</p>}
                {project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {project.technologies.map((tech, idx) => (
                      <span key={`${project.id}-tech-${idx}`} className="bg-gray-100 px-2 py-0.5 rounded-full text-gray-700" style={textStyles.small}>{tech}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Executive Template
export function ExecutiveTemplate({ data, styles }: TemplateProps) {
  const { personalInfo, experience, education, skills, projects, languages, certifications } = data;
  const textStyles = useTextStyles(styles.fontSize);
  const sectionSpacing = getSectionSpacing(styles.spacing);
  const summaryFirst = personalInfo.summary ? personalInfo.summary.split('.')[0] : '';

  return (
    <div className="bg-white p-8" style={{ fontFamily: styles.fontFamily, ...textStyles.container }}>
      {/* Header */}
      <div style={{ borderBottom: `4px solid ${styles.primaryColor}`, paddingBottom: '14px', marginBottom: '16px' }}>
        <div className="flex items-start gap-4">
          {personalInfo.photo && (
            <PhotoWithConfig photo={personalInfo.photo} fullName={personalInfo.fullName} styles={styles} size="small" />
          )}
          <div className="flex-1">
            <h1 style={{ fontWeight: 700, color: '#111827', fontFamily: 'Georgia, serif', ...textStyles.h1 }}>{personalInfo.fullName}</h1>
            {summaryFirst && <p style={{ fontStyle: 'italic', marginBottom: '8px', color: styles.primaryColor, ...textStyles.body }}>{summaryFirst}</p>}
            <div style={{ color: '#6b7280', ...textStyles.small }}>
              {personalInfo.email && <span>{personalInfo.email}</span>}
              {personalInfo.phone && <span> • {personalInfo.phone}</span>}
              {personalInfo.location && <span> • {personalInfo.location}</span>}
              {personalInfo.linkedin && <span> • {personalInfo.linkedin}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Experience */}
      {experience.length > 0 && (
        <div className={sectionSpacing}>
          <h2 style={{ fontWeight: 600, marginBottom: '10px', paddingBottom: '4px', color: styles.primaryColor, borderBottom: `2px solid ${styles.primaryColor}`, textTransform: 'uppercase', letterSpacing: '1px', ...textStyles.h2 }}>
            ▸ Experiencia Profesional
          </h2>
          {experience.map((exp) => (
            <div key={exp.id} className="mb-4">
              <div className="flex justify-between items-baseline mb-1">
                <h3 style={{ fontWeight: 600, color: '#111827', ...textStyles.h3 }}>{exp.position}</h3>
                <span style={{ color: '#6b7280', fontStyle: 'italic', ...textStyles.small }}>{formatDateRangeWithDuration(exp.startDate, exp.endDate || null, exp.current)}</span>
              </div>
              <p style={{ fontWeight: 500, marginBottom: '4px', color: styles.primaryColor, ...textStyles.body }}>{exp.company}</p>
              {exp.description && <p style={{ color: '#4b5563', marginBottom: '4px', ...textStyles.small }}>{exp.description}</p>}
              {exp.achievements.length > 0 && (
                <ul className="list-disc list-inside" style={{ color: '#4b5563', ...textStyles.small }}>
                  {exp.achievements.map((a, i) => a.trim() ? <li key={`${exp.id}-ach-${i}`}>{a}</li> : null)}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Two column layout */}
      <div className="grid grid-cols-2 gap-6 mt-4">
        {/* Left column */}
        <div>
          {education.length > 0 && (
            <div className="mb-5">
              <h2 style={{ fontWeight: 600, marginBottom: '8px', paddingBottom: '4px', color: styles.primaryColor, borderBottom: `1px solid ${styles.primaryColor}`, textTransform: 'uppercase', letterSpacing: '1px', ...textStyles.h3 }}>
                ▸ Educación
              </h2>
              {education.map((edu) => (
                <div key={edu.id} className="mb-3 pl-2 border-l-2" style={{ borderColor: styles.primaryColor }}>
                  <h3 style={{ fontWeight: 600, color: '#111827', ...textStyles.body }}>{edu.degree}</h3>
                  <p style={{ color: '#4b5563', ...textStyles.small }}>{edu.institution}</p>
                  {edu.field && <p style={{ color: '#9ca3af', ...textStyles.small }}>{edu.field}</p>}
                  <span style={{ color: '#9ca3af', ...textStyles.small }}>{formatDateRangeWithDuration(edu.startDate, edu.endDate || null, edu.current)}</span>
                </div>
              ))}
            </div>
          )}

          {certifications && certifications.length > 0 && (
            <div>
              <h2 style={{ fontWeight: 600, marginBottom: '8px', paddingBottom: '4px', color: styles.primaryColor, borderBottom: `1px solid ${styles.primaryColor}`, textTransform: 'uppercase', letterSpacing: '1px', ...textStyles.h3 }}>
                ▪ Certificaciones
              </h2>
              {certifications.map((cert) => (
                <div key={cert.id} className="mb-2 pl-2" style={{ borderLeft: `2px solid ${styles.primaryColor}` }}>
                  <span style={{ fontWeight: 500, color: '#111827' }}>{cert.name}</span>
                  <p style={{ color: '#6b7280', ...textStyles.small }}>{cert.issuer}{cert.date ? ` - ${formatDate(cert.date)}` : ''}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right column */}
        <div>
          {skills.length > 0 && (() => {
            const { technicalSkills, softSkills } = separateSkillsByCategory(skills);
            return (
              <div className="mb-5">
                <h2 style={{ fontWeight: 600, marginBottom: '8px', paddingBottom: '4px', color: styles.primaryColor, borderBottom: `1px solid ${styles.primaryColor}`, textTransform: 'uppercase', letterSpacing: '1px', ...textStyles.h3 }}>
                  ⚙ Competencias
                </h2>
                {technicalSkills.length > 0 && (
                  <>
                    <p style={{ color: '#6b7280', fontWeight: 500, ...textStyles.small, marginBottom: '6px' }}>Habilidades Técnicas:</p>
                    <div className="flex flex-wrap gap-2">
                      {technicalSkills.map((skill) => (
                        <span key={skill.id} className="px-2 py-1 border rounded" style={{ borderColor: styles.primaryColor, color: styles.primaryColor, ...textStyles.small }}>
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </>
                )}
                {softSkills.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-dashed border-gray-200">
                    <p style={{ color: '#6b7280', fontWeight: 500, ...textStyles.small, marginBottom: '4px' }}>Habilidades Blandas:</p>
                    <p style={{ color: '#374151', ...textStyles.small }}>{softSkills.map(s => s.name).join(' • ')}</p>
                  </div>
                )}
              </div>
            );
          })()}

          {languages && languages.length > 0 && (
            <div>
              <h2 style={{ fontWeight: 600, marginBottom: '8px', paddingBottom: '4px', color: styles.primaryColor, borderBottom: `1px solid ${styles.primaryColor}`, textTransform: 'uppercase', letterSpacing: '1px', ...textStyles.h3 }}>
                ▪ Idiomas
              </h2>
              {languages.map((lang) => (
                <div key={lang.id} className="flex justify-between py-1 border-b border-dotted border-gray-200">
                  <span style={{ color: '#374151', ...textStyles.body }}>{lang.name}</span>
                  <span style={{ color: '#6b7280', ...textStyles.small }}>{lang.level}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Projects */}
      {projects.length > 0 && (
        <div className={sectionSpacing}>
          <h2 style={{ fontWeight: 600, marginBottom: '10px', paddingBottom: '4px', color: styles.primaryColor, borderBottom: `2px solid ${styles.primaryColor}`, ...textStyles.h2 }}>
            ▸ Proyectos
          </h2>
          {projects.map((project) => (
            <div key={project.id} className="mb-3 p-3 bg-gray-50 rounded-lg border-l-3" style={{ borderLeftColor: styles.primaryColor }}>
              <h3 style={{ fontWeight: 600, color: '#111827', ...textStyles.h3 }}>{project.name}</h3>
              {project.description && <p style={{ color: '#4b5563', marginBottom: '8px', ...textStyles.small }}>{project.description}</p>}
              {project.technologies.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {project.technologies.map((tech, idx) => (
                    <span key={`${project.id}-tech-${idx}`} className="px-2 py-0.5 rounded" style={{ backgroundColor: `${styles.primaryColor}20`, color: styles.primaryColor, ...textStyles.small }}>{tech}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Luxe Template - Elegante con banda de color
export function CreativeTemplate({ data, styles }: TemplateProps) {
  const { personalInfo, experience, education, skills, projects, languages, certifications } = data;
  const textStyles = useTextStyles(styles.fontSize);
  const headerBgColor = styles.primaryColor;
  const textOnHeader = getAccessibleTextColor(headerBgColor);

  return (
    <div className="bg-white min-h-[1123px]" style={{ fontFamily: styles.fontFamily }}>
      {/* Header con banda de color */}
      <div className="p-5 text-white" style={{ backgroundColor: headerBgColor, color: textOnHeader }}>
        <div className="flex items-center gap-4">
          {personalInfo.photo && (
            <PhotoWithConfig photo={personalInfo.photo} fullName={personalInfo.fullName} styles={styles} size="medium" />
          )}
          <div className="flex-1">
            <h1 style={{ fontWeight: 700, fontFamily: 'Georgia, serif', letterSpacing: '0.5px', ...textStyles.h1 }}>
              {personalInfo.fullName}
            </h1>
            <div style={{ opacity: 0.85, ...textStyles.body }}>
              {personalInfo.email && <span>{personalInfo.email}</span>}
              {personalInfo.phone && <span> • {personalInfo.phone}</span>}
              {personalInfo.location && <span> • {personalInfo.location}</span>}
            </div>
          </div>
        </div>

        {personalInfo.summary && (
          <p style={{ marginTop: '12px', opacity: 0.9, lineHeight: 1.5, maxWidth: '90%', ...textStyles.body }}>
            {personalInfo.summary}
          </p>
        )}
      </div>
      
      {/* Content */}
      <div className="p-5" style={textStyles.container}>
        {/* Experience */}
        {experience.length > 0 && (
          <div className="mb-5">
            <h2 style={{ fontWeight: 600, marginBottom: '12px', paddingBottom: '4px', color: styles.primaryColor, borderBottom: `2px solid ${styles.primaryColor}`, ...textStyles.h2 }}>
              ▸ Experiencia Profesional
            </h2>
            {experience.map((exp) => (
              <div key={exp.id} className="mb-4 pl-4 border-l-2 relative" style={{ borderColor: styles.primaryColor }}>
                <div className="absolute -left-[5px] top-1 w-2 h-2 rounded-full" style={{ backgroundColor: styles.primaryColor }} />
                <div className="flex justify-between items-center mb-1">
                  <h3 style={{ fontWeight: 600, color: '#111827', ...textStyles.h3 }}>{exp.position}</h3>
                  <span className="bg-gray-100 px-2 py-0.5 rounded-full" style={textStyles.small}>
                    {formatDateRangeWithDuration(exp.startDate, exp.endDate || null, exp.current)}
                  </span>
                </div>
                <p style={{ fontWeight: 500, color: styles.primaryColor, ...textStyles.body }}>{exp.company}</p>
                {exp.description && <p style={{ color: '#4b5563', marginTop: '4px', ...textStyles.small }}>{exp.description}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Two columns */}
        <div className="grid grid-cols-2 gap-5">
          <div>
            {education.length > 0 && (
              <div className="mb-4">
                <h2 style={{ fontWeight: 600, marginBottom: '8px', paddingBottom: '4px', color: styles.primaryColor, borderBottom: `1px solid ${styles.primaryColor}`, ...textStyles.h3 }}>
                  ▸ Educación
                </h2>
                {education.map((edu) => (
                  <div key={edu.id} className="mb-3 pl-2 border-l-2" style={{ borderColor: styles.primaryColor }}>
                    <p style={{ fontWeight: 500, color: '#111827' }}>{edu.degree}</p>
                    <p style={{ color: '#4b5563', ...textStyles.small }}>{edu.institution}</p>
                    <span style={{ color: '#9ca3af', ...textStyles.small }}>{formatDateRangeWithDuration(edu.startDate, edu.endDate || null, edu.current)}</span>
                  </div>
                ))}
              </div>
            )}

            {certifications && certifications.length > 0 && (
              <div>
                <h2 style={{ fontWeight: 600, marginBottom: '8px', paddingBottom: '4px', color: styles.primaryColor, borderBottom: `1px solid ${styles.primaryColor}`, ...textStyles.h3 }}>
                  ▪ Certificaciones
                </h2>
                {certifications.map((cert) => (
                  <div key={cert.id} className="mb-2" style={textStyles.body}>
                    <span style={{ fontWeight: 500, color: '#111827' }}>{cert.name}</span>
                    <span style={{ color: '#6b7280' }}> • {cert.issuer}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            {skills.length > 0 && (() => {
              const { technicalSkills, softSkills } = separateSkillsByCategory(skills);
              return (
                <div className="mb-4">
                  <h2 style={{ fontWeight: 600, marginBottom: '8px', paddingBottom: '4px', color: styles.primaryColor, borderBottom: `1px solid ${styles.primaryColor}`, ...textStyles.h3 }}>
                    ⚙ Habilidades
                  </h2>
                  {technicalSkills.length > 0 && (
                    <>
                      <p style={{ color: '#6b7280', fontWeight: 500, ...textStyles.small, marginBottom: '6px' }}>Habilidades Técnicas:</p>
                      <div className="flex flex-wrap gap-1">
                        {technicalSkills.map((skill) => (
                          <span key={skill.id} className="px-3 py-1 rounded-full text-white" style={{ backgroundColor: styles.primaryColor, ...textStyles.small }}>
                            {skill.name}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                  {softSkills.length > 0 && (
                    <div className="mt-3 pt-2 border-t border-dashed border-gray-200">
                      <p style={{ color: '#6b7280', fontWeight: 500, ...textStyles.small, marginBottom: '4px' }}>Habilidades Blandas:</p>
                      <p style={{ color: '#374151', ...textStyles.small }}>{softSkills.map(s => s.name).join(' • ')}</p>
                    </div>
                  )}
                </div>
              );
            })()}

            {languages && languages.length > 0 && (
              <div>
                <h2 style={{ fontWeight: 600, marginBottom: '8px', paddingBottom: '4px', color: styles.primaryColor, borderBottom: `1px solid ${styles.primaryColor}`, ...textStyles.h3 }}>
                  ▪ Idiomas
                </h2>
                {languages.map((lang) => (
                  <div key={lang.id} className="flex justify-between py-1 border-b border-dotted border-gray-200">
                    <span style={{ color: '#374151' }}>{lang.name}</span>
                    <span style={{ color: '#6b7280' }}>{lang.level}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Projects */}
        {projects.length > 0 && (
          <div className="mt-5">
            <h2 style={{ fontWeight: 600, marginBottom: '12px', paddingBottom: '4px', color: styles.primaryColor, borderBottom: `2px solid ${styles.primaryColor}`, ...textStyles.h2 }}>
              ▸ Proyectos
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {projects.map((project) => (
                <div key={project.id} className="p-3 rounded-lg" style={{ backgroundColor: `${styles.primaryColor}10` }}>
                  <h3 style={{ fontWeight: 500, color: '#111827', marginBottom: '4px', ...textStyles.h3 }}>{project.name}</h3>
                  {project.description && <p style={{ color: '#4b5563', marginBottom: '8px', ...textStyles.small }}>{project.description}</p>}
                  {project.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {project.technologies.slice(0, 3).map((tech, idx) => (
                        <span key={`${project.id}-tech-${idx}`} className="px-2 py-0.5 rounded bg-white text-gray-600" style={textStyles.small}>{tech}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
