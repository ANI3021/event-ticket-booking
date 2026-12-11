import { Clock, MapPin } from 'lucide-react';
import SpotlightCard from '@/components/reactbits/SpotlightCard';
import { Button } from '@/components/ui/button';
import type { Event } from '@/lib/api';
import { capitalise, dayOfMonth, formatDayAndTime, formatMoney, formatMonth, pluralise } from '@/lib/format';
import { cn } from '@/lib/utils';
import { CATEGORY_STYLE } from './categories';

const FEW_SEATS = 10;

interface EventCardProps {
  event: Event;
  now: number;
  onBook: (event: Event) => void;
}

export function EventCard({ event, now, onBook }: EventCardProps) {
  const { icon: Icon, text, panel, spotlight } = CATEGORY_STYLE[event.category];
  const soldOut = event.seatsAvailable === 0;
  const started = new Date(event.startsAt).getTime() <= now;
  const unavailable = started ? 'Already started' : soldOut ? 'Sold out' : null;

  return (
    <SpotlightCard spotlightColor={spotlight} className="h-full rounded-2xl! border bg-card p-0!">
      <article className="flex h-full flex-col">
        <div className={cn('flex items-start justify-between bg-linear-to-br to-transparent p-5', panel)}>
          <div className="leading-none">
            <span className="block text-4xl font-semibold tabular-nums">{dayOfMonth(event.startsAt)}</span>
            <span className="mt-1 block text-sm text-muted-foreground">{formatMonth(event.startsAt)}</span>
          </div>
          <span className={cn('flex items-center gap-1.5 text-sm font-medium', text)}>
            <Icon className="size-4" aria-hidden />
            {capitalise(event.category)}
          </span>
        </div>

        <div className="flex flex-1 flex-col gap-2 p-5 pt-2">
          <h3 className="text-lg leading-snug font-semibold text-balance">{event.name}</h3>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="size-4 shrink-0" aria-hidden /> {formatDayAndTime(event.startsAt)}
          </p>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4 shrink-0" aria-hidden /> {event.venue}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-dashed p-5">
          <div>
            <p className="font-semibold tabular-nums">{formatMoney(event.price)}</p>
            {!soldOut && (
              <p className={cn('text-sm', event.seatsAvailable <= FEW_SEATS ? 'text-primary' : 'text-muted-foreground')}>
                {pluralise(event.seatsAvailable, 'seat')} left
              </p>
            )}
          </div>
          <Button
            className="h-10 px-5"
            variant={unavailable ? 'secondary' : 'default'}
            disabled={unavailable !== null}
            aria-label={unavailable ? `${event.name}: ${unavailable.toLowerCase()}` : `Book ${event.name}`}
            onClick={() => onBook(event)}
          >
            {unavailable ?? 'Book'}
          </Button>
        </div>
      </article>
    </SpotlightCard>
  );
}
