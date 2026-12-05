import {
  BookOpen,
  CalendarDays,
  Columns3,
  Luggage,
  type LucideIcon,
  Sparkles,
} from 'lucide-react-native';

import type { TemplateIcon } from '../model/template.types';

// Ícone Lucide de cada modelo (o fundo e a cor escura vêm dos acentos, labelToneClass e
// labelInkColor do Chip).
export const templateIcons: Record<TemplateIcon, LucideIcon> = {
  book: BookOpen,
  calendar: CalendarDays,
  sparkles: Sparkles,
  luggage: Luggage,
  columns: Columns3,
};
