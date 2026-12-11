import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LoaderCircle, Minus, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { FormError } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api, type Event } from '@/lib/api';
import { formatDateTime, formatMoney, pluralise } from '@/lib/format';

export function BookDialog({ event, onClose }: { event: Event; onClose: () => void }) {
  const queryClient = useQueryClient();
  // Kept as text so the field can be emptied while typing.
  const [text, setText] = useState('1');
  const tickets = Number(text);
  const valid = Number.isInteger(tickets) && tickets >= 1 && tickets <= event.seatsAvailable;

  const book = useMutation({
    mutationFn: () => api.bookTickets(event.id, tickets),
    onSuccess: () => {
      toast.success(`Booked ${pluralise(tickets, 'ticket')} for ${event.name}`);
      onClose();
    },
    // Refresh after a refusal too, since the seats shown may be out of date.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['events'] });
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });

  const step = (by: number) => setText(String(Math.min(event.seatsAvailable, Math.max(1, (Math.floor(tickets) || 0) + by))));

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="pr-6 text-lg">{event.name}</DialogTitle>
          <DialogDescription>
            {formatDateTime(event.startsAt)} at {event.venue}
          </DialogDescription>
        </DialogHeader>

        <form
          className="grid gap-5"
          onSubmit={(submitted) => {
            submitted.preventDefault();
            if (valid) book.mutate();
          }}
        >
          <FormError error={book.error} />
          <div className="grid gap-2">
            <Label htmlFor="tickets">Tickets</Label>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="size-11" aria-label="Fewer tickets" disabled={tickets <= 1} onClick={() => step(-1)}>
                <Minus />
              </Button>
              <Input
                id="tickets"
                inputMode="numeric"
                className="h-11 text-center text-lg tabular-nums"
                value={text}
                aria-invalid={!valid}
                aria-describedby="tickets-help"
                onChange={(change) => setText(change.target.value.trim())}
              />
              <Button type="button" variant="outline" className="size-11" aria-label="More tickets" disabled={tickets >= event.seatsAvailable} onClick={() => step(1)}>
                <Plus />
              </Button>
            </div>
            <p id="tickets-help" className={valid ? 'text-sm text-muted-foreground' : 'text-sm text-destructive'}>
              Choose a whole number from 1 to {event.seatsAvailable}
            </p>
          </div>

          <div className="flex items-baseline justify-between border-t border-dashed pt-4">
            <span className="text-muted-foreground">Total</span>
            <span className="text-2xl font-semibold tabular-nums" data-testid="total" aria-live="polite">
              {valid ? formatMoney(event.price * tickets) : '-'}
            </span>
          </div>

          <Button type="submit" className="h-11" disabled={!valid || book.isPending}>
            {book.isPending && <LoaderCircle className="animate-spin" />}
            {valid ? `Book ${pluralise(tickets, 'ticket')}` : 'Book'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
