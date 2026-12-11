import type { ReactNode } from 'react';
import { CircleAlert, RefreshCw, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

/** Shown in place of a list that is empty or could not load. */
export function Notice({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-16 text-center">
      <Icon className="size-8 text-primary" aria-hidden />
      <h2 className="text-lg font-medium">{title}</h2>
      <div className="max-w-sm text-sm text-muted-foreground">{children}</div>
    </div>
  );
}

export function LoadError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <Notice icon={CircleAlert} title="This could not be loaded">
      <p className="mb-4">{error.message}</p>
      <Button variant="outline" onClick={onRetry}>
        <RefreshCw /> Try again
      </Button>
    </Notice>
  );
}

export function FormError({ error }: { error: Error | null }) {
  if (!error) return null;
  return (
    <p role="alert" className="flex items-center gap-2 rounded-lg bg-destructive/15 px-3 py-2 text-sm text-destructive">
      <CircleAlert className="size-4 shrink-0" aria-hidden />
      {error.message}
    </p>
  );
}

/** A labelled form control with its error underneath. */
export function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
