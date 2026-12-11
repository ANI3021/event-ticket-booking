import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Field, FormError } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { api, type Event } from '@/lib/api';
import { pluralise } from '@/lib/format';

export function AddSeatsDialog({ event, onClose }: { event: Event; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const seats = Number(text);
  const valid = Number.isInteger(seats) && seats >= 1;

  const add = useMutation({
    mutationFn: () => api.addSeats(event.id, seats),
    onSuccess: () => {
      toast.success(`Added ${pluralise(seats, 'seat')} to ${event.name}`);
      void queryClient.invalidateQueries({ queryKey: ['events'] });
      onClose();
    },
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{event.name}</DialogTitle>
          <DialogDescription>{pluralise(event.seatsAvailable, 'seat')} available now</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={(submitted) => {
            submitted.preventDefault();
            if (valid) add.mutate();
          }}
        >
          <FormError error={add.error} />
          <Field id="seats-to-add" label="Seats to add">
            <Input id="seats-to-add" type="number" min={1} step={1} className="h-11" value={text} onChange={(change) => setText(change.target.value)} />
          </Field>
          <Button type="submit" className="h-11" disabled={!valid || add.isPending}>
            Add seats
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
