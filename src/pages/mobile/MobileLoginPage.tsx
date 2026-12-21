import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { I18N_KEYS, PERMISSIONS } from '../../shared';
import { buttonClass, fieldClass } from '../../components/ui';
import { ApiError } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { t, translateMessage } from '../../lib/i18n';

/** Employee sign-in: employee ID (MZ-… / MC-…) or email, client "app". */
export function MobileLoginPage() {
  const { user, signIn, loading } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!loading && user?.permissions.includes(PERMISSIONS.APP_ACCESS)) {
    return <Navigate to="/m" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-200">
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center bg-[#f7f9fc] px-6 py-10 shadow-xl">
        <img src="/moneyzone-logo.png" alt="MoneyZone" className="mx-auto h-20 w-auto object-contain" />
        <h1 className="mt-6 text-center text-xl font-semibold text-slate-800">Employee login</h1>
        <form
          className="mt-6 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            setError(null);
            setBusy(true);
            signIn({
              email: String(form.get('identifier')).trim(),
              password: String(form.get('password')),
              tenantSlug: String(form.get('tenantSlug') || '').trim() || undefined,
              client: 'app',
            })
              .then(() => navigate('/m'))
              .catch((err) =>
                setError(translateMessage(err instanceof ApiError ? err.message : I18N_KEYS.AUTH_INVALID)),
              )
              .finally(() => setBusy(false));
          }}
        >
          <label className="block text-sm text-slate-600">
            {t(I18N_KEYS.AUTH_IDENTIFIER)}
            <input
              name="identifier"
              autoComplete="username"
              placeholder="MZ-0001"
              className={`${fieldClass} mt-1.5`}
              required
            />
          </label>
          <label className="block text-sm text-slate-600">
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              className={`${fieldClass} mt-1.5`}
              required
            />
          </label>
          <details className="text-sm text-slate-500">
            <summary className="cursor-pointer">Company code (only if asked)</summary>
            <input name="tenantSlug" placeholder="e.g. acme-hr" className={`${fieldClass} mt-2`} />
          </details>
          {error ? <p className="text-sm text-[#C62127]">{error}</p> : null}
          <button type="submit" disabled={busy} className={`${buttonClass} w-full`}>
            {busy ? t(I18N_KEYS.COMMON_LOADING) : 'Sign in'}
          </button>
        </form>
        <p className="mt-6 text-center text-xs text-slate-400">
          Admin? <Link to="/login" className="text-[#0087C3]">Open the admin panel</Link>
        </p>
      </main>
    </div>
  );
}
