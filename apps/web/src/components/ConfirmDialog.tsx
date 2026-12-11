import type { ReactNode } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { FormError } from '@/components/feedback';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

interface ConfirmDialogProps {
  title: string;
  children: ReactNode;
  confirmLabel: string;
  declineLabel: string;
  successMessage: string;
  onConfirm: () => Promise<unknown>;
  onClose: () => void;
}

/** Asks before an action that cannot be undone, then refreshes the lists. */
export function ConfirmDialog({ title, children, confirmLabel, declineLabel, successMessage, onConfirm, onClose }: ConfirmDialogProps) {
  const queryClient = useQueryClient();
  const action = useMutation({
    mutationFn: onConfirm,
    onSuccess: () => {
      toast.success(successMessage);
      onClose();
    },
    onSettled: () => {
      void queryClient.invalidateQueries();
    },
  });

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{children}</AlertDialogDescription>
        </AlertDialogHeader>
        <FormError error={action.error} />
        <AlertDialogFooter>
          <AlertDialogCancel>{declineLabel}</AlertDialogCancel>
          <Button variant="destructive" disabled={action.isPending} onClick={() => action.mutate()}>
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
