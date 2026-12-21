import type { ReactNode } from 'react';
import { useAuth } from '../lib/auth';
import { cardClass } from './ui';

/** Route-level guard so deep links to pages the user was not granted show a clear message. */
export function RequirePermission({ permission, children }: { permission: string; children: ReactNode }) {
  const { user } = useAuth();
  if (!user?.permissions.includes(permission)) {
    return (
      <div className={`${cardClass} max-w-lg`}>
        <h1 className="font-display text-2xl text-[#0c1624]">No access</h1>
        <p className="mt-2 text-sm text-slate-500">
          You don&apos;t have permission to open this page. Ask a Superadmin to grant it.
        </p>
      </div>
    );
  }
  return <>{children}</>;
}
