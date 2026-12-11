import { Drama, Mic, Music, Sparkles, Trophy, type LucideIcon } from 'lucide-react';
import type { Category } from '@/lib/api';

/** Each category has its own icon and colour. Class names are written in full so Tailwind can find them. */
export const CATEGORY_STYLE: Record<Category, { icon: LucideIcon; text: string; panel: string; spotlight: string }> = {
  concert: { icon: Music, text: 'text-rose-300', panel: 'from-rose-500/35', spotlight: 'rgba(253, 164, 175, 0.25)' },
  conference: { icon: Mic, text: 'text-sky-300', panel: 'from-sky-500/35', spotlight: 'rgba(125, 211, 252, 0.25)' },
  sports: { icon: Trophy, text: 'text-emerald-300', panel: 'from-emerald-500/35', spotlight: 'rgba(110, 231, 183, 0.25)' },
  theatre: { icon: Drama, text: 'text-violet-300', panel: 'from-violet-500/35', spotlight: 'rgba(196, 181, 253, 0.25)' },
  other: { icon: Sparkles, text: 'text-amber-200', panel: 'from-amber-500/35', spotlight: 'rgba(253, 230, 138, 0.25)' },
};
