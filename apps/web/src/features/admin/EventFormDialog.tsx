import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Field, FormError } from '@/components/feedback';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { api, CATEGORIES, type Event } from '@/lib/api';
import { capitalise, toLocalInput } from '@/lib/format';

const required = (max: number) => z.string().trim().min(1, 'This is required').max(max, `Use at most ${max} characters`);

const formSchema = z.object({
  name: required(150),
  code: required(30),
  venue: required(150),
  category: z.enum(CATEGORIES),
  startsAt: z
    .string()
    .min(1, 'Choose a date and time')
    .refine((value) => new Date(value).getTime() > Date.now(), 'Choose a time in the future'),
  price: z.string().regex(/^\d{1,7}(\.\d{1,2})?$/, 'Enter a price, such as 499 or 499.50'),
  seats: z.string().regex(/^\d{1,9}$/, 'Enter a whole number'),
});

type EventForm = z.infer<typeof formSchema>;

/** Adds a new event, or edits the one given. */
export function EventFormDialog({ event, onClose }: { event?: Event; onClose: () => void }) {
  const queryClient = useQueryClient();
  const form = useForm<EventForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: event?.name ?? '',
      code: event?.code ?? '',
      venue: event?.venue ?? '',
      category: event?.category ?? 'concert',
      startsAt: event ? toLocalInput(event.startsAt) : '',
      price: event ? String(event.price) : '',
      seats: event ? String(event.seatsAvailable) : '',
    },
  });
  const { errors } = form.formState;

  const save = useMutation({
    mutationFn: ({ seats, price, startsAt, ...details }: EventForm) => {
      const changes = { ...details, price: Number(price), startsAt: new Date(startsAt).toISOString() };
      return event ? api.updateEvent(event.id, changes) : api.createEvent({ ...changes, seatsAvailable: Number(seats) });
    },
    onSuccess: () => {
      toast.success(event ? 'Event updated' : 'Event added');
      void queryClient.invalidateQueries({ queryKey: ['events'] });
      onClose();
    },
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{event ? 'Edit event' : 'New event'}</DialogTitle>
          <DialogDescription>
            {event ? 'Use Add seats to change how many are available.' : 'It goes on sale as soon as you save it.'}
          </DialogDescription>
        </DialogHeader>
        <form className="grid gap-4 sm:grid-cols-2" noValidate onSubmit={form.handleSubmit((values) => save.mutate(values))}>
          <div className="empty:hidden sm:col-span-2">
            <FormError error={save.error} />
          </div>
          <div className="sm:col-span-2">
            <Field id="event-name" label="Name" error={errors.name?.message}>
              <Input id="event-name" className="h-10" aria-invalid={!!errors.name} {...form.register('name')} />
            </Field>
          </div>
          <Field id="event-code" label="Event code" error={errors.code?.message}>
            <Input id="event-code" className="h-10 uppercase" aria-invalid={!!errors.code} {...form.register('code')} />
          </Field>
          <Field id="event-category" label="Category">
            <Controller
              control={form.control}
              name="category"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="event-category" className="h-10! w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {capitalise(category)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
          <Field id="event-venue" label="Venue" error={errors.venue?.message}>
            <Input id="event-venue" className="h-10" aria-invalid={!!errors.venue} {...form.register('venue')} />
          </Field>
          <Field id="event-starts" label="Date and time" error={errors.startsAt?.message}>
            <Input id="event-starts" type="datetime-local" className="h-10" aria-invalid={!!errors.startsAt} {...form.register('startsAt')} />
          </Field>
          <Field id="event-price" label="Ticket price" error={errors.price?.message}>
            <Input id="event-price" inputMode="decimal" className="h-10" aria-invalid={!!errors.price} {...form.register('price')} />
          </Field>
          {!event && (
            <Field id="event-seats" label="Seats" error={errors.seats?.message}>
              <Input id="event-seats" inputMode="numeric" className="h-10" aria-invalid={!!errors.seats} {...form.register('seats')} />
            </Field>
          )}
          <Button type="submit" className="h-11 sm:col-span-2" disabled={save.isPending}>
            Save event
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
