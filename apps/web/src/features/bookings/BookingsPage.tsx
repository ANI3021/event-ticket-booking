import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapPin, TicketX } from 'lucide-react';
import { Link } from 'react-router';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { LoadError, Notice } from '@/components/feedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { CATEGORY_STYLE } from '@/features/events/categories';
import { api, type Booking } from '@/lib/api';
import { dayOfMonth, formatDateTime, formatDayAndTime, formatMoney, formatMonth, pluralise } from '@/lib/format';
import { useNow } from '@/lib/hooks';
import { cn } from '@/lib/utils';

function BookingTicket({ booking, now, onCancel }: { booking: Booking; now: number; onCancel: () => void }) {
  const { event, status, tickets, totalPrice, bookedAt } = booking;
  const cancelled = status === 'cancelled';
  const started = new Date(event.startsAt).getTime() <= now;

  return (
    <article className={cn('flex flex-col overflow-hidden rounded-2xl border bg-card sm:flex-row', cancelled && 'opacity-70')}>
      <div className={cn('flex items-baseline gap-2 bg-linear-to-br to-transparent p-5 sm:w-28 sm:flex-col sm:items-center sm:justify-center sm:gap-1', CATEGORY_STYLE[event.category].panel)}>
        <span className="text-4xl leading-none font-semibold tabular-nums">{dayOfMonth(event.startsAt)}</span>
        <span className="text-sm text-muted-foreground">{formatMonth(event.startsAt)}</span>
      </div>

      <div className="grid flex-1 content-center gap-1.5 p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="text-lg font-semibold">{event.name}</h2>
          <Badge variant={cancelled ? 'destructive' : 'secondary'}>
            {cancelled ? 'Cancelled' : started ? 'Confirmed, past' : 'Confirmed'}
          </Badge>
        </div>
        <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          {formatDayAndTime(event.startsAt)}
          <MapPin className="size-4" aria-hidden /> {event.venue}
        </p>
        <p className="text-sm text-muted-foreground">Booked {formatDateTime(bookedAt)}</p>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-dashed p-5 sm:w-52 sm:flex-col sm:items-end sm:justify-center sm:border-t-0 sm:border-l">
        <p className="sm:text-right">
          <span className="block text-lg font-semibold tabular-nums">{formatMoney(totalPrice)}</span>
          <span className="text-sm text-muted-foreground">{pluralise(tickets, 'ticket')}</span>
        </p>
        {!cancelled && !started && (
          <Button variant="outline" className="h-10" onClick={onCancel} aria-label={`Cancel booking for ${event.name}`}>
            Cancel
          </Button>
        )}
      </div>
    </article>
  );
}

export function BookingsPage() {
  const now = useNow();
  const [cancelling, setCancelling] = useState<Booking | null>(null);
  const bookings = useQuery({ queryKey: ['bookings'], queryFn: api.findMyBookings });

  return (
    <div className="grid gap-6">
      <h1 className="text-3xl font-semibold tracking-tight">My bookings</h1>

      {bookings.isPending && (
        <div className="grid gap-4" aria-label="Loading bookings">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
      )}
      {bookings.isError && <LoadError error={bookings.error} onRetry={() => void bookings.refetch()} />}
      {bookings.data?.length === 0 && (
        <Notice icon={TicketX} title="No bookings yet">
          <p className="mb-4">Tickets you book will be kept here.</p>
          <Button asChild className="h-10 px-5">
            <Link to="/">Browse events</Link>
          </Button>
        </Notice>
      )}
      <div className="grid gap-4">
        {bookings.data?.map((booking) => (
          <BookingTicket key={booking.id} booking={booking} now={now} onCancel={() => setCancelling(booking)} />
        ))}
      </div>

      {cancelling && (
        <ConfirmDialog
          title="Cancel this booking?"
          confirmLabel="Yes, cancel it"
          declineLabel="Keep it"
          successMessage="Booking cancelled"
          onConfirm={() => api.cancelBooking(cancelling.id)}
          onClose={() => setCancelling(null)}
        >
          You will give up {pluralise(cancelling.tickets, 'ticket')} for {cancelling.event.name}. This cannot be undone.
        </ConfirmDialog>
      )}
    </div>
  );
}
