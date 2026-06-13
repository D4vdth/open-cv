import { CVData, CVStyles, TemplateType } from '@/types/cv';

interface PrintEntry {
  cvData: CVData;
  styles: CVStyles;
  template: TemplateType;
  expiresAt: number;
}

const TTL_MS = 5 * 60 * 1000;
const store = new Map<string, PrintEntry>();

function evictExpired() {
  const now = Date.now();
  for (const [id, entry] of store) {
    if (entry.expiresAt < now) store.delete(id);
  }
}

export function storePrintData(data: { cvData: CVData; styles: CVStyles; template: TemplateType }): string {
  evictExpired();
  const id = crypto.randomUUID();
  store.set(id, { ...data, expiresAt: Date.now() + TTL_MS });
  return id;
}

export function getPrintData(id: string): { cvData: CVData; styles: CVStyles; template: TemplateType } | null {
  const entry = store.get(id);
  if (!entry) return null;
  if (entry.expiresAt < Date.now()) {
    store.delete(id);
    return null;
  }
  const { expiresAt: _expiresAt, ...data } = entry;
  return data;
}
