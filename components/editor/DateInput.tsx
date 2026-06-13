'use client';

import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useState, useRef, useEffect } from 'react';

interface DateInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
}

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 1950 + 6 }, (_, i) => CURRENT_YEAR + 5 - i);

export function DateInput({ value, onChange, label, placeholder, className }: DateInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse current value
  const parseDate = (dateStr: string): { year: number; month: number } | null => {
    if (!dateStr) return null;
    const match = dateStr.match(/^(\d{4})-(\d{2})$/);
    if (match) {
      return { year: parseInt(match[1]), month: parseInt(match[2]) };
    }
    return null;
  };

  const currentDate = parseDate(value);
  const [viewYear, setViewYear] = useState(currentDate?.year || CURRENT_YEAR);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleYearChange = (year: number) => {
    setViewYear(year);
  };

  const handleMonthSelect = (month: number) => {
    const monthStr = month.toString().padStart(2, '0');
    onChange(`${viewYear}-${monthStr}`);
    setIsOpen(false);
  };

  const handlePrevYear = () => {
    setViewYear(prev => Math.max(1950, prev - 1));
  };

  const handleNextYear = () => {
    setViewYear(prev => Math.min(CURRENT_YEAR + 5, prev + 1));
  };

  const formatDisplay = (dateStr: string): string => {
    if (!dateStr) return placeholder || 'Seleccionar fecha';
    const parsed = parseDate(dateStr);
    if (!parsed) return dateStr;
    return `${MONTHS[parsed.month - 1]} ${parsed.year}`;
  };

  const handleClear = () => {
    onChange('');
    setIsOpen(false);
  };

  return (
    <div className={cn("space-y-1.5", className)} ref={containerRef}>
      {label && <Label className="text-xs text-muted-foreground">{label}</Label>}
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 hover:bg-accent/50 transition-colors"
        >
          <span className={cn(!value && "text-muted-foreground")}>
            {formatDisplay(value)}
          </span>
          <Calendar className="w-4 h-4 text-muted-foreground" />
        </button>

        {isOpen && (
          <div className="absolute z-50 mt-1 w-full bg-popover border rounded-md shadow-lg p-3 animate-in fade-in-0 zoom-in-95">
            {/* Year selector */}
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={handlePrevYear}
                className="p-1 hover:bg-accent rounded transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <select
                value={viewYear}
                onChange={(e) => handleYearChange(parseInt(e.target.value))}
                className="text-sm font-medium bg-transparent border-none focus:outline-none cursor-pointer"
              >
                {YEARS.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleNextYear}
                className="p-1 hover:bg-accent rounded transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Month grid */}
            <div className="grid grid-cols-3 gap-1">
              {MONTHS.map((monthName, index) => {
                const monthNum = index + 1;
                const isSelected = currentDate?.year === viewYear && currentDate?.month === monthNum;
                return (
                  <button
                    key={monthName}
                    type="button"
                    onClick={() => handleMonthSelect(monthNum)}
                    className={cn(
                      "px-2 py-1.5 text-xs rounded transition-colors",
                      isSelected 
                        ? "bg-primary text-primary-foreground" 
                        : "hover:bg-accent"
                    )}
                  >
                    {monthName.slice(0, 3)}
                  </button>
                );
              })}
            </div>

            {/* Clear button */}
            {value && (
              <button
                type="button"
                onClick={handleClear}
                className="w-full mt-2 text-xs text-muted-foreground hover:text-foreground py-1 border-t transition-colors"
              >
                Limpiar
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
