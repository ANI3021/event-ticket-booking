import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Armchair, CalendarPlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { LoadError, Notice } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { api, type Event } from '@/lib/api';
import { capitalise, formatDateTime, formatMoney, pluralise } from '@/lib/format';
import { AddSeatsDialog } from './AddSeatsDialog';
import { EventFormDialog } from './EventFormDialog';

type OpenDialog = { kind: 'add' } | { kind: 'edit' | 'seats' | 'delete'; event: Event } | null;

export function AdminPage() {
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const close = () => setDialog(null);
  const events = useQuery({ queryKey: ['events', {}], queryFn: () => api.findEvents({}) });

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Manage events</h1>
        <Button className="h-10 px-4" onClick={() => setDialog({ kind: 'add' })}>
          <Plus /> Add event
        </Button>
      </div>

      {events.isPending && <Skeleton className="h-72 rounded-2xl" aria-label="Loading events" />}
      {events.isError && <LoadError error={events.error} onRetry={() => void events.refetch()} />}
      {events.data?.length === 0 && (
        <Notice icon={CalendarPlus} title="No upcoming events">
          Add your first event to start selling tickets.
        </Notice>
      )}
      {!!events.data?.length && (
        <div className="overflow-hidden rounded-2xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Event</TableHead>
                <TableHead className="hidden md:table-cell">Date and time</TableHead>
                <TableHead className="hidden lg:table-cell">Category</TableHead>
                <TableHead className="hidden text-right md:table-cell">Price</TableHead>
                <TableHead className="hidden text-right md:table-cell">Seats left</TableHead>
                <TableHead className="pr-5 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.data.map((event) => (
                <TableRow key={event.id}>
                  <TableCell className="py-3 pl-5 whitespace-normal">
                    <span className="block font-medium">{event.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {event.code}, {event.venue}
                    </span>
                    <span className="block text-sm text-muted-foreground md:hidden">
                      {formatDateTime(event.startsAt)}, {formatMoney(event.price)}, {pluralise(event.seatsAvailable, 'seat')} left
                    </span>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{formatDateTime(event.startsAt)}</TableCell>
                  <TableCell className="hidden lg:table-cell">{capitalise(event.category)}</TableCell>
                  <TableCell className="hidden text-right tabular-nums md:table-cell">{formatMoney(event.price)}</TableCell>
                  <TableCell className="hidden text-right tabular-nums md:table-cell">{event.seatsAvailable}</TableCell>
                  <TableCell className="pr-3 text-right whitespace-nowrap sm:pr-5">
                    <Button variant="ghost" size="icon" className="size-10" title="Add seats" aria-label={`Add seats to ${event.name}`} onClick={() => setDialog({ kind: 'seats', event })}>
                      <Armchair />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-10" title="Edit" aria-label={`Edit ${event.name}`} onClick={() => setDialog({ kind: 'edit', event })}>
                      <Pencil />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-10 text-destructive" title="Delete" aria-label={`Delete ${event.name}`} onClick={() => setDialog({ kind: 'delete', event })}>
                      <Trash2 />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {dialog?.kind === 'add' && <EventFormDialog onClose={close} />}
      {dialog?.kind === 'edit' && <EventFormDialog event={dialog.event} onClose={close} />}
      {dialog?.kind === 'seats' && <AddSeatsDialog event={dialog.event} onClose={close} />}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title={`Delete ${dialog.event.name}?`}
          confirmLabel="Yes, delete it"
          declineLabel="Keep it"
          successMessage="Event deleted"
          onConfirm={() => api.deleteEvent(dialog.event.id)}
          onClose={close}
        >
          It will disappear for everyone. Events with confirmed bookings cannot be deleted.
        </ConfirmDialog>
      )}
    </div>
  );
}
