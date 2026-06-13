import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font } from '@react-pdf/renderer';
import { CVData, CVStyles, TemplateType } from '@/types/cv';

// Registrar fuentes
Font.register({
  family: 'Inter',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff2', fontWeight: 400 },
    { src: 'https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuI6fAZ9hjp-Ek-_EeA.woff2', fontWeight: 600 },
    { src: 'https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuFuYAZ9hjp-Ek-_EeA.woff2', fontWeight: 700 },
  ],
});

Font.register({
  family: 'Roboto',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxP.woff2', fontWeight: 400 },
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOlCnqEu92Fr1MmWUlfBBc9.woff2', fontWeight: 700 },
  ],
});

const createStyles = (styles: CVStyles) => {
  const primaryColor = styles.primaryColor || '#2563eb';
  
  return StyleSheet.create({
    page: {
      flexDirection: 'column',
      backgroundColor: '#FFFFFF',
      fontFamily: styles.fontFamily || 'Inter',
      fontSize: 10,
      padding: 0,
    },
    // Modern Template Styles
    modernHeader: {
      backgroundColor: primaryColor,
      padding: 20,
      marginBottom: 15,
    },
    modernName: {
      fontSize: 22,
      fontWeight: 700,
      color: '#FFFFFF',
      marginBottom: 3,
    },
    modernTitle: {
      fontSize: 12,
      color: 'rgba(255,255,255,0.9)',
      marginBottom: 8,
    },
    modernContact: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
      fontSize: 9,
      color: 'rgba(255,255,255,0.85)',
    },
    modernContent: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      gap: 15,
    },
    modernMain: {
      flex: 2,
    },
    modernSidebar: {
      flex: 1,
      backgroundColor: '#F8FAFC',
      padding: 15,
      borderRadius: 8,
    },
    section: {
      marginBottom: 15,
    },
    sectionTitle: {
      fontSize: 12,
      fontWeight: 700,
      color: primaryColor,
      marginBottom: 8,
      paddingBottom: 4,
      borderBottomWidth: 1,
      borderBottomColor: primaryColor,
    },
    sectionTitle2: {
      fontSize: 11,
      fontWeight: 600,
      color: '#1E293B',
      marginBottom: 6,
    },
    text: {
      fontSize: 10,
      color: '#334155',
      lineHeight: 1.4,
      marginBottom: 3,
    },
    textSmall: {
      fontSize: 9,
      color: '#64748B',
    },
    label: {
      fontSize: 8,
      color: '#94A3B8',
      marginBottom: 2,
    },
    skillItem: {
      marginBottom: 6,
    },
    skillName: {
      fontSize: 9,
      fontWeight: 600,
      color: '#1E293B',
    },
    skillLevel: {
      fontSize: 8,
      color: '#64748B',
    },
    experienceItem: {
      marginBottom: 12,
    },
    companyName: {
      fontSize: 11,
      fontWeight: 600,
      color: '#1E293B',
    },
    jobTitle: {
      fontSize: 10,
      color: '#475569',
    },
    date: {
      fontSize: 8,
      color: '#94A3B8',
      marginBottom: 4,
    },
    // Classic Template
    classicHeader: {
      backgroundColor: '#F1F5F9',
      padding: 25,
      marginBottom: 20,
    },
    classicName: {
      fontSize: 24,
      fontWeight: 700,
      color: '#1E293B',
      textAlign: 'center',
      marginBottom: 8,
    },
    classicContact: {
      flexDirection: 'row',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: 15,
      fontSize: 9,
      color: '#475569',
    },
    classicContent: {
      paddingHorizontal: 30,
    },
    // Minimal Template
    minimalPage: {
      padding: 40,
    },
    minimalName: {
      fontSize: 28,
      fontWeight: 700,
      color: '#000000',
      marginBottom: 4,
    },
    minimalTitle: {
      fontSize: 12,
      color: '#666666',
      marginBottom: 20,
    },
    minimalSection: {
      marginBottom: 20,
    },
    minimalSectionTitle: {
      fontSize: 11,
      fontWeight: 600,
      color: '#000000',
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: 10,
      paddingBottom: 4,
      borderBottomWidth: 1,
      borderBottomColor: '#000000',
    },
    // Tech Template
    techHeader: {
      backgroundColor: '#0F172A',
      padding: 25,
      marginBottom: 20,
    },
    techName: {
      fontSize: 26,
      fontWeight: 700,
      color: '#FFFFFF',
      marginBottom: 4,
    },
    techTitle: {
      fontSize: 14,
      color: '#38BDF8',
      marginBottom: 12,
    },
    techContact: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 15,
      fontSize: 9,
      color: '#94A3B8',
    },
    techContent: {
      paddingHorizontal: 25,
    },
    techSectionTitle: {
      fontSize: 12,
      fontWeight: 600,
      color: '#38BDF8',
      marginBottom: 8,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    techSkill: {
      backgroundColor: '#1E293B',
      padding: '6 10',
      borderRadius: 4,
      marginRight: 6,
      marginBottom: 6,
    },
    techSkillText: {
      fontSize: 9,
      color: '#E2E8F0',
    },
  });
};

// Componentes de secciones
const PersonalInfoPDF = ({ data, styles }: { data: CVData['personalInfo']; styles: CVStyles }) => {
  const s = createStyles(styles);
  
  return (
    <View>
      <Text style={s.modernName}>{data.fullName || 'Tu Nombre'}</Text>
      <Text style={s.modernTitle}>{data.summary?.substring(0, 60) || 'Profesional'}</Text>
      <View style={s.modernContact}>
        {data.email && <Text>✉ {data.email}</Text>}
        {data.phone && <Text>☎ {data.phone}</Text>}
        {data.location && <Text>📍 {data.location}</Text>}
        {data.linkedin && <Text>linkedin: {data.linkedin}</Text>}
        {data.website && <Text>web: {data.website}</Text>}
      </View>
    </View>
  );
};

const ExperiencePDF = ({ data, styles }: { data: CVData['experience']; styles: CVStyles }) => {
  const s = createStyles(styles);
  
  if (!data || data.length === 0) return null;
  
  return (
    <View style={s.section}>
      <Text style={s.sectionTitle}>▸ Experiencia</Text>
      {data.map((exp) => (
        <View key={exp.id} style={s.experienceItem}>
          <Text style={s.companyName}>{exp.company}</Text>
          <Text style={s.jobTitle}>{exp.position}</Text>
          <Text style={s.date}>
            {exp.startDate ? exp.startDate.substring(0, 7) : ''} - 
            {exp.current ? 'Actualidad' : (exp.endDate ? exp.endDate.substring(0, 7) : '')}
          </Text>
          {exp.description && (
            <Text style={s.text}>{exp.description.substring(0, 200)}</Text>
          )}
        </View>
      ))}
    </View>
  );
};

const EducationPDF = ({ data, styles }: { data: CVData['education']; styles: CVStyles }) => {
  const s = createStyles(styles);
  
  if (!data || data.length === 0) return null;
  
  return (
    <View style={s.section}>
      <Text style={s.sectionTitle}>▸ Educación</Text>
      {data.map((edu) => (
        <View key={edu.id} style={s.experienceItem}>
          <Text style={s.companyName}>{edu.institution}</Text>
          <Text style={s.jobTitle}>{edu.degree}</Text>
          {edu.field && <Text style={s.textSmall}>{edu.field}</Text>}
          {edu.startDate && (
            <Text style={s.date}>
              {edu.startDate.substring(0, 7)} - {edu.endDate?.substring(0, 7) || 'Actual'}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
};

const SkillsPDF = ({ data, styles }: { data: CVData['skills']; styles: CVStyles }) => {
  const s = createStyles(styles);
  
  if (!data || data.length === 0) return null;
  
  const technical = data.filter(s => s.category === 'tecnica' || s.category === 'técnica' || !s.category);
  const soft = data.filter(s => s.category === 'blanda');
  
  return (
    <View style={s.section}>
      <Text style={s.sectionTitle}>⚙ Habilidades</Text>
      {technical.length > 0 && (
        <>
          <Text style={s.label}>Habilidades Técnicas:</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
            {technical.map((skill) => (
              <Text key={skill.id} style={s.textSmall}>
                • {skill.name} ({skill.level})
              </Text>
            ))}
          </View>
        </>
      )}
      {soft.length > 0 && (
        <>
          <Text style={s.label}>Habilidades Blandas:</Text>
          <Text style={s.textSmall}>{soft.map(s => s.name).join(' • ')}</Text>
        </>
      )}
    </View>
  );
};

const ProjectsPDF = ({ data, styles }: { data: CVData['projects']; styles: CVStyles }) => {
  const s = createStyles(styles);
  
  if (!data || data.length === 0) return null;
  
  return (
    <View style={s.section}>
      <Text style={s.sectionTitle}>▸ Proyectos</Text>
      {data.map((project) => (
        <View key={project.id} style={s.experienceItem}>
          <Text style={s.companyName}>{project.name}</Text>
          {project.description && (
            <Text style={s.text}>{project.description.substring(0, 150)}</Text>
          )}
          {project.technologies && project.technologies.length > 0 && (
            <Text style={s.textSmall}>
              Tech: {project.technologies.join(', ')}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
};

const LanguagesPDF = ({ data, styles }: { data: CVData['languages']; styles: CVStyles }) => {
  const s = createStyles(styles);
  
  if (!data || data.length === 0) return null;
  
  return (
    <View style={s.section}>
      <Text style={s.sectionTitle}>▪ Idiomas</Text>
      {data.map((lang) => (
        <View key={lang.id} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 }}>
          <Text style={s.text}>{lang.name}</Text>
          <Text style={s.textSmall}>{lang.level}</Text>
        </View>
      ))}
    </View>
  );
};

// Plantilla Modern
export const ModernPDFDocument = ({ data, styles }: { data: CVData; styles: CVStyles }) => {
  const s = createStyles(styles);
  
  return (
    <Document>
      <Page size="A4" style={s.page}>
        <View style={s.modernHeader}>
          <PersonalInfoPDF data={data.personalInfo} styles={styles} />
        </View>
        <View style={s.modernContent}>
          <View style={s.modernMain}>
            <ExperiencePDF data={data.experience} styles={styles} />
            <EducationPDF data={data.education} styles={styles} />
            <ProjectsPDF data={data.projects} styles={styles} />
          </View>
          <View style={s.modernSidebar}>
            <SkillsPDF data={data.skills} styles={styles} />
            <LanguagesPDF data={data.languages} styles={styles} />
          </View>
        </View>
      </Page>
    </Document>
  );
};

// Plantilla Classic
export const ClassicPDFDocument = ({ data, styles }: { data: CVData; styles: CVStyles }) => {
  const s = createStyles(styles);
  
  return (
    <Document>
      <Page size="A4" style={s.page}>
        <View style={s.classicHeader}>
          <Text style={s.classicName}>{data.personalInfo?.fullName || 'Tu Nombre'}</Text>
          <View style={s.classicContact}>
            {data.personalInfo?.email && <Text>{data.personalInfo.email}</Text>}
            {data.personalInfo?.phone && <Text>{data.personalInfo.phone}</Text>}
            {data.personalInfo?.location && <Text>{data.personalInfo.location}</Text>}
          </View>
        </View>
        <View style={s.classicContent}>
          {data.personalInfo?.summary && (
            <View style={s.section}>
              <Text style={s.sectionTitle2}>Perfil Profesional</Text>
              <Text style={s.text}>{data.personalInfo.summary}</Text>
            </View>
          )}
          <ExperiencePDF data={data.experience} styles={styles} />
          <EducationPDF data={data.education} styles={styles} />
          <SkillsPDF data={data.skills} styles={styles} />
          <LanguagesPDF data={data.languages} styles={styles} />
        </View>
      </Page>
    </Document>
  );
};

// Plantilla Minimal
export const MinimalPDFDocument = ({ data, styles }: { data: CVData; styles: CVStyles }) => {
  const s = createStyles(styles);
  
  return (
    <Document>
      <Page size="A4" style={{ ...s.page, ...s.minimalPage }}>
        <Text style={s.minimalName}>{data.personalInfo?.fullName || 'Tu Nombre'}</Text>
        <Text style={s.minimalTitle}>{data.personalInfo?.summary?.substring(0, 80) || 'Profesional'}</Text>
        
        <View style={s.minimalSection}>
          <Text style={s.minimalSectionTitle}>EXPERIENCIA</Text>
          {data.experience?.map((exp) => (
            <View key={exp.id} style={{ marginBottom: 10 }}>
              <Text style={{ fontSize: 11, fontWeight: 600 }}>{exp.position} - {exp.company}</Text>
              <Text style={{ fontSize: 9, color: '#666' }}>
                {exp.startDate?.substring(0, 7)} - {exp.current ? 'Actual' : exp.endDate?.substring(0, 7)}
              </Text>
              {exp.description && <Text style={{ fontSize: 10, marginTop: 2 }}>{exp.description.substring(0, 100)}</Text>}
            </View>
          ))}
        </View>
        
        <View style={s.minimalSection}>
          <Text style={s.minimalSectionTitle}>EDUCACIÓN</Text>
          {data.education?.map((edu) => (
            <View key={edu.id} style={{ marginBottom: 8 }}>
              <Text style={{ fontSize: 11, fontWeight: 600 }}>{edu.degree} - {edu.institution}</Text>
            </View>
          ))}
        </View>
        
        <View style={s.minimalSection}>
          <Text style={s.minimalSectionTitle}>HABILIDADES</Text>
          <Text style={{ fontSize: 10 }}>{data.skills?.map(s => s.name).join(' • ') || ''}</Text>
        </View>
      </Page>
    </Document>
  );
};

// Plantilla Tech
export const TechPDFDocument = ({ data, styles }: { data: CVData; styles: CVStyles }) => {
  const s = createStyles(styles);
  
  return (
    <Document>
      <Page size="A4" style={s.page}>
        <View style={s.techHeader}>
          <Text style={s.techName}>{data.personalInfo?.fullName || 'Tu Nombre'}</Text>
          <Text style={s.techTitle}>{data.personalInfo?.summary?.substring(0, 50) || 'Desarrollador'}</Text>
          <View style={s.techContact}>
            {data.personalInfo?.email && <Text>{data.personalInfo.email}</Text>}
            {data.personalInfo?.phone && <Text>{data.personalInfo.phone}</Text>}
            {data.personalInfo?.location && <Text>{data.personalInfo.location}</Text>}
            {data.personalInfo?.linkedin && <Text>linkedin: {data.personalInfo.linkedin}</Text>}
          </View>
        </View>
        <View style={s.techContent}>
          <ExperiencePDF data={data.experience} styles={styles} />
          <View style={s.section}>
            <Text style={s.techSectionTitle}>TECH STACK</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {data.skills?.map((skill) => (
                <View key={skill.id} style={s.techSkill}>
                  <Text style={s.techSkillText}>{skill.name}</Text>
                </View>
              ))}
            </View>
          </View>
          <ProjectsPDF data={data.projects} styles={styles} />
        </View>
      </Page>
    </Document>
  );
};

// Función para obtener el documento según la plantilla
export function getPDFDocument(template: TemplateType, data: CVData, styles: CVStyles) {
  switch (template) {
    case 'modern':
      return <ModernPDFDocument data={data} styles={styles} />;
    case 'classic':
      return <ClassicPDFDocument data={data} styles={styles} />;
    case 'minimal':
      return <MinimalPDFDocument data={data} styles={styles} />;
    case 'tech':
      return <TechPDFDocument data={data} styles={styles} />;
    default:
      return <ModernPDFDocument data={data} styles={styles} />;
  }
}