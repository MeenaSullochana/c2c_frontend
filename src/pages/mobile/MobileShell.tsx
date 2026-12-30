import { useQueryClient } from '@tanstack/react-query';
import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { I18N_KEYS, PERMISSIONS } from '../../shared';
import { useAuth } from '../../lib/auth';
import { t } from '../../lib/i18n';

/**
 * Phone-sized shell for the employee app. Employees do not get the admin panel; they sign in at
 * /m/login (client "app") and see only the modules their role enables.
 */
export function MobileShell() {
  const { user, loading, signOut } = useAuth();
  const location = useLocation();
  const queryClient = useQueryClient();

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center text-slate-400">
        {t(I18N_KEYS.COMMON_LOADING)}
      </main>
    );
  }
  if (!user) return <Navigate to="/m/login" replace />;
  if (!user.permissions.includes(PERMISSIONS.APP_ACCESS)) {
    return <Navigate to="/m/login" replace state={{ reason: 'app_denied' }} />;
  }

  const brand = user.tenant.brandName || 'MoneyZone';
  const tab = (to: string, label: string, end = false) => (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex-1 py-3 text-center text-xs font-semibold ${isActive ? 'text-[#C62127]' : 'text-slate-500'}`
      }
    >
      {label}
    </NavLink>
  );

  return (
    <div className="min-h-screen bg-slate-200">
      <div className="relative mx-auto flex min-h-screen max-w-md flex-col bg-[#f7f9fc] shadow-xl">
        <header className="sticky top-0 z-20 flex items-center justify-between bg-[var(--mz-sidebar)] px-4 py-3 text-white">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{brand}</p>
            <p className="truncate text-[11px] text-slate-300">
              {user.firstName} {user.lastName}
            </p>
          </div>
          <button
            type="button"
            className="rounded-lg border border-white/20 px-3 py-1.5 text-xs"
            onClick={() => void signOut().then(() => queryClient.clear())}
          >
            {t(I18N_KEYS.AUTH_LOGOUT)}
          </button>
        </header>

        <main
          key={location.pathname}
          className="flex-1 px-4 py-5 pb-24 [&_h1]:!text-3xl [&_h2]:!text-lg [&_table]:text-xs"
        >
          <Outlet />
        </main>

        <nav className="fixed bottom-0 left-1/2 z-20 flex w-full max-w-md -translate-x-1/2 border-t border-slate-200 bg-white">
          {tab('/m', 'Home', true)}
          {user.permissions.includes(PERMISSIONS.APP_MODULE_TEAM) ? tab('/m/team', t(I18N_KEYS.NAV_MY_TEAM)) : null}
          {user.permissions.includes(PERMISSIONS.APP_MODULE_ALERTS) ? tab('/m/alerts', t(I18N_KEYS.NAV_ALERTS)) : null}
          {user.permissions.includes(PERMISSIONS.APP_MODULE_LEADS) ? tab('/m/leads', t(I18N_KEYS.NAV_LEADS)) : null}
          {user.permissions.includes(PERMISSIONS.APP_MODULE_DIALER) ? tab('/m/dialer', t(I18N_KEYS.NAV_DIALER)) : null}
        </nav>
      </div>
    </div>
  );
}
