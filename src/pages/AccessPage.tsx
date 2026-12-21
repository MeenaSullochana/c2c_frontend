import { I18N_KEYS, ORG_ROLE_LABELS, PERMISSIONS } from '../shared';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import {
  buttonClass,
  cardClass,
  fieldClass,
  ghostButtonClass,
  pageEyebrowClass,
  pageLeadClass,
  pageTitleClass,
  tableClass,
  tdClass,
  thClass,
} from '../components/ui';
import { PermissionMatrix } from '../components/PermissionMatrix';
import { ApiError } from '../lib/api';
import { t, translateMessage } from '../lib/i18n';
import {
  createEmployeeLogin,
  fetchAccess,
  fetchAccessPreview,
  resetUserPassword,
  setUserStatus,
  updateUserPermissions,
  type AccessUser,
} from '../lib/modules-api';

function roleLabel(orgRole: string) {
  return ORG_ROLE_LABELS[orgRole as keyof typeof ORG_ROLE_LABELS] ?? orgRole;
}

function formatLogin(value: string | null) {
  if (!value) return 'Never';
  return new Date(value).toLocaleString();
}

export function AccessPage() {
  const queryClient = useQueryClient();
  const access = useQuery({ queryKey: ['access'], queryFn: fetchAccess });
  const [editing, setEditing] = useState<AccessUser | null>(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const grantable = useMemo(() => new Set(access.data?.grantable ?? []), [access.data]);
  const fail = (err: unknown) => setError(translateMessage(err instanceof ApiError ? err.message : err));
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['access'] });

  const users = (access.data?.users ?? []).filter((row) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      `${row.firstName} ${row.lastName}`.toLowerCase().includes(q) ||
      row.email.toLowerCase().includes(q) ||
      row.employeeCode.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-7">
      <header>
        <p className={pageEyebrowClass}>Access control</p>
        <h1 className={pageTitleClass}>{t(I18N_KEYS.NAV_ACCESS)}</h1>
        <p className={pageLeadClass}>
          Superadmin has every permission. Employees sign in with their <strong>employee code</strong> (for example
          MZ-0001, or MC-0004 for contract staff) or email. Give someone <strong>Admin panel access</strong> plus
          the pages they need and they can use this panel too. Use <strong>Preview</strong> to see exactly what a
          person will get before they sign in.
        </p>
      </header>

      {error ? <p className="text-sm text-[#C62127]">{error}</p> : null}
      {notice ? <p className="text-sm text-emerald-600">{notice}</p> : null}

      <section className={cardClass}>
        <input
          className={`${fieldClass} max-w-sm`}
          placeholder="Search name, email, employee code…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </section>

      <section className={`${cardClass} overflow-hidden p-0`}>
        <div className="overflow-x-auto">
          <table className={tableClass}>
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                <th className={`${thClass} pl-6 pt-4`}>Person</th>
                <th className={`${thClass} pt-4`}>Code</th>
                <th className={`${thClass} pt-4`}>Role</th>
                <th className={`${thClass} pt-4`}>Login</th>
                <th className={`${thClass} pt-4`}>Last login</th>
                <th className={`${thClass} pt-4`}>Admin panel</th>
                <th className={`${thClass} pt-4`}>Permissions</th>
                <th className={`${thClass} pt-4 pr-6`} />
              </tr>
            </thead>
            <tbody>
              {users.map((row) => (
                <tr key={row.id} className="border-t border-slate-50">
                  <td className={`${tdClass} pl-6`}>
                    <div className="font-semibold text-slate-800">
                      {row.firstName} {row.lastName}
                    </div>
                    <div className="text-xs text-slate-400">{row.email}</div>
                  </td>
                  <td className={tdClass}>{row.employeeCode || '—'}</td>
                  <td className={tdClass}>
                    {row.isSuperAdmin ? 'Superadmin' : roleLabel(row.orgRole) || '—'}
                    {row.employmentType === 'CONTRACT' ? (
                      <span className="ml-1.5 rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                        Contract
                      </span>
                    ) : null}
                  </td>
                  <td className={tdClass}>
                    <span
                      className={`rounded-lg px-2 py-1 text-xs font-semibold ${
                        row.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {row.status === 'ACTIVE' ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className={`${tdClass} text-xs text-slate-500`}>{formatLogin(row.lastLoginAt)}</td>
                  <td className={tdClass}>
                    <span
                      className={`rounded-lg px-2 py-1 text-xs font-semibold ${
                        row.adminPanelAccess ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {row.adminPanelAccess ? 'Allowed' : 'App only'}
                    </span>
                  </td>
                  <td className={tdClass}>{row.isSuperAdmin ? 'All' : row.permissions.length}</td>
                  <td className={`${tdClass} pr-6 text-right`}>
                    <button
                      type="button"
                      className="text-sm font-semibold text-[#0087C3]"
                      onClick={() => {
                        setEditing(row);
                        setError(null);
                        setNotice(null);
                      }}
                    >
                      {row.isSuperAdmin ? 'Preview' : 'Manage'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {access.isLoading ? <p className="px-6 py-8 text-sm text-slate-400">Loading…</p> : null}
        </div>
      </section>

      {(access.data?.employeesWithoutLogin.length ?? 0) > 0 ? (
        <section className={cardClass}>
          <h2 className="font-display text-xl text-[#0c1624]">Employees without a login</h2>
          <p className="mt-1 text-sm text-slate-500">
            Employees created in HRM can&apos;t sign in until a login exists. They sign in with their employee
            code and start with their role&apos;s permissions (Contract staff start without payroll access).
          </p>
          <ul className="mt-4 space-y-3">
            {access.data?.employeesWithoutLogin.map((employee) => (
              <CreateLoginRow
                key={employee.id}
                employee={employee}
                onCreated={(name, code) => {
                  setNotice(`Login created for ${name}. They sign in with ${code}.`);
                  refresh();
                }}
                onError={fail}
              />
            ))}
          </ul>
        </section>
      ) : null}

      {editing ? (
        <UserEditor
          key={editing.id}
          user={editing}
          grantable={grantable}
          onClose={() => setEditing(null)}
          onError={fail}
          onDone={(message) => {
            setError(null);
            setNotice(message);
            setEditing(null);
            refresh();
          }}
        />
      ) : null}
    </div>
  );
}

function UserEditor({
  user,
  grantable,
  onClose,
  onError,
  onDone,
}: {
  user: AccessUser;
  grantable: Set<string>;
  onClose: () => void;
  onError: (error: unknown) => void;
  onDone: (message: string) => void;
}) {
  const preview = useQuery({ queryKey: ['access-preview', user.id], queryFn: () => fetchAccessPreview(user.id) });
  const [draft, setDraft] = useState<Set<string>>(new Set(user.permissions));
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const original = useMemo(() => new Set(user.permissions), [user]);
  const locked = user.isSuperAdmin;
  const adminKey = PERMISSIONS.ADMIN_PANEL_ACCESS;
  const run = (work: Promise<unknown>, message: string) => {
    setBusy(true);
    work
      .then(() => onDone(message))
      .catch(onError)
      .finally(() => setBusy(false));
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-[#0c1624]/45 p-4 backdrop-blur-[2px] sm:items-center"
      onClick={onClose}
      role="presentation"
    >
      <article
        className={`${cardClass} max-h-[92vh] w-full max-w-4xl overflow-y-auto`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className={pageEyebrowClass}>{locked ? 'Superadmin' : 'Manage access'}</p>
            <h2 className="font-display mt-1 text-3xl text-[#0c1624]">
              {user.firstName} {user.lastName}
            </h2>
            <p className="text-sm text-slate-500">
              {user.email}
              {user.employeeCode ? ` · ${user.employeeCode}` : ''}
            </p>
          </div>
          <button
            type="button"
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm text-slate-500 hover:text-slate-800"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <section className="mt-5 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            What this person gets after signing in
          </p>
          {preview.isLoading ? <p className="mt-2 text-sm text-slate-400">Loading…</p> : null}
          {preview.data ? (
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
              <Fact label="Data scope" value={`${preview.data.scope}${preview.data.branch ? ` · ${preview.data.branch.name}` : ''}`} />
              <Fact label="Employees visible" value={String(preview.data.visibleEmployees)} />
              <Fact label="Leads visible" value={`${preview.data.visibleLeads} (own ${preview.data.ownLeads})`} />
              <Fact label="Admin panel" value={preview.data.adminPanelAccess ? 'Yes' : 'No'} />
              <Fact
                label="App modules"
                value={preview.data.appModules.length ? preview.data.appModules.join(', ') : 'None'}
              />
              <Fact
                label="Can"
                value={
                  Object.entries({
                    'change lead status': preview.data.capabilities.changeLeadStatus,
                    'assign leads': preview.data.capabilities.assignLeads,
                    'approve leave': preview.data.capabilities.approveLeave,
                    'view payslips': preview.data.capabilities.viewPayslips,
                    'manage companies': preview.data.capabilities.manageCompanies,
                  })
                    .filter(([, allowed]) => allowed)
                    .map(([label]) => label)
                    .join(', ') || 'Nothing special'
                }
              />
            </dl>
          ) : null}
        </section>

        {locked ? (
          <p className="mt-5 text-sm text-slate-500">
            Superadmin accounts always hold every permission and can&apos;t be edited.
          </p>
        ) : (
          <>
            <label className="mt-5 flex items-start gap-3 rounded-2xl border border-[#0087C3]/25 bg-[#0087C3]/5 p-4">
              <input
                type="checkbox"
                className="mt-1"
                checked={draft.has(adminKey)}
                disabled={!grantable.has(adminKey) && !original.has(adminKey)}
                onChange={() =>
                  setDraft((current) => {
                    const next = new Set(current);
                    if (next.has(adminKey)) next.delete(adminKey);
                    else next.add(adminKey);
                    return next;
                  })
                }
              />
              <span>
                <span className="block text-sm font-semibold text-slate-800">Admin panel access</span>
                <span className="block text-xs text-slate-500">
                  Lets this person sign in to the admin panel. They only see pages matching the permissions below.
                </span>
              </span>
            </label>

            <div className="mt-5">
              <PermissionMatrix
                value={draft}
                onChange={setDraft}
                isLocked={(key) => key === adminKey || (!grantable.has(key) && !original.has(key))}
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                className={buttonClass}
                disabled={busy}
                onClick={() =>
                  run(
                    updateUserPermissions(user.id, [...draft]),
                    `Permissions updated for ${user.firstName} ${user.lastName}. They apply immediately.`,
                  )
                }
              >
                {t(I18N_KEYS.COMMON_SAVE)}
              </button>
              <button
                type="button"
                className={ghostButtonClass}
                disabled={busy}
                onClick={() =>
                  run(
                    setUserStatus(user.id, user.status === 'ACTIVE' ? 'DEACTIVATED' : 'ACTIVE'),
                    user.status === 'ACTIVE' ? 'Login disabled and signed out.' : 'Login enabled.',
                  )
                }
              >
                {user.status === 'ACTIVE' ? 'Disable login' : 'Enable login'}
              </button>
              <div className="ml-auto flex items-center gap-2">
                <input
                  type="password"
                  className={`${fieldClass} w-44`}
                  placeholder="New password (min 8)"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  type="button"
                  className={ghostButtonClass}
                  disabled={busy || password.length < 8}
                  onClick={() => run(resetUserPassword(user.id, password), 'Password reset. They were signed out everywhere.')}
                >
                  Reset password
                </button>
              </div>
            </div>
          </>
        )}
      </article>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</dt>
      <dd className="mt-0.5 font-semibold text-slate-800">{value}</dd>
    </div>
  );
}

function CreateLoginRow({
  employee,
  onCreated,
  onError,
}: {
  employee: { id: string; employeeCode: string; name: string; email: string; orgRole: string };
  onCreated: (name: string, code: string) => void;
  onError: (error: unknown) => void;
}) {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <li className="flex flex-col gap-2 rounded-2xl bg-slate-50 p-3 sm:flex-row sm:items-center">
      <div className="flex-1">
        <p className="text-sm font-semibold text-slate-800">
          {employee.name} <span className="text-xs font-normal text-slate-400">{employee.employeeCode}</span>
        </p>
        <p className="text-xs text-slate-400">
          {employee.email} · {roleLabel(employee.orgRole)}
        </p>
      </div>
      <input
        type="password"
        className={`${fieldClass} sm:max-w-[14rem]`}
        placeholder="Set password (min 8)"
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <button
        type="button"
        className={buttonClass}
        disabled={busy || password.length < 8}
        onClick={() => {
          setBusy(true);
          createEmployeeLogin({ employeeId: employee.id, password })
            .then(() => {
              setPassword('');
              onCreated(employee.name, employee.employeeCode);
            })
            .catch(onError)
            .finally(() => setBusy(false));
        }}
      >
        Create login
      </button>
    </li>
  );
}
