import { differenceInMonths, format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

export function formatDate(dateString: string): string {
  if (!dateString) return '';
  try {
    const date = parseISO(dateString);
    return format(date, 'MMM yyyy', { locale: es });
  } catch {
    return dateString;
  }
}

export function calculateDuration(startDate: string, endDate: string | null, isCurrent: boolean): string {
  if (!startDate) return '';
  
  try {
    const start = parseISO(startDate);
    const end = isCurrent || !endDate ? new Date() : parseISO(endDate);
    
    const months = differenceInMonths(end, start);
    
    if (months < 1) {
      return '< 1 mes';
    } else if (months === 1) {
      return '1 mes';
    } else if (months < 12) {
      return `${months} meses`;
    } else {
      const years = Math.floor(months / 12);
      const remainingMonths = months % 12;
      
      if (remainingMonths === 0) {
        return years === 1 ? '1 año' : `${years} años`;
      } else {
        const yearText = years === 1 ? '1 año' : `${years} años`;
        const monthText = remainingMonths === 1 ? '1 mes' : `${remainingMonths} meses`;
        return `${yearText} ${monthText}`;
      }
    }
  } catch {
    return '';
  }
}

export function formatDateRange(startDate: string, endDate: string | null, isCurrent: boolean): string {
  const start = formatDate(startDate);
  const end = isCurrent ? 'Actualidad' : formatDate(endDate || '');
  
  if (!start) return '';
  if (!end || end === start) return start;
  
  return `${start} - ${end}`;
}

export function formatDateRangeWithDuration(
  startDate: string, 
  endDate: string | null, 
  isCurrent: boolean
): string {
  const range = formatDateRange(startDate, endDate, isCurrent);
  const duration = calculateDuration(startDate, endDate, isCurrent);
  
  if (!duration) return range;
  return `${range} (${duration})`;
}
