import { CVData, CVStyles, TemplateType } from '@/types/cv';

// ============================================
// MAPA DE FUENTES Y UTILIDADES DE COLOR
// ============================================

const GOOGLE_FONTS: Record<string, string> = {
  'Inter': 'Inter:wght@400;500;600;700',
  'Roboto': 'Roboto:wght@400;500;700',
  'Merriweather': 'Merriweather:wght@400;700',
  'Source Sans Pro': 'Source+Sans+3:wght@400;600;700',
  'Playfair Display': 'Playfair+Display:wght@400;600;700',
};

function getGoogleFontUrl(fontFamily: string): string {
  const font = GOOGLE_FONTS[fontFamily] || GOOGLE_FONTS['Inter'];
  return `https://fonts.googleapis.com/css2?family=${font}&display=swap`;
}

// Utilidades de color
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  hex = hex.replace(/^#/, '');
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
  const result = /^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : null;
}

function getLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map(c => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getAccessibleTextColor(bgColor: string): string {
  return getLuminance(bgColor) > 0.5 ? '#000000' : '#ffffff';
}

function getSecondaryTextColor(bgColor: string): string {
  return getLuminance(bgColor) > 0.5 ? '#6b7280' : '#9ca3af';
}

function getMutedTextColor(bgColor: string): string {
  return getLuminance(bgColor) > 0.5 ? '#9ca3af' : '#d1d5db';
}

function getBorderColor(bgColor: string): string {
  return getLuminance(bgColor) > 0.5 ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.2)';
}

function formatPdfDate(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month] = dateStr.split('-');
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const m = parseInt(month);
  return m > 0 && m <= 12 ? `${months[m - 1]} ${year}` : dateStr;
}

// ============================================
// ESTILOS CSS BASE
// ============================================

function getBaseStyles(): string {
  return `
    @page {
      size: A4;
      margin: 0;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }
    
    html, body {
      width: 210mm;
      min-height: 297mm;
      background: white;
    }
    
    h1, h2, h3, h4, h5, h6 {
      page-break-after: avoid;
      page-break-inside: avoid;
    }
    
    p {
      orphans: 3;
      widows: 3;
    }
    
    .avoid-break {
      page-break-inside: avoid;
    }
    
    img {
      max-width: 100%;
      height: auto;
    }
    
    ul, ol {
      padding-left: 1.25rem;
    }
  `;
}

function getColorStyles(styles: CVStyles): string {
  const primaryText = getAccessibleTextColor(styles.primaryColor);
  const secondaryText = getSecondaryTextColor(styles.primaryColor);
  
  // Font sizes - apply to all elements
  const baseFontSize = styles.fontSize === 'small' ? '9pt' : styles.fontSize === 'large' ? '11pt' : '10pt';
  const titleFontSize = styles.fontSize === 'small' ? '11pt' : styles.fontSize === 'large' ? '14pt' : '12pt';
  const headerFontSize = styles.fontSize === 'small' ? '16pt' : styles.fontSize === 'large' ? '22pt' : '20pt';
  
  const spacingValue = styles.spacing === 'compact' ? '8px' : styles.spacing === 'spacious' ? '16px' : '12px';
  
  return `
    :root {
      --primary-color: ${styles.primaryColor};
      --secondary-color: ${styles.secondaryColor};
      --primary-text: ${primaryText};
      --secondary-text: ${secondaryText};
      --base-font-size: ${baseFontSize};
      --title-font-size: ${titleFontSize};
      --header-font-size: ${headerFontSize};
      --spacing: ${spacingValue};
    }
    
    body, .cv-page {
      font-family: '${styles.fontFamily}', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: var(--base-font-size);
      line-height: 1.5;
      color: #1f2937;
    }
    
    .cv-page {
      width: 210mm;
      min-height: 297mm;
      padding: 15mm;
      background: white;
    }
    
    h1 { font-size: var(--header-font-size); font-weight: 700; }
    h2 { font-size: var(--title-font-size); font-weight: 600; }
    h3 { font-size: var(--base-font-size); font-weight: 600; }
    
    .section-spacing { margin-bottom: var(--spacing); }
    
    .photo-container {
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .photo-container img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  `;
}

// ============================================
// ICONOS MINIMALISTAS
// ============================================

const ICONS = {
  email: '✉',
  phone: '☎',
  location: '📍',
  profile: '▸',
  experience: '▸',
  education: '▸',
  skills: '⚙',
  languages: '▪',
  certifications: '▪',
  projects: '▸',
};

// ============================================
// COMPONENTES DE SECCIÓN
// ============================================

function renderPhoto(photo: string | undefined, fullName: string, styles: CVStyles, size: string = '80px'): string {
  if (!photo) return '';
  
  let borderRadius = '0';
  if (styles.photoShape === 'circle') borderRadius = '50%';
  else if (styles.photoShape === 'rounded') borderRadius = `${styles.photoBorderRadius || 8}px`;
  
  let photoFilter = 'none';
  if (styles.photoFilter === 'grayscale') photoFilter = 'grayscale(100%)';
  else if (styles.photoFilter === 'sepia') photoFilter = 'sepia(100%)';
  
  const objectFit = styles.photoObjectFit || 'cover';
  
  return `
    <div class="photo-container" style="
      width: ${size};
      height: ${size};
      border-radius: ${borderRadius};
      border: ${styles.photoBorder !== 'none' ? `2px solid ${styles.photoBorderColor || styles.primaryColor}` : 'none'};
      background-color: ${styles.photoBackgroundColor || '#ffffff'};
      ${styles.photoShadow ? 'box-shadow: 0 4px 12px rgba(0,0,0,0.15);' : ''}
      flex-shrink: 0;
    ">
      <img src="${photo}" alt="${fullName}" style="filter: ${photoFilter}; object-fit: ${objectFit};" />
    </div>
  `;
}

function renderContact(contactItems: string[]): string {
  if (contactItems.length === 0) return '';
  return `<div style="display: flex; flex-wrap: wrap; gap: 8px 16px; font-size: 9pt; color: #6b7280;">${contactItems.map(item => `<span>${item}</span>`).join('')}</div>`;
}

function renderSkillsWithBars(skills: CVData['skills'], styles: CVStyles, textColor: string = '#1f2937', isSidebar: boolean = false): string {
  if (skills.length === 0) return '';
  
  const levelWidths: Record<string, string> = {
    'Básico': '25%',
    'Intermedio': '50%',
    'Avanzado': '75%',
    'Experto': '100%'
  };
  
  const bgBar = isSidebar ? 'rgba(255,255,255,0.2)' : '#e5e7eb';
  const barColor = textColor;
  
  const skillsItems = skills.map(skill => `
    <div style="margin-bottom: 8px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
        <span style="font-size: 9pt; font-weight: 500; color: ${textColor};">${skill.name}</span>
        <span style="font-size: 7pt; color: ${textColor}; opacity: 0.7;">${skill.level}</span>
      </div>
      <div style="height: 3px; background-color: ${bgBar}; border-radius: 2px; overflow: hidden;">
        <div style="height: 100%; width: ${levelWidths[skill.level] || '50%'}; background-color: ${barColor}; border-radius: 2px;"></div>
      </div>
    </div>
  `).join('');
  
  return `
    <div class="avoid-break" style="margin-bottom: 12px;">
      <h3 style="font-size: 10pt; font-weight: 600; color: ${textColor}; margin-bottom: 8px; padding-bottom: 4px; border-bottom: 1px solid ${getBorderColor(styles.primaryColor)};">
        ${ICONS.skills} Habilidades
      </h3>
      ${skillsItems}
    </div>
  `;
}

function renderSkillsPills(skills: CVData['skills'], styles: CVStyles): string {
  if (skills.length === 0) return '';
  
  const pills = skills.map(skill => `
    <span style="
      display: inline-block;
      padding: 3px 8px;
      background-color: ${styles.primaryColor}15;
      color: ${styles.primaryColor};
      border-radius: 10px;
      font-size: 8pt;
      font-weight: 500;
      margin: 2px;
    ">${skill.name}</span>
  `).join('');
  
  return `
    <div class="avoid-break" style="margin-bottom: 12px;">
      <h3 style="font-size: 11pt; font-weight: 600; color: ${styles.primaryColor}; margin-bottom: 8px; padding-bottom: 4px; border-bottom: 2px solid ${styles.primaryColor};">
        ${ICONS.skills} Habilidades
      </h3>
      <div style="display: flex; flex-wrap: wrap; gap: 4px;">
        ${pills}
      </div>
    </div>
  `;
}

function renderExperienceTimeline(experience: CVData['experience'], styles: CVStyles): string {
  if (experience.length === 0) return '';
  
  const items = experience.map(exp => `
    <div class="avoid-break" style="margin-bottom: 14px; padding-left: 16px; border-left: 2px solid ${styles.primaryColor}; position: relative;">
      <div style="position: absolute; left: -5px; top: 3px; width: 8px; height: 8px; background-color: ${styles.primaryColor}; border-radius: 50%;"></div>
      
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 3px;">
        <h3 style="font-size: 10pt; font-weight: 600; color: #1f2937;">${exp.position}</h3>
        <span style="font-size: 7pt; color: #6b7280; background-color: #f3f4f6; padding: 2px 6px; border-radius: 8px; white-space: nowrap;">
          ${formatPdfDate(exp.startDate)} - ${exp.current ? 'Presente' : formatPdfDate(exp.endDate)}
        </span>
      </div>
      
      <p style="font-size: 9pt; font-weight: 500; color: ${styles.primaryColor}; margin-bottom: 4px;">${exp.company}</p>
      
      ${exp.description ? `<p style="font-size: 8pt; color: #4b5563; margin-bottom: 4px; text-align: justify;">${exp.description}</p>` : ''}
      
      ${exp.achievements && exp.achievements.length > 0 ? `
        <ul style="font-size: 8pt; color: #4b5563; margin-top: 3px; padding-left: 14px;">
          ${exp.achievements.filter(a => a.trim()).map(a => `<li style="margin-bottom: 1px;">${a}</li>`).join('')}
        </ul>
      ` : ''}
    </div>
  `).join('');
  
  return `
    <div class="avoid-break" style="margin-bottom: 14px;">
      <h2 style="font-size: 11pt; font-weight: 600; color: ${styles.primaryColor}; margin-bottom: 10px; padding-bottom: 4px; border-bottom: 2px solid ${styles.primaryColor};">
        ${ICONS.experience} Experiencia Profesional
      </h2>
      ${items}
    </div>
  `;
}

function renderEducationTimeline(education: CVData['education'], styles: CVStyles, textColor: string = '#1f2937', isSidebar: boolean = false): string {
  if (education.length === 0) return '';
  
  const mutedCol = isSidebar ? textColor : '#6b7280';
  const borderCol = isSidebar ? 'rgba(255,255,255,0.3)' : styles.primaryColor;
  
  const items = education.map(edu => `
    <div class="avoid-break" style="margin-bottom: 10px; padding-left: 12px; border-left: 2px solid ${borderCol}; position: relative;">
      <div style="position: absolute; left: -4px; top: 3px; width: 6px; height: 6px; background-color: ${borderCol}; border-radius: 50%;"></div>
      
      <div style="display: flex; justify-content: space-between; align-items: flex-start;">
        <div>
          <h3 style="font-size: 9pt; font-weight: 600; color: ${textColor};">${edu.degree}</h3>
          <p style="font-size: 8pt; color: ${mutedCol};">${edu.institution}</p>
          ${edu.field ? `<p style="font-size: 7pt; color: ${mutedCol}; opacity: 0.8;">${edu.field}</p>` : ''}
        </div>
        <span style="font-size: 7pt; color: #6b7280; background-color: #f3f4f6; padding: 2px 6px; border-radius: 8px; white-space: nowrap;">
          ${formatPdfDate(edu.startDate)} - ${edu.current ? 'Presente' : formatPdfDate(edu.endDate)}
        </span>
      </div>
    </div>
  `).join('');
  
  const titleColor = isSidebar ? textColor : styles.primaryColor;
  
  return `
    <div class="avoid-break" style="margin-bottom: 12px;">
      <h3 style="font-size: 10pt; font-weight: 600; color: ${titleColor}; margin-bottom: 8px; padding-bottom: 4px; border-bottom: 1px solid ${getBorderColor(styles.primaryColor)};">
        ${ICONS.education} Educación
      </h3>
      ${items}
    </div>
  `;
}

function renderLanguages(languages: CVData['languages'], styles: CVStyles, textColor: string = '#1f2937'): string {
  if (!languages || languages.length === 0) return '';
  
  const items = languages.map(lang => `
    <div style="display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dotted ${textColor}20;">
      <span style="font-size: 9pt; font-weight: 500; color: ${textColor};">${lang.name}</span>
      <span style="font-size: 8pt; color: ${textColor}; opacity: 0.7;">${lang.level}</span>
    </div>
  `).join('');
  
  return `
    <div class="avoid-break" style="margin-bottom: 10px;">
      <h3 style="font-size: 10pt; font-weight: 600; color: ${textColor}; margin-bottom: 6px; padding-bottom: 3px; border-bottom: 1px solid ${getBorderColor(styles.primaryColor)};">
        ${ICONS.languages} Idiomas
      </h3>
      ${items}
    </div>
  `;
}

function renderCertifications(certifications: CVData['certifications'], styles: CVStyles, textColor: string = '#1f2937'): string {
  if (!certifications || certifications.length === 0) return '';
  
  const items = certifications.map(cert => `
    <div style="margin-bottom: 6px;">
      <span style="font-size: 9pt; font-weight: 500; color: ${textColor};">${cert.name}</span>
      <span style="font-size: 8pt; color: ${textColor}; opacity: 0.7;"> • ${cert.issuer}</span>
      ${cert.date ? `<span style="font-size: 7pt; color: ${textColor}; opacity: 0.5;"> • ${formatPdfDate(cert.date)}</span>` : ''}
    </div>
  `).join('');
  
  return `
    <div class="avoid-break" style="margin-bottom: 10px;">
      <h3 style="font-size: 10pt; font-weight: 600; color: ${textColor}; margin-bottom: 6px; padding-bottom: 3px; border-bottom: 1px solid ${getBorderColor(styles.primaryColor)};">
        ${ICONS.certifications} Certificaciones
      </h3>
      ${items}
    </div>
  `;
}

function renderProjects(projects: CVData['projects'], styles: CVStyles): string {
  if (!projects || projects.length === 0) return '';
  
  const formatPdfDate = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString('es-ES', { month: 'short', year: 'numeric' });
  };
  
  const items = projects.map(project => `
    <div class="avoid-break" style="margin-bottom: 10px; padding: 8px; background-color: #f9fafb; border-radius: 4px; border-left: 3px solid ${styles.primaryColor};">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
        <h3 style="font-size: 10pt; font-weight: 600; color: #1f2937;">${project.name}</h3>
        ${(project.startDate || project.endDate) ? `
          <span style="font-size: 6pt; color: #4b5563; background-color: #e5e7eb; padding: 2px 6px; border-radius: 8px; white-space: nowrap;">
            ${project.startDate ? formatPdfDate(project.startDate) : ''}${project.startDate && project.endDate ? ' - ' : ''}${project.endDate ? formatPdfDate(project.endDate) : ''}
          </span>
        ` : ''}
      </div>
      ${project.link ? `
        <a href="${project.link.startsWith('http') ? project.link : 'https://' + project.link}" style="font-size: 7pt; color: ${styles.primaryColor}; text-decoration: underline; display: block; margin-bottom: 4px;" target="_blank">
          ${project.link.replace(/^https?:\/\//, '')}
        </a>
      ` : ''}
      ${project.description ? `<p style="font-size: 8pt; color: #4b5563; margin-bottom: 4px;">${project.description}</p>` : ''}
      ${project.technologies && project.technologies.length > 0 ? `
        <div style="display: flex; flex-wrap: wrap; gap: 3px; margin-top: 4px;">
          ${project.technologies.map(tech => `
            <span style="font-size: 6pt; padding: 2px 5px; background-color: white; color: #374151; border: 1px solid #e5e7eb; border-radius: 3px;">${tech}</span>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `).join('');
  
  return `
    <div class="avoid-break" style="margin-bottom: 14px;">
      <h2 style="font-size: 11pt; font-weight: 600; color: ${styles.primaryColor}; margin-bottom: 10px; padding-bottom: 4px; border-bottom: 2px solid ${styles.primaryColor};">
        ${ICONS.projects} Proyectos
      </h2>
      ${items}
    </div>
  `;
}

function renderSummary(summary: string, styles: CVStyles): string {
  if (!summary) return '';
  
  return `
    <div class="avoid-break" style="margin-bottom: 14px;">
      <h2 style="font-size: 11pt; font-weight: 600; color: ${styles.primaryColor}; margin-bottom: 6px; padding-bottom: 4px; border-bottom: 2px solid ${styles.primaryColor};">
        ${ICONS.profile} Perfil Profesional
      </h2>
      <p style="font-size: 9pt; color: #374151; text-align: justify; line-height: 1.5;">${summary}</p>
    </div>
  `;
}

// ============================================
// PLANTILLAS INDIVIDUALES
// ============================================

// MODERN TEMPLATE
function renderModernTemplate(data: CVData, styles: CVStyles): string {
  const { personalInfo, experience, education, skills, languages, certifications, projects } = data;
  
  const photo = renderPhoto(personalInfo.photo, personalInfo.fullName, styles, '70px');
  
  const contactItems: string[] = [];
  if (personalInfo.email) contactItems.push(`${ICONS.email} ${personalInfo.email}`);
  if (personalInfo.phone) contactItems.push(`${ICONS.phone} ${personalInfo.phone}`);
  if (personalInfo.location) contactItems.push(`${ICONS.location} ${personalInfo.location}`);
  
  const contact = renderContact(contactItems);
  
  return `
    <div class="cv-page">
      <div style="margin-bottom: 16px; padding-bottom: 12px; border-bottom: 3px solid ${styles.primaryColor};">
        <div style="display: flex; align-items: flex-start; gap: 14px;">
          ${photo}
          <div style="flex: 1;">
            <h1 style="font-size: 20pt; font-weight: 700; color: ${styles.primaryColor}; margin-bottom: 4px;">${personalInfo.fullName}</h1>
            ${contact}
          </div>
        </div>
      </div>
      
      ${renderSummary(personalInfo.summary, styles)}
      ${renderExperienceTimeline(experience, styles)}
      ${renderEducationTimeline(education, styles)}
      ${renderProjects(projects, styles)}
      ${renderSkillsPills(skills, styles)}
      ${renderLanguages(languages, styles)}
      ${renderCertifications(certifications, styles)}
    </div>
  `;
}

// CLASSIC TEMPLATE
function renderClassicTemplate(data: CVData, styles: CVStyles): string {
  const { personalInfo, experience, education, skills, languages, certifications, projects } = data;
  
  const photo = renderPhoto(personalInfo.photo, personalInfo.fullName, styles, '80px');
  
  const contactItems: string[] = [];
  if (personalInfo.email) contactItems.push(personalInfo.email);
  if (personalInfo.phone) contactItems.push(personalInfo.phone);
  if (personalInfo.location) contactItems.push(personalInfo.location);
  if (personalInfo.linkedin) contactItems.push(`LinkedIn: ${personalInfo.linkedin}`);
  
  const contact = contactItems.join(' • ');
  const skillsList = skills.length > 0 ? skills.map(s => s.name).join(' • ') : '';
  
  return `
    <div class="cv-page" style="text-align: center;">
      <div style="margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid #e5e7eb;">
        ${photo ? `<div style="display: flex; justify-content: center; margin-bottom: 10px;">${photo}</div>` : ''}
        <h1 style="font-size: 20pt; font-weight: 700; color: ${styles.primaryColor}; margin-bottom: 6px;">${personalInfo.fullName}</h1>
        <div style="font-size: 8pt; color: #6b7280;">${contact}</div>
      </div>
      
      <div style="margin: 12px 0; color: ${styles.primaryColor}; letter-spacing: 6px;">• • •</div>
      
      <div style="text-align: left; max-width: 170mm; margin: 0 auto;">
        ${personalInfo.summary ? `
          <div style="margin-bottom: 14px;">
            <h2 style="font-size: 10pt; font-weight: 600; color: ${styles.primaryColor}; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 8px; padding-bottom: 3px; border-bottom: 1px solid ${styles.primaryColor}; text-align: center;">
              Objetivo Profesional
            </h2>
            <p style="font-size: 9pt; color: #374151; text-align: justify;">${personalInfo.summary}</p>
          </div>
        ` : ''}
        
        ${renderExperienceTimeline(experience, styles)}
        
        ${renderEducationTimeline(education, styles)}
        
        ${skillsList ? `
          <div style="margin-bottom: 14px;">
            <h2 style="font-size: 10pt; font-weight: 600; color: ${styles.primaryColor}; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 8px; padding-bottom: 3px; border-bottom: 1px solid ${styles.primaryColor}; text-align: center;">
              ${ICONS.skills} Competencias
            </h2>
            <p style="font-size: 9pt; color: #374151; text-align: center; line-height: 1.6;">${skillsList}</p>
          </div>
        ` : ''}
        
        ${renderLanguages(languages, styles)}
        ${renderCertifications(certifications, styles)}
        ${renderProjects(projects, styles)}
      </div>
    </div>
  `;
}

// MINIMAL TEMPLATE
function renderMinimalTemplate(data: CVData, styles: CVStyles): string {
  const { personalInfo, experience, education, skills, languages, certifications, projects } = data;
  
  const photo = renderPhoto(personalInfo.photo, personalInfo.fullName, styles, '60px');
  
  const contactItems: string[] = [];
  if (personalInfo.email) contactItems.push(personalInfo.email);
  if (personalInfo.phone) contactItems.push(personalInfo.phone);
  if (personalInfo.location) contactItems.push(personalInfo.location);
  
  return `
    <div class="cv-page">
      <div style="margin-bottom: 18px;">
        <div style="display: flex; align-items: flex-start; gap: 14px;">
          ${photo}
          <div style="flex: 1;">
            <h1 style="font-size: 18pt; font-weight: 300; color: #1f2937; letter-spacing: 0.5px; margin-bottom: 3px;">${personalInfo.fullName}</h1>
            <div style="font-size: 8pt; color: #9ca3af;">${contactItems.join(' · ')}</div>
          </div>
        </div>
      </div>
      
      ${personalInfo.summary ? `
        <div style="margin-bottom: 16px; padding: 10px; background-color: #f9fafb; border-left: 3px solid ${styles.primaryColor};">
          <p style="font-size: 9pt; color: #4b5563; line-height: 1.5;">${personalInfo.summary}</p>
        </div>
      ` : ''}
      
      ${experience.length > 0 ? `
        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 9pt; font-weight: 600; color: #d1d5db; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 10px;">
            Experiencia
          </h2>
          ${experience.map(exp => `
            <div class="avoid-break" style="display: grid; grid-template-columns: 45mm 1fr; gap: 6px; margin-bottom: 10px;">
              <div style="font-size: 8pt; color: #9ca3af;">${formatPdfDate(exp.startDate)}<br/>${exp.current ? 'Presente' : formatPdfDate(exp.endDate)}</div>
              <div>
                <h3 style="font-size: 10pt; font-weight: 600; color: #1f2937;">${exp.position}</h3>
                <p style="font-size: 8pt; color: ${styles.primaryColor};">${exp.company}</p>
                ${exp.description ? `<p style="font-size: 8pt; color: #6b7280; margin-top: 2px;">${exp.description}</p>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}
      
      ${education.length > 0 ? `
        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 9pt; font-weight: 600; color: #d1d5db; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 10px;">
            Educación
          </h2>
          ${education.map(edu => `
            <div class="avoid-break" style="display: grid; grid-template-columns: 45mm 1fr; gap: 6px; margin-bottom: 8px;">
              <div style="font-size: 8pt; color: #9ca3af;">${formatPdfDate(edu.startDate)}<br/>${edu.current ? 'Presente' : formatPdfDate(edu.endDate)}</div>
              <div>
                <h3 style="font-size: 10pt; font-weight: 600; color: #1f2937;">${edu.degree}</h3>
                <p style="font-size: 8pt; color: #6b7280;">${edu.institution}${edu.field ? ` - ${edu.field}` : ''}</p>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}
      
      ${skills.length > 0 ? `
        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 9pt; font-weight: 600; color: #d1d5db; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 8px;">
            Habilidades
          </h2>
          <p style="font-size: 9pt; color: #4b5563; line-height: 1.6;">${skills.map(s => s.name).join(', ')}</p>
        </div>
      ` : ''}
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
        <div>
          ${languages && languages.length > 0 ? `
            <div style="margin-bottom: 12px;">
              <h2 style="font-size: 9pt; font-weight: 600; color: #d1d5db; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 6px;">Idiomas</h2>
              <p style="font-size: 8pt; color: #4b5563;">${languages.map(l => `${l.name}: ${l.level}`).join(', ')}</p>
            </div>
          ` : ''}
          
          ${projects && projects.length > 0 ? `
            <div>
              <h2 style="font-size: 9pt; font-weight: 600; color: #d1d5db; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 6px;">Proyectos</h2>
              ${projects.map(p => `
                <div style="margin-bottom: 6px;">
                  <span style="font-size: 8pt; font-weight: 600; color: #1f2937;">${p.name}</span>
                  ${p.description ? `<p style="font-size: 7pt; color: #6b7280;">${p.description}</p>` : ''}
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
        
        <div>
          ${certifications && certifications.length > 0 ? `
            <div>
              <h2 style="font-size: 9pt; font-weight: 600; color: #d1d5db; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 6px;">Certificaciones</h2>
              ${certifications.map(cert => `
                <div style="margin-bottom: 4px;">
                  <span style="font-size: 8pt; color: #1f2937;">${cert.name}</span>
                  <span style="font-size: 7pt; color: #9ca3af;"> - ${cert.issuer}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

// TECH TEMPLATE
function renderTechTemplate(data: CVData, styles: CVStyles): string {
  const { personalInfo, experience, education, skills, languages, certifications, projects } = data;
  
  const textColor = getAccessibleTextColor(styles.primaryColor);
  const photo = renderPhoto(personalInfo.photo, personalInfo.fullName, styles, '75px');
  
  // Contacto section
  const contactItems: string[] = [];
  if (personalInfo.email) contactItems.push(personalInfo.email);
  if (personalInfo.phone) contactItems.push(personalInfo.phone);
  if (personalInfo.location) contactItems.push(personalInfo.location);
  
  // Links section
  const onlineItems: string[] = [];
  if (personalInfo.linkedin) {
    const linkedinUrl = personalInfo.linkedin.startsWith('http') ? personalInfo.linkedin : `https://${personalInfo.linkedin}`;
    const linkedinDisplay = personalInfo.linkedin.replace(/^https?:\/\//, '');
    onlineItems.push(`<a href="${linkedinUrl}" style="color: ${textColor}; text-decoration: underline;" target="_blank">LinkedIn: ${linkedinDisplay}</a>`);
  }
  if (personalInfo.website) {
    const websiteUrl = personalInfo.website.startsWith('http') ? personalInfo.website : `https://${personalInfo.website}`;
    const websiteDisplay = personalInfo.website.replace(/^https?:\/\//, '');
    onlineItems.push(`<a href="${websiteUrl}" style="color: ${textColor}; text-decoration: underline;" target="_blank">GitHub: ${websiteDisplay}</a>`);
  }
  
  const sidebarContact = contactItems.length > 0 ? `
    <div style="margin-bottom: 12px; text-align: left;">
      <div style="font-size: 7pt; font-weight: 600; margin-bottom: 4px; color: ${textColor}; opacity: 0.9;">Contacto</div>
      <div style="font-size: 7pt; color: ${textColor}; opacity: 0.7; line-height: 1.6;">${contactItems.join('<br/>')}</div>
    </div>
  ` : '';
  
  const sidebarOnline = onlineItems.length > 0 ? `
    <div style="text-align: left;">
      <div style="font-size: 7pt; font-weight: 600; margin-bottom: 4px; color: ${textColor}; opacity: 0.9;">Links</div>
      <div style="font-size: 7pt; color: ${textColor}; opacity: 0.7; line-height: 1.6;">${onlineItems.join('<br/>')}</div>
    </div>
  ` : '';
  
  return `
    <div style="display: flex; min-height: 297mm;">
      <div style="width: 72mm; min-height: 297mm; padding: 14px; background-color: ${styles.primaryColor}; color: ${textColor};">
        <div style="text-align: left; margin-bottom: 16px;">
          ${photo ? `<div style="display: flex; justify-content: center; margin-bottom: 10px;">${photo}</div>` : ''}
          <h1 style="font-size: 14pt; font-weight: 700; margin-bottom: 6px; color: ${textColor}; text-align: center;">${personalInfo.fullName}</h1>
          ${sidebarContact}
          ${sidebarOnline}
        </div>
        
        ${renderSkillsWithBars(skills, styles, textColor, true)}
        ${renderLanguages(languages, styles, textColor)}
        ${renderCertifications(certifications, styles, textColor)}
      </div>
      
      <div style="width: 138mm; min-height: 297mm; padding: 14px; background: white;">
        ${personalInfo.summary ? `
          <div style="margin-bottom: 14px; padding: 10px; background-color: #f9fafb; border-radius: 4px; border-left: 3px solid ${styles.primaryColor};">
            <h2 style="font-size: 11pt; font-weight: 600; color: ${styles.primaryColor}; margin-bottom: 4px;">
              ${ICONS.profile} Perfil
            </h2>
            <p style="font-size: 8pt; color: #4b5563; line-height: 1.4;">${personalInfo.summary}</p>
          </div>
        ` : ''}
        
        ${renderExperienceTimeline(experience, styles)}
        ${renderEducationTimeline(education, styles)}
        ${renderProjects(projects, styles)}
      </div>
    </div>
  `;
}

// EXECUTIVE TEMPLATE
function renderExecutiveTemplate(data: CVData, styles: CVStyles): string {
  const { personalInfo, experience, education, skills, languages, certifications, projects } = data;
  
  const photo = renderPhoto(personalInfo.photo, personalInfo.fullName, styles, '65px');
  
  const contactItems: string[] = [];
  if (personalInfo.email) contactItems.push(`${ICONS.email} ${personalInfo.email}`);
  if (personalInfo.phone) contactItems.push(`${ICONS.phone} ${personalInfo.phone}`);
  if (personalInfo.location) contactItems.push(`${ICONS.location} ${personalInfo.location}`);
  
  const summaryFirst = personalInfo.summary ? personalInfo.summary.split('.')[0] : '';
  
  return `
    <div class="cv-page">
      <div style="border-bottom: 4px solid ${styles.primaryColor}; padding-bottom: 14px; margin-bottom: 16px;">
        <div style="display: flex; align-items: flex-start; gap: 14px;">
          ${photo}
          <div style="flex: 1;">
            <h1 style="font-size: 20pt; font-weight: 700; color: #1f2937; margin-bottom: 3px; font-family: 'Georgia', serif;">${personalInfo.fullName}</h1>
            ${summaryFirst ? `<p style="font-size: 10pt; color: ${styles.primaryColor}; font-style: italic; margin-bottom: 6px;">${summaryFirst}</p>` : ''}
            <div style="font-size: 8pt; color: #6b7280;">${contactItems.join(' · ')}</div>
          </div>
        </div>
      </div>
      
      ${renderExperienceTimeline(experience, styles)}
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 6px;">
        <div>
          ${education.length > 0 ? `
            <div style="margin-bottom: 14px;">
              <h2 style="font-size: 10pt; font-weight: 600; color: ${styles.primaryColor}; margin-bottom: 8px; padding-bottom: 3px; border-bottom: 1px solid ${styles.primaryColor}; text-transform: uppercase; letter-spacing: 1px;">
                ${ICONS.education} Educación
              </h2>
              ${education.map(edu => `
                <div class="avoid-break" style="margin-bottom: 10px;">
                  <h3 style="font-size: 10pt; font-weight: 600; color: #1f2937;">${edu.degree}</h3>
                  <p style="font-size: 8pt; color: #4b5563;">${edu.institution}</p>
                  ${edu.field ? `<p style="font-size: 7pt; color: #9ca3af;">${edu.field}</p>` : ''}
                  <span style="font-size: 7pt; color: #9ca3af;">${formatPdfDate(edu.startDate)} - ${edu.current ? 'Presente' : formatPdfDate(edu.endDate)}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
          
          ${certifications && certifications.length > 0 ? `
            <div>
              <h2 style="font-size: 10pt; font-weight: 600; color: ${styles.primaryColor}; margin-bottom: 8px; padding-bottom: 3px; border-bottom: 1px solid ${styles.primaryColor}; text-transform: uppercase; letter-spacing: 1px;">
                ${ICONS.certifications} Certificaciones
              </h2>
              ${certifications.map(cert => `
                <div style="margin-bottom: 6px; padding-left: 8px; border-left: 2px solid ${styles.primaryColor};">
                  <span style="font-size: 9pt; font-weight: 600; color: #1f2937;">${cert.name}</span>
                  <p style="font-size: 8pt; color: #6b7280;">${cert.issuer}${cert.date ? ` - ${formatPdfDate(cert.date)}` : ''}</p>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
        
        <div>
          ${skills.length > 0 ? `
            <div style="margin-bottom: 14px;">
              <h2 style="font-size: 10pt; font-weight: 600; color: ${styles.primaryColor}; margin-bottom: 8px; padding-bottom: 3px; border-bottom: 1px solid ${styles.primaryColor}; text-transform: uppercase; letter-spacing: 1px;">
                ${ICONS.skills} Competencias
              </h2>
              <div style="display: flex; flex-wrap: wrap; gap: 5px;">
                ${skills.map(skill => `
                  <span style="
                    display: inline-block;
                    padding: 3px 8px;
                    border: 1px solid ${styles.primaryColor};
                    color: ${styles.primaryColor};
                    border-radius: 3px;
                    font-size: 8pt;
                    font-weight: 500;
                  ">${skill.name}</span>
                `).join('')}
              </div>
            </div>
          ` : ''}
          
          ${languages && languages.length > 0 ? `
            <div>
              <h2 style="font-size: 10pt; font-weight: 600; color: ${styles.primaryColor}; margin-bottom: 8px; padding-bottom: 3px; border-bottom: 1px solid ${styles.primaryColor}; text-transform: uppercase; letter-spacing: 1px;">
                ${ICONS.languages} Idiomas
              </h2>
              ${languages.map(lang => `
                <div style="display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dotted #e5e7eb;">
                  <span style="font-size: 9pt; color: #1f2937;">${lang.name}</span>
                  <span style="font-size: 8pt; color: #6b7280;">${lang.level}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      </div>
      
      ${renderProjects(projects, styles)}
    </div>
  `;
}

// LUXE TEMPLATE - Elegante con banda de color
function renderLuxeTemplate(data: CVData, styles: CVStyles): string {
  const { personalInfo, experience, education, skills, languages, certifications, projects } = data;
  
  const photo = renderPhoto(personalInfo.photo, personalInfo.fullName, styles, '70px');
  const headerBgColor = styles.primaryColor;
  const textOnHeader = getAccessibleTextColor(headerBgColor);
  
  const contactItems: string[] = [];
  if (personalInfo.email) contactItems.push(`${ICONS.email} ${personalInfo.email}`);
  if (personalInfo.phone) contactItems.push(`${ICONS.phone} ${personalInfo.phone}`);
  if (personalInfo.location) contactItems.push(`${ICONS.location} ${personalInfo.location}`);
  
  return `
    <div class="cv-page" style="padding: 0;">
      <!-- Header con banda de color -->
      <div style="background-color: ${headerBgColor}; color: ${textOnHeader}; padding: 20px 15mm;">
        <div style="display: flex; align-items: center; gap: 16px;">
          ${photo}
          <div style="flex: 1;">
            <h1 style="font-size: 22pt; font-weight: 700; font-family: 'Georgia', serif; letter-spacing: 0.5px; margin-bottom: 4px;">${personalInfo.fullName}</h1>
            <div style="font-size: 9pt; opacity: 0.85;">${contactItems.join(' · ')}</div>
          </div>
        </div>
        
        ${personalInfo.summary ? `
          <p style="font-size: 9pt; margin-top: 12px; opacity: 0.9; line-height: 1.5; max-width: 90%;">${personalInfo.summary}</p>
        ` : ''}
      </div>
      
      <!-- Content -->
      <div style="padding: 15mm;">
        ${renderExperienceTimeline(experience, styles)}
        
        <!-- Two columns -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 6px;">
          <div>
            ${education.length > 0 ? `
              <div style="margin-bottom: 14px;">
                <h2 style="font-size: 10pt; font-weight: 600; color: ${styles.primaryColor}; margin-bottom: 8px; padding-bottom: 3px; border-bottom: 1px solid ${styles.primaryColor};">
                  ${ICONS.education} Educación
                </h2>
                ${education.map(edu => `
                  <div class="avoid-break" style="margin-bottom: 8px;">
                    <h3 style="font-size: 9pt; font-weight: 600; color: #1f2937;">${edu.degree}</h3>
                    <p style="font-size: 8pt; color: #4b5563;">${edu.institution}</p>
                    <span style="font-size: 7pt; color: #9ca3af;">${formatPdfDate(edu.startDate)} - ${edu.current ? 'Presente' : formatPdfDate(edu.endDate)}</span>
                  </div>
                `).join('')}
              </div>
            ` : ''}
            
            ${renderCertifications(certifications, styles)}
          </div>
          
          <div>
            ${skills.length > 0 ? `
              <div style="margin-bottom: 14px;">
                <h2 style="font-size: 10pt; font-weight: 600; color: ${styles.primaryColor}; margin-bottom: 8px; padding-bottom: 3px; border-bottom: 1px solid ${styles.primaryColor};">
                  ${ICONS.skills} Habilidades
                </h2>
                <div style="display: flex; flex-wrap: wrap; gap: 4px;">
                  ${skills.map(skill => `
                    <span style="
                      display: inline-block;
                      padding: 3px 8px;
                      background-color: ${styles.primaryColor}15;
                      color: ${styles.primaryColor};
                      border-radius: 10px;
                      font-size: 8pt;
                      font-weight: 500;
                    ">${skill.name}</span>
                  `).join('')}
                </div>
              </div>
            ` : ''}
            
            ${renderLanguages(languages, styles)}
          </div>
        </div>
        
        ${renderProjects(projects, styles)}
      </div>
    </div>
  `;
}

// ============================================
// FUNCIÓN PRINCIPAL
// ============================================

export function generatePDFHtml(
  cvData: CVData, 
  styles: CVStyles, 
  template: TemplateType
): string {
  const fontUrl = getGoogleFontUrl(styles.fontFamily);
  
  let content: string;
  
  switch (template) {
    case 'modern':
      content = renderModernTemplate(cvData, styles);
      break;
    case 'classic':
      content = renderClassicTemplate(cvData, styles);
      break;
    case 'minimal':
      content = renderMinimalTemplate(cvData, styles);
      break;
    case 'tech':
      content = renderTechTemplate(cvData, styles);
      break;
    case 'executive':
      content = renderExecutiveTemplate(cvData, styles);
      break;
    case 'creative':
      content = renderLuxeTemplate(cvData, styles);
      break;
    default:
      content = renderModernTemplate(cvData, styles);
  }
  
  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${cvData.personalInfo.fullName || 'CV'} - Curriculum</title>
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="${fontUrl}" rel="stylesheet">
      <style>
        ${getBaseStyles()}
        ${getColorStyles(styles)}
      </style>
    </head>
    <body>
      ${content}
    </body>
    </html>
  `;
}
