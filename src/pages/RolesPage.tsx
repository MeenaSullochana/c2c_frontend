import {
  I18N_KEYS,
  ORG_ROLE_LABELS,
  ORG_ROLE_SCOPE,
  ORG_ROLES,
  PERMISSIONS,
  allowedRoleEmploymentTypes,
  defaultPermissionsFor,
  type OrgRole,
} from '../shared';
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
import { useAuth } from '../lib/auth';
import { t, translateMessage } from '../lib/i18n';
import {
  createRole,
  deleteRole,
  fetchBranches,
  fetchRoles,
  updateRole,
  type RoleRecord,
} from '../lib/modules-api';

const selectableRoles = [...ORG_ROLES];
const PAGE_SIZES = [6, 12, 24, 48] as const;

const EMPLOYMENT_LABELS: Record<RoleRecord['employmentType'], string> = {
  ANY: 'All employees',
  INTERNAL: 'Internal (MZ)',
  CONTRACT: 'Contract (MC)',
};

function exportRolesCsv(rows: RoleRecord[], filename: string) {
  const header = ['Name', 'Key', 'Org role', 'Employment', 'Data scope', 'Description', 'Permissions count', 'Permissions'];
  const lines = rows.map((row) => {
    const scope = ORG_ROLE_SCOPE[row.orgRole as keyof typeof ORG_ROLE_SCOPE] ?? 'SELF';
    const cells = [
      row.name,
      row.key,
      ORG_ROLE_LABELS[row.orgRole as keyof typeof ORG_ROLE_LABELS] ?? row.orgRole,
      EMPLOYMENT_LABELS[row.employmentType] ?? row.employmentType,
      scope,
      row.description || '',
      String(row.permissions.length),
      row.permissions.join('; '),
    ];
    return cells.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',');
  });
  const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function RolesPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const roles = useQuery({ queryKey: ['roles'], queryFn: fetchRoles });
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [orgFilter, setOrgFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZES)[number]>(12);
  /** `null` = closed, `'new'` = creating, otherwise the role being edited. */
  const [editing, setEditing] = useState<RoleRecord | 'new' | null>(null);
  const has = (permission: string) => user?.permissions.includes(permission) ?? false;
  const canCreate = has(PERMISSIONS.ROLE_CREATE);
  const canUpdate = has(PERMISSIONS.ROLE_UPDATE);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (roles.data ?? []).filter((role) => {
      if (orgFilter !== 'ALL' && role.orgRole !== orgFilter) return false;
      if (!q) return true;
      return (
        role.name.toLowerCase().includes(q) ||
        role.key.toLowerCase().includes(q) ||
        role.description.toLowerCase().includes(q) ||
        role.orgRole.toLowerCase().includes(q) ||
        role.permissions.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [roles.data, search, orgFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className={pageEyebrowClass}>Access control</p>
          <h1 className={pageTitleClass}>{t(I18N_KEYS.NAV_ROLES)}</h1>
          <p className={pageLeadClass}>
            Business Head → Regional Head → Area Head → Branch Manager → Sales Manager → Acquisition Manager.
            Pick exactly which actions each role may do. Changes reach everyone already holding the role.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={ghostButtonClass}
            onClick={() =>
              exportRolesCsv(filtered, `roles-${orgFilter.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.csv`)
            }
            disabled={filtered.length === 0}
          >
            Export CSV
          </button>
          {canCreate ? (
            <button type="button" className={buttonClass} onClick={() => setEditing('new')}>
              New role
            </button>
          ) : null}
        </div>
      </header>

      {error ? <p className="text-sm text-[#C62127]">{error}</p> : null}
      {notice ? <p className="text-sm text-emerald-600">{notice}</p> : null}

      <section className={cardClass}>
        <div className="grid gap-3 md:grid-cols-3">
          <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Search
            <input
              className={`${fieldClass} mt-1.5`}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Name, key, permission…"
            />
          </label>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Org role
            <select
              className={`${fieldClass} mt-1.5`}
              value={orgFilter}
              onChange={(e) => {
                setOrgFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">All roles</option>
              {selectableRoles.map((role) => (
                <option key={role} value={role}>
                  {ORG_ROLE_LABELS[role]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Per page
            <select
              className={`${fieldClass} mt-1.5`}
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value) as (typeof PAGE_SIZES)[number]);
                setPage(1);
              }}
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="mt-3 text-xs text-slate-400">
          Showing {pageRows.length} of {filtered.length} role{filtered.length === 1 ? '' : 's'}
        </p>
      </section>

      <AcquisitionVariantsPanel
        roles={roles.data ?? []}
        canUpdate={canUpdate}
        canCreate={canCreate}
        onEdit={setEditing}
        onCreate={() => setEditing('new')}
      />

      <section className={`${cardClass} overflow-hidden p-0`}>
        <div className="overflow-x-auto">
          {roles.isLoading ? <p className="px-6 py-8 text-sm text-slate-400">Loading…</p> : null}
          <table className={tableClass}>
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                <th className={`${thClass} pl-6 pt-4`}>Role</th>
                <th className={`${thClass} pt-4`}>Org level</th>
                <th className={`${thClass} pt-4`}>Employment</th>
                <th className={`${thClass} pt-4`}>Data scope</th>
                <th className={`${thClass} pt-4`}>Branches</th>
                <th className={`${thClass} pt-4`}>People</th>
                <th className={`${thClass} pt-4`}>Permissions</th>
                <th className={`${thClass} pt-4 pr-6`} />
              </tr>
            </thead>
            <tbody>
              {pageRows.map((role) => (
                <tr
                  key={role.id}
                  className="cursor-pointer border-t border-slate-50 transition hover:bg-[#0087C3]/[0.04]"
                  onClick={() => setEditing(role)}
                >
                  <td className={`${tdClass} pl-6`}>
                    <div className="font-semibold text-slate-800">{role.name}</div>
                    <div className="text-xs text-slate-400">{role.key}</div>
                  </td>
                  <td className={tdClass}>
                    {ORG_ROLE_LABELS[role.orgRole as keyof typeof ORG_ROLE_LABELS] ?? role.orgRole}
                  </td>
                  <td className={tdClass}>{EMPLOYMENT_LABELS[role.employmentType] ?? role.employmentType}</td>
                  <td className={tdClass}>
                    <span className="rounded-lg bg-[#0087C3]/10 px-2 py-1 text-xs font-semibold text-[#0087C3]">
                      {ORG_ROLE_SCOPE[role.orgRole as keyof typeof ORG_ROLE_SCOPE] ?? 'SELF'}
                    </span>
                  </td>
                  <td className={tdClass}>{role.branchIds.length === 0 ? 'All' : role.branchIds.length}</td>
                  <td className={tdClass}>{role.employeeCount}</td>
                  <td className={tdClass}>{role.permissions.length}</td>
                  <td className={`${tdClass} pr-6`}>
                    <span className="text-sm font-semibold text-[#0087C3]">{canUpdate ? 'Edit' : 'View'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!roles.isLoading && pageRows.length === 0 ? (
            <p className="px-6 py-8 text-sm text-slate-400">No roles match this filter.</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-400">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              className={ghostButtonClass}
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className={ghostButtonClass}
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {editing ? (
        <RoleEditor
          key={editing === 'new' ? 'new' : editing.id}
          role={editing === 'new' ? null : editing}
          canSave={editing === 'new' ? canCreate : canUpdate}
          canDelete={has(PERMISSIONS.ROLE_DELETE)}
          grantable={new Set(user?.permissions ?? [])}
          onClose={() => setEditing(null)}
          onError={(err) => setError(translateMessage(err instanceof ApiError ? err.message : err))}
          onDone={(message) => {
            setError(null);
            setNotice(message);
            setEditing(null);
            void queryClient.invalidateQueries({ queryKey: ['roles'] });
            void queryClient.invalidateQueries({ queryKey: ['access'] });
          }}
        />
      ) : null}
    </div>
  );
}

function AcquisitionVariantsPanel({
  roles,
  canUpdate,
  canCreate,
  onEdit,
  onCreate,
}: {
  roles: RoleRecord[];
  canUpdate: boolean;
  canCreate: boolean;
  onEdit: (role: RoleRecord) => void;
  onCreate: () => void;
}) {
  const acquisition = roles.filter((role) => role.orgRole === 'ACQUISITION_MANAGER');
  const internal = acquisition.filter((role) => role.employmentType !== 'CONTRACT');
  const contract = acquisition.filter((role) => role.employmentType === 'CONTRACT');
  const diff = (() => {
    if (!internal[0] || !contract[0]) return null;
    const a = new Set(internal[0].permissions);
    const b = new Set(contract[0].permissions);
    return {
      internalOnly: [...a].filter((key) => !b.has(key)).sort(),
      contractOnly: [...b].filter((key) => !a.has(key)).sort(),
    };
  })();

  if (acquisition.length === 0) return null;

  const column = (title: string, code: string, rows: RoleRecord[]) => (
    <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
      <div className="flex items-baseline justify-between">
        <h3 className="font-semibold text-slate-800">{title}</h3>
        <span className="rounded-lg bg-[#0087C3]/10 px-2 py-0.5 text-xs font-semibold text-[#0087C3]">{code}</span>
      </div>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-slate-400">No role yet.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {rows.map((role) => (
            <li key={role.id} className="flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2">
              <div>
                <div className="text-sm font-semibold text-slate-800">{role.name}</div>
                <div className="text-xs text-slate-400">
                  {role.employeeCount} {role.employeeCount === 1 ? 'person' : 'people'} · {role.permissions.length}{' '}
                  permissions
                </div>
              </div>
              <button type="button" className="text-sm font-semibold text-[#0087C3]" onClick={() => onEdit(role)}>
                {canUpdate ? 'Edit permissions' : 'View'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <section className={cardClass}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className={pageEyebrowClass}>Acquisition Manager</p>
          <h2 className="font-display mt-1 text-2xl text-[#0c1624]">Internal vs Contract</h2>
          <p className="mt-1 text-sm text-slate-500">
            Each type has its own role, so permissions are assigned separately. Employees get the role that matches
            their employment type (MZ = Internal, MC = Contract).
          </p>
        </div>
        {canCreate ? (
          <button type="button" className={ghostButtonClass} onClick={onCreate}>
            New role
          </button>
        ) : null}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {column('Internal', 'MZ', internal)}
        {column('Contract', 'MC', contract)}
      </div>
      {diff ? (
        <div className="mt-4 grid gap-3 text-xs md:grid-cols-2">
          <div>
            <p className="font-semibold uppercase tracking-[0.16em] text-slate-400">
              Only Internal has ({diff.internalOnly.length})
            </p>
            <p className="mt-1 break-words text-slate-600">{diff.internalOnly.join(', ') || '—'}</p>
          </div>
          <div>
            <p className="font-semibold uppercase tracking-[0.16em] text-slate-400">
              Only Contract has ({diff.contractOnly.length})
            </p>
            <p className="mt-1 break-words text-slate-600">{diff.contractOnly.join(', ') || '—'}</p>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function RoleEditor({
  role,
  canSave,
  canDelete,
  grantable,
  onClose,
  onError,
  onDone,
}: {
  role: RoleRecord | null;
  canSave: boolean;
  canDelete: boolean;
  grantable: Set<string>;
  onClose: () => void;
  onError: (err: unknown) => void;
  onDone: (message: string) => void;
}) {
  const branches = useQuery({ queryKey: ['branches'], queryFn: fetchBranches });
  const original = useMemo(() => new Set(role?.permissions ?? []), [role]);
  const [name, setName] = useState(role?.name ?? '');
  const [orgRole, setOrgRole] = useState<string>(role?.orgRole ?? 'BRANCH_MANAGER');
  const [employmentType, setEmploymentType] = useState<RoleRecord['employmentType']>(
    role?.employmentType ?? allowedRoleEmploymentTypes(role?.orgRole ?? 'BRANCH_MANAGER')[0],
  );
  const [description, setDescription] = useState(role?.description ?? '');
  const [branchIds, setBranchIds] = useState<Set<string>>(new Set(role?.branchIds ?? []));
  const [permissions, setPermissions] = useState<Set<string>>(new Set(role?.permissions ?? []));
  const [busy, setBusy] = useState(false);
  const inUse = (role?.employeeCount ?? 0) > 0;

  function loadDefaults() {
    setPermissions(
      new Set(defaultPermissionsFor(orgRole as OrgRole, employmentType === 'CONTRACT' ? 'CONTRACT' : 'INTERNAL')),
    );
  }

  function save() {
    setBusy(true);
    const body = {
      name,
      description,
      orgRole,
      employmentType,
      branchIds: [...branchIds],
      permissions: [...permissions],
    };
    const request = role ? updateRole(role.id, body) : createRole(body);
    request
      .then(() =>
        onDone(
          role
            ? `Role saved. ${role.employeeCount} existing ${role.employeeCount === 1 ? 'person was' : 'people were'} updated.`
            : 'Role created.',
        ),
      )
      .catch(onError)
      .finally(() => setBusy(false));
  }

  function remove() {
    if (!role || !window.confirm(`Delete role "${role.name}"?`)) return;
    setBusy(true);
    deleteRole(role.id)
      .then(() => onDone('Role deleted.'))
      .catch(onError)
      .finally(() => setBusy(false));
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-[#0c1624]/45 p-4 backdrop-blur-[2px] sm:items-center"
      onClick={onClose}
      role="presentation"
    >
      <article
        className={`${cardClass} mz-rise max-h-[92vh] w-full max-w-4xl overflow-y-auto`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className={pageEyebrowClass}>{role ? 'Edit role' : 'New role'}</p>
            <h2 className="font-display mt-1 text-3xl text-[#0c1624]">{role ? role.name : 'Create role'}</h2>
            {role ? (
              <p className="mt-1 text-sm text-slate-500">
                {role.key} · {role.employeeCount} {role.employeeCount === 1 ? 'person' : 'people'}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm text-slate-500 hover:text-slate-800"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <input
            className={fieldClass}
            placeholder="Role name (e.g. Chennai Branch Manager)"
            value={name}
            disabled={!canSave}
            onChange={(event) => setName(event.target.value)}
          />
          <select
            className={fieldClass}
            value={orgRole}
            disabled={!canSave || inUse}
            onChange={(event) => {
              const next = event.target.value;
              setOrgRole(next);
              const allowed = allowedRoleEmploymentTypes(next);
              if (!allowed.includes(employmentType)) setEmploymentType(allowed[0]);
            }}
          >
            {selectableRoles.map((item) => (
              <option key={item} value={item}>
                {ORG_ROLE_LABELS[item]} · scope {ORG_ROLE_SCOPE[item]}
              </option>
            ))}
          </select>
          <select
            className={fieldClass}
            value={employmentType}
            disabled={!canSave}
            onChange={(event) => setEmploymentType(event.target.value as RoleRecord['employmentType'])}
          >
            {allowedRoleEmploymentTypes(orgRole).map((item) => (
              <option key={item} value={item}>
                {EMPLOYMENT_LABELS[item]}
              </option>
            ))}
          </select>
          <input
            className={fieldClass}
            placeholder="Description"
            value={description}
            disabled={!canSave}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
        {inUse ? (
          <p className="mt-2 text-xs text-slate-400">
            Org level can&apos;t change while people hold this role.
          </p>
        ) : null}

        <div className="mt-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Branches (none ticked = every branch)
          </p>
          <div className="mt-2 grid max-h-32 grid-cols-2 gap-1.5 overflow-auto rounded-2xl border border-slate-100 bg-slate-50/80 p-3 text-xs sm:grid-cols-3">
            {(branches.data ?? []).map((branch) => (
              <label key={branch.id} className="flex items-center gap-2 text-slate-600">
                <input
                  type="checkbox"
                  checked={branchIds.has(branch.id)}
                  disabled={!canSave}
                  onChange={() =>
                    setBranchIds((current) => {
                      const next = new Set(current);
                      if (next.has(branch.id)) next.delete(branch.id);
                      else next.add(branch.id);
                      return next;
                    })
                  }
                />
                {branch.name}
              </label>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Permissions ({permissions.size})
            </p>
            {canSave ? (
              <button type="button" className="text-xs font-semibold text-[#0087C3]" onClick={loadDefaults}>
                Load defaults for this role
              </button>
            ) : null}
          </div>
          <div className="mt-2">
            <PermissionMatrix
              value={permissions}
              onChange={setPermissions}
              readOnly={!canSave}
              isLocked={(key) => !grantable.has(key) && !original.has(key)}
            />
          </div>
        </div>

        {canSave || canDelete ? (
          <div className="mt-6 flex flex-wrap gap-3">
            {canSave ? (
              <button
                type="button"
                className={buttonClass}
                disabled={busy || name.trim().length < 2}
                onClick={save}
              >
                {role ? t(I18N_KEYS.COMMON_SAVE) : t(I18N_KEYS.COMMON_CREATE)}
              </button>
            ) : null}
            {role && canDelete ? (
              <button
                type="button"
                className="rounded-xl border border-[#C62127]/30 px-4 py-2 text-sm font-semibold text-[#C62127] disabled:opacity-40"
                disabled={busy || role.employeeCount > 0}
                title={role.employeeCount > 0 ? 'Reassign people before deleting' : undefined}
                onClick={remove}
              >
                Delete
              </button>
            ) : null}
            {role ? (
              <button
                type="button"
                className={ghostButtonClass}
                onClick={() => exportRolesCsv([role], `role-${role.key}.csv`)}
              >
                Export this role
              </button>
            ) : null}
          </div>
        ) : null}
      </article>
    </div>
  );
}
