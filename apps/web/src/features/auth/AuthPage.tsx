import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { LoaderCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { z } from 'zod';
import { Brand } from '@/components/AppLayout';
import { Field, FormError } from '@/components/feedback';
import Aurora from '@/components/reactbits/Aurora';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api';
import { saveSession } from '@/lib/session';

type Mode = 'login' | 'register';

const loginSchema = z.object({
  name: z.string(),
  email: z.email('Enter a valid email'),
  password: z.string().min(1, 'Enter your password'),
});

const registerSchema = loginSchema.extend({
  name: z.string().trim().min(1, 'Enter your name'),
  password: z.string().min(8, 'Use at least 8 characters'),
});

type AuthForm = z.infer<typeof registerSchema>;

const COPY = {
  login: { title: 'Welcome back', submit: 'Log in', prompt: 'New to Marquee?', link: 'Create an account', to: '/register' },
  register: { title: 'Create your account', submit: 'Create account', prompt: 'Already have an account?', link: 'Log in instead', to: '/login' },
};

export function AuthPage({ mode }: { mode: Mode }) {
  const copy = COPY[mode];
  const isRegister = mode === 'register';

  const form = useForm<AuthForm>({
    resolver: zodResolver(isRegister ? registerSchema : loginSchema),
    defaultValues: { name: '', email: '', password: '' },
  });
  const { errors } = form.formState;

  const submit = useMutation({
    mutationFn: ({ name, email, password }: AuthForm) =>
      isRegister ? api.register({ name, email, password }) : api.login({ email, password }),
    onSuccess: saveSession,
  });

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <section className="relative flex min-h-48 flex-col justify-between overflow-hidden border-b p-6 lg:border-r lg:border-b-0 lg:p-12">
        <div className="absolute inset-0 opacity-60">
          <Aurora colorStops={['#f6b73c', '#d6457a', '#6d3bd1']} amplitude={1} speed={0.6} />
        </div>
        <div className="relative">
          <Brand />
        </div>
        <p className="relative max-w-md text-3xl leading-tight font-semibold text-balance lg:text-5xl">
          Good seats don&apos;t wait. Neither should you.
        </p>
      </section>

      <main className="grid place-items-center p-6">
        <form className="grid w-full max-w-sm gap-5" noValidate onSubmit={form.handleSubmit((values) => submit.mutate(values))}>
          <h1 className="text-2xl font-semibold">{copy.title}</h1>
          <FormError error={submit.error} />
          {isRegister && (
            <Field id="name" label="Name" error={errors.name?.message}>
              <Input id="name" className="h-11" autoComplete="name" aria-invalid={!!errors.name} {...form.register('name')} />
            </Field>
          )}
          <Field id="email" label="Email" error={errors.email?.message}>
            <Input id="email" type="email" className="h-11" autoComplete="email" aria-invalid={!!errors.email} {...form.register('email')} />
          </Field>
          <Field id="password" label="Password" error={errors.password?.message}>
            <Input
              id="password"
              type="password"
              className="h-11"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              aria-invalid={!!errors.password}
              {...form.register('password')}
            />
          </Field>
          <Button type="submit" className="h-11" disabled={submit.isPending}>
            {submit.isPending && <LoaderCircle className="animate-spin" />}
            {copy.submit}
          </Button>
          <p className="text-sm text-muted-foreground">
            {copy.prompt}{' '}
            <Link to={copy.to} className="text-primary underline-offset-4 hover:underline">
              {copy.link}
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
