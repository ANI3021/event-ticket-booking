import { CalendarDays, LogOut, Settings2, Ticket, type LucideIcon } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { Link, NavLink, Outlet } from 'react-router';
import { Button } from '@/components/ui/button';
import { clearSession, useSession } from '@/lib/session';
import { cn } from '@/lib/utils';

export function Brand() {
  return (
    <span className="flex items-center gap-2 text-lg font-semibold tracking-tight">
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Ticket className="size-4.5" aria-hidden />
      </span>
      Marquee
    </span>
  );
}

function NavItem({ to, icon: Icon, label }: { to: string; icon: LucideIcon; label: string }) {
  return (
    <NavLink
      to={to}
      end
      aria-label={label}
      className={({ isActive }) =>
        cn(
          'flex h-10 items-center gap-2 rounded-lg px-3 text-sm transition-colors hover:text-foreground',
          isActive ? 'bg-accent text-foreground' : 'text-muted-foreground',
        )
      }
    >
      <Icon className="size-4" aria-hidden />
      <span className="hidden sm:inline">{label}</span>
    </NavLink>
  );
}

export function AppLayout() {
  const session = useSession();
  const queryClient = useQueryClient();

  const logOut = () => {
    queryClient.clear();
    clearSession();
  };

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4">
          <Link to="/" className="mr-auto rounded-lg" aria-label="Marquee home">
            <Brand />
          </Link>
          <nav className="flex items-center gap-1" aria-label="Main">
            <NavItem to="/" icon={CalendarDays} label="Events" />
            <NavItem to="/bookings" icon={Ticket} label="My bookings" />
            {session?.user.role === 'admin' && <NavItem to="/admin" icon={Settings2} label="Manage" />}
          </nav>
          <Button variant="ghost" size="icon" className="size-10" onClick={logOut} aria-label="Log out" title="Log out">
            <LogOut />
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
