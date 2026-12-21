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
import { ApiError } from '../lib/api';
import { t, translateMessage } from '../lib/i18n';
import {
  createEmployeeLogin,
  fetchAccess,
  updateUserPermissions,
  type AccessUser,
} from '../lib/modules-api';

const ALL_PERMISSIONS = Object.values(PERMISSIONS) as string[];

function groupPermissions(): Array<{ group: string; items: string[] }> {
  const groups = new Map<string, string[]>();
  for (const permission of ALL_PERMISSIONS) {
    if (permission === PERMISSIONS.ADMIN_PANEL_ACCESS) continue; // shown separately
    const group = permission.split('.')[0];
    groups.set(group, [...(groups.get(group) ?? []), permission]);
  }
  return [...groups.entries()].map(([group, items]) => ({ group, items }));
}

const PERMISSION_GROUPS = groupPermissions();

function roleLabel(orgRole: string) {
  return ORG_ROLE_LABELS[orgRole as keyof typeof ORG_ROLE_LABELS] ?? orgRole;
}

export function AccessPage() {
  const queryClient = useQueryClient();
  const access = useQuery({ queryKey: ['access'], queryFn: fetchAccess });
  const [editing, setEditing] = useState<AccessUser | null>(null);
  const [draft, setDraft] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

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

  function startEditing(row: AccessUser) {
    setEditing(row);
    setDraft(new Set(row.permissions));
    setError(null);
    setNotice(null);
  }

  function toggle(permission: string) {
    setDraft((current) => {
      const next = new Set(current);
      if (next.has(permission)) next.delete(permission);
      else next.add(permission);
      return next;
    });
  }

  async function save() {
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      await updateUserPermissions(editing.id, [...draft]);
      setNotice(`Permissions updated for ${editing.firstName} ${editing.lastName}. They apply immediately.`);
      setEditing(null);
      refresh();
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-7">
      <header>
        <p className={pageEyebrowClass}>Access control</p>
        <h1 className={pageTitleClass}>{t(I18N_KEYS.NAV_ACCESS)}</h1>
        <p className={pageLeadClass}>
          Superadmin has every permission. Give someone <strong>Admin panel access</strong> plus the pages they
          need (for example Company categories or Google reviews) and they can sign in to this admin panel and
          use only those pages. Changes apply immediately.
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
                <th className={`${thClass} pt-4`}>Role</th>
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
                    <div className="text-xs text-slate-400">
                      {row.email}
                      {row.employeeCode ? ` · ${row.employeeCode}` : ''}
                    </div>
                  </td>
                  <td className={tdClass}>{row.isSuperAdmin ? 'Superadmin' : roleLabel(row.orgRole) || '—'}</td>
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
                    {row.isSuperAdmin ? (
                      <span className="text-xs text-slate-400">Locked</span>
                    ) : (
                      <button
                        type="button"
                        className="text-sm font-semibold text-[#0087C3]"
                        onClick={() => startEditing(row)}
                      >
                        Manage
                      </button>
                    )}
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
            Employees created in HRM can&apos;t sign in until a login exists. Their permissions start from their
            role defaults.
          </p>
          <ul className="mt-4 space-y-3">
            {access.data?.employeesWithoutLogin.map((employee) => (
              <CreateLoginRow
                key={employee.id}
                employee={employee}
                onCreated={(name) => {
                  setNotice(`Login created for ${name}.`);
                  refresh();
                }}
                onError={fail}
              />
            ))}
          </ul>
        </section>
      ) : null}

      {editing ? (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-[#0c1624]/45 p-4 backdrop-blur-[2px] sm:items-center"
          onClick={() => setEditing(null)}
          role="presentation"
        >
          <article
            className={`${cardClass} max-h-[88vh] w-full max-w-2xl overflow-y-auto`}
            onClick={(event) => event.stopPropagation()}
          >
            <p className={pageEyebrowClass}>Manage access</p>
            <h2 className="font-display mt-1 text-3xl text-[#0c1624]">
              {editing.firstName} {editing.lastName}
            </h2>
            <p className="text-sm text-slate-500">{editing.email}</p>

            <label className="mt-5 flex items-start gap-3 rounded-2xl border border-[#0087C3]/25 bg-[#0087C3]/5 p-4">
              <input
                type="checkbox"
                className="mt-1"
                checked={draft.has(PERMISSIONS.ADMIN_PANEL_ACCESS)}
                disabled={!grantable.has(PERMISSIONS.ADMIN_PANEL_ACCESS) && !editing.permissions.includes(PERMISSIONS.ADMIN_PANEL_ACCESS)}
                onChange={() => toggle(PERMISSIONS.ADMIN_PANEL_ACCESS)}
              />
              <span>
                <span className="block text-sm font-semibold text-slate-800">Admin panel access</span>
                <span className="block text-xs text-slate-500">
                  Lets this person sign in to the admin panel. They only see pages matching the permissions
                  ticked below.
                </span>
              </span>
            </label>

            <div className="mt-5 space-y-4">
              {PERMISSION_GROUPS.map(({ group, items }) => (
                <div key={group}>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">{group}</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {items.map((permission) => {
                      const locked = !grantable.has(permission) && !editing.permissions.includes(permission);
                      return (
                        <label
                          key={permission}
                          className={`flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-xs ${
                            locked ? 'opacity-50' : 'text-slate-700'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={draft.has(permission)}
                            disabled={locked}
                            onChange={() => toggle(permission)}
                          />
                          {permission}
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex gap-3">
              <button type="button" className={buttonClass} disabled={saving} onClick={() => void save()}>
                {t(I18N_KEYS.COMMON_SAVE)}
              </button>
              <button type="button" className={ghostButtonClass} onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </article>
        </div>
      ) : null}
    </div>
  );
}

function CreateLoginRow({
  employee,
  onCreated,
  onError,
}: {
  employee: { id: string; employeeCode: string; name: string; email: string; orgRole: string };
  onCreated: (name: string) => void;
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
              onCreated(employee.name);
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
