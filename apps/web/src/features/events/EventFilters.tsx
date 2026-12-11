import { useId, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CATEGORIES, type EventSearch } from '@/lib/api';
import { capitalise } from '@/lib/format';
import { cn } from '@/lib/utils';
import { CATEGORY_STYLE } from './categories';

export type Filters = Record<'name' | 'venue' | 'category' | 'dateFrom' | 'dateTo' | 'minPrice' | 'maxPrice', string>;

export const NO_FILTERS: Filters = { name: '', venue: '', category: '', dateFrom: '', dateTo: '', minPrice: '', maxPrice: '' };

/** Keeps only the filters in use, turning local calendar days into exact times. */
export function toSearch({ dateFrom, dateTo, ...rest }: Filters): EventSearch {
  const all: EventSearch = {
    ...rest,
    dateFrom: dateFrom && new Date(`${dateFrom}T00:00:00`).toISOString(),
    dateTo: dateTo && new Date(`${dateTo}T23:59:59.999`).toISOString(),
  };
  return Object.fromEntries(Object.entries(all).filter(([, value]) => value));
}

interface EventFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

const MORE_FIELDS = [
  { key: 'venue', label: 'Venue', type: 'text' },
  { key: 'dateFrom', label: 'From date', type: 'date' },
  { key: 'dateTo', label: 'To date', type: 'date' },
  { key: 'minPrice', label: 'Lowest price', type: 'number' },
  { key: 'maxPrice', label: 'Highest price', type: 'number' },
] as const;

export function EventFilters({ filters, onChange }: EventFiltersProps) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const set = (key: keyof Filters, value: string) => onChange({ ...filters, [key]: value });
  const hiddenInUse = MORE_FIELDS.filter(({ key }) => filters[key]).length;
  const anyInUse = Object.values(filters).some(Boolean);

  return (
    <section className="grid gap-4" aria-label="Find events">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            aria-label="Event name"
            placeholder="Search events by name"
            className="h-11 pl-9"
            value={filters.name}
            onChange={(change) => set('name', change.target.value)}
          />
        </div>
        <Button variant="outline" className="h-11 px-4" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          <SlidersHorizontal />
          <span className="max-sm:sr-only">Filters</span>
          {hiddenInUse > 0 && <span className="text-primary tabular-nums">({hiddenInUse})</span>}
        </Button>
      </div>

      {expanded && (
        <div className="grid gap-4 rounded-2xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5">
          {MORE_FIELDS.map(({ key, label, type }) => (
            <div key={key} className="grid gap-2">
              <Label htmlFor={`${id}-${key}`}>{label}</Label>
              <Input
                id={`${id}-${key}`}
                type={type}
                min={type === 'number' ? 0 : undefined}
                className="h-10"
                value={filters[key]}
                onChange={(change) => set(key, change.target.value)}
              />
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((category) => {
          const { icon: Icon, text } = CATEGORY_STYLE[category];
          const active = filters.category === category;
          return (
            <Button
              key={category}
              variant={active ? 'secondary' : 'ghost'}
              className={cn('h-10 rounded-full border-border px-4', active && `border-current ${text}`)}
              aria-pressed={active}
              onClick={() => set('category', active ? '' : category)}
            >
              <Icon className={text} aria-hidden />
              {capitalise(category)}
            </Button>
          );
        })}
        {anyInUse && (
          <Button variant="ghost" className="h-10" onClick={() => onChange(NO_FILTERS)}>
            <X /> Clear all
          </Button>
        )}
      </div>
    </section>
  );
}
