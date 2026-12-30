import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { I18N_KEYS, ORG_ROLE_LABELS, PERMISSIONS, type I18nKey } from '../../shared';
import { t } from '../../lib/i18n';
import { fetchAppBootstrap } from '../../lib/modules-api';

/** Every app module key maps to one screen. Which ones show up comes only from the server. */
const MODULES: Array<{ key: string; to: string; label: I18nKey; icon: string }> = [
  { key: PERMISSIONS.APP_MODULE_TEAM, to: '/m/team', label: I18N_KEYS.NAV_MY_TEAM, icon: '👥' },
  { key: PERMISSIONS.APP_MODULE_LEADS, to: '/m/leads', label: I18N_KEYS.NAV_LEADS, icon: '📋' },
  { key: PERMISSIONS.APP_MODULE_DIALER, to: '/m/dialer', label: I18N_KEYS.NAV_DIALER, icon: '📞' },
  { key: PERMISSIONS.APP_MODULE_ATTENDANCE, to: '/m/attendance', label: I18N_KEYS.NAV_ATTENDANCE, icon: '🕘' },
  { key: PERMISSIONS.APP_MODULE_HRM, to: '/m/leaves', label: I18N_KEYS.NAV_LEAVES, icon: '🗓️' },
  { key: PERMISSIONS.APP_MODULE_LOAN_FORM, to: '/m/loan-forms', label: I18N_KEYS.NAV_LOAN_FORMS, icon: '📝' },
  { key: PERMISSIONS.APP_MODULE_COMPANY, to: '/m/company-categories', label: I18N_KEYS.NAV_COMPANY_CATEGORIES, icon: '🏢' },
  { key: PERMISSIONS.APP_MODULE_ALERTS, to: '/m/alerts', label: I18N_KEYS.NAV_ALERTS, icon: '🔔' },
  { key: PERMISSIONS.APP_MODULE_REVIEW, to: '/m/review', label: I18N_KEYS.NAV_GOOGLE_REVIEWS, icon: '⭐' },
];

export function MobileHomePage() {
  const boot = useQuery({ queryKey: ['app-bootstrap'], queryFn: fetchAppBootstrap });
  const data = boot.data;

  if (boot.isLoading) return <p className="text-sm text-slate-400">{t(I18N_KEYS.COMMON_LOADING)}</p>;
  if (!data) return <p className="text-sm text-[#C62127]">Could not load your app profile.</p>;

  // The server sends module keys without the "app.module." prefix.
  const enabled = MODULES.filter((module) => data.modules.includes(module.key.replace('app.module.', '')));

  return (
    <div className="space-y-5">
      <section className="rounded-2xl bg-white p-4 shadow-sm">
        <p className="text-lg font-semibold text-slate-800">{data.user.name}</p>
        <p className="mt-1 text-sm text-slate-500">
          {ORG_ROLE_LABELS[data.orgRole as keyof typeof ORG_ROLE_LABELS] ?? data.orgRole}
          {data.employmentType === 'CONTRACT' ? ' · Contract' : data.employmentType === 'INTERNAL' ? ' · Internal' : ''}
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-500">
          <div>
            <dt className="uppercase tracking-wide">Employee ID</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">{data.employeeCode || '—'}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide">Branch</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">{data.branch?.name || '—'}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide">Data scope</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">{data.scope}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide">Modules</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">{enabled.length}</dd>
          </div>
        </dl>
      </section>

      <section className="grid grid-cols-2 gap-3">
        {enabled.map((module) => (
          <Link
            key={module.key}
            to={module.to}
            className="flex flex-col items-start gap-2 rounded-2xl bg-white p-4 text-sm font-semibold text-slate-800 shadow-sm active:bg-slate-50"
          >
            <span className="text-2xl" aria-hidden>
              {module.icon}
            </span>
            {t(module.label)}
          </Link>
        ))}
        {enabled.length === 0 ? <p className="col-span-2 text-sm text-slate-400">No modules are enabled for you.</p> : null}
      </section>
    </div>
  );
}
