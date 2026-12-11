import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import { AppLayout } from '@/components/AppLayout';
import { Toaster } from '@/components/ui/sonner';
import { AdminPage } from '@/features/admin/AdminPage';
import { AuthPage } from '@/features/auth/AuthPage';
import { BookingsPage } from '@/features/bookings/BookingsPage';
import { EventsPage } from '@/features/events/EventsPage';
import { useSession } from '@/lib/session';

function LoggedIn() {
  return useSession() ? <Outlet /> : <Navigate to="/login" replace />;
}

function LoggedOut() {
  return useSession() ? <Navigate to="/" replace /> : <Outlet />;
}

function AdminOnly() {
  return useSession()?.user.role === 'admin' ? <Outlet /> : <Navigate to="/" replace />;
}

export default function App() {
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<LoggedOut />}>
            <Route path="/login" element={<AuthPage key="login" mode="login" />} />
            <Route path="/register" element={<AuthPage key="register" mode="register" />} />
          </Route>
          <Route element={<LoggedIn />}>
            <Route element={<AppLayout />}>
              <Route index element={<EventsPage />} />
              <Route path="/bookings" element={<BookingsPage />} />
              <Route element={<AdminOnly />}>
                <Route path="/admin" element={<AdminPage />} />
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster theme="dark" position="top-center" />
    </QueryClientProvider>
  );
}
