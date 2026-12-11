import { useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { CalendarX2 } from 'lucide-react';
import { LoadError, Notice } from '@/components/feedback';
import Aurora from '@/components/reactbits/Aurora';
import CountUp from '@/components/reactbits/CountUp';
import SplitText from '@/components/reactbits/SplitText';
import { Skeleton } from '@/components/ui/skeleton';
import { api, type Event } from '@/lib/api';
import { useDebounced, useNow } from '@/lib/hooks';
import { BookDialog } from './BookDialog';
import { EventCard } from './EventCard';
import { EventFilters, NO_FILTERS, toSearch } from './EventFilters';

export function EventsPage() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [selected, setSelected] = useState<Event | null>(null);
  const now = useNow();
  const search = useDebounced(useMemo(() => toSearch(filters), [filters]));
  const searching = Object.keys(search).length > 0;

  const events = useQuery({
    queryKey: ['events', search],
    queryFn: () => api.findEvents(search),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="grid gap-8">
      <section className="relative overflow-hidden rounded-3xl border px-6 py-14 sm:px-12 sm:py-20">
        <div className="absolute inset-0 opacity-50">
          <Aurora colorStops={['#f6b73c', '#d6457a', '#6d3bd1']} amplitude={1} speed={0.5} />
        </div>
        <div className="relative grid max-w-2xl gap-4">
          <h1 className="text-4xl leading-tight font-semibold tracking-tight sm:text-6xl">
            <SplitText text="Find your next night out" tag="span" splitType="words" textAlign="left" />
          </h1>
          {events.data && (
            <p className="text-lg text-foreground/85">
              <CountUp to={events.data.length} duration={0.8} className="font-semibold text-primary tabular-nums" />{' '}
              {events.data.length === 1 ? 'event' : 'events'} {searching ? 'found' : 'coming up'}
            </p>
          )}
        </div>
      </section>

      <EventFilters filters={filters} onChange={setFilters} />

      {events.isPending && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading events">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-72 rounded-2xl" />
          ))}
        </div>
      )}
      {events.isError && <LoadError error={events.error} onRetry={() => void events.refetch()} />}
      {events.data?.length === 0 && (
        <Notice icon={CalendarX2} title={searching ? 'No events match' : 'No upcoming events'}>
          {searching ? 'Try a different name, or clear some filters.' : 'New events will show up here.'}
        </Notice>
      )}
      {!!events.data?.length && (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.data.map((event) => (
            <li key={event.id}>
              <EventCard event={event} now={now} onBook={setSelected} />
            </li>
          ))}
        </ul>
      )}

      {selected && <BookDialog event={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
