import { PERMISSIONS } from '../shared';

const ACTION_ORDER = [
  'view',
  'create',
  'update',
  'delete',
  'apply',
  'approve',
  'reject',
  'assign',
  'import',
  'export',
  'send',
  'revoke',
  'upload',
  'mark',
  'edit',
  'submit',
  'use',
  'manage',
];

const MODULE_LABELS: Record<string, string> = {
  tenant: 'Workspace',
  user: 'Users',
  role: 'Roles',
  integration: 'Integrations',
  billing: 'Billing',
  notification: 'Notifications',
  api_key: 'API keys',
  webhook: 'Webhooks',
  location: 'Locations',
  branch: 'Branches',
  hrm: 'HRM',
  lead: 'Leads',
  dialer: 'Dialer',
  loan_form: 'Loan form',
  company: 'Company category',
  review: 'Google review',
  alert: 'Alerts',
  report: 'Reports',
  app: 'Mobile app',
  admin: 'Admin panel',
};

type Cell = { key: string; action: string };
type Row = { resource: string; cells: Cell[] };
type Module = { id: string; label: string; rows: Row[]; keys: string[]; actions: string[] };

function buildModules(): Module[] {
  const modules = new Map<string, Map<string, Cell[]>>();
  for (const key of Object.values(PERMISSIONS) as string[]) {
    const parts = key.split('.');
    const moduleId = parts[0];
    const resource = parts.length >= 3 ? parts.slice(1, -1).join(' ') : 'general';
    const action = parts[parts.length - 1];
    const rows = modules.get(moduleId) ?? new Map<string, Cell[]>();
    rows.set(resource, [...(rows.get(resource) ?? []), { key, action }]);
    modules.set(moduleId, rows);
  }
  return [...modules.entries()].map(([id, rows]) => {
    const rowList: Row[] = [...rows.entries()].map(([resource, cells]) => ({ resource, cells }));
    const keys = rowList.flatMap((row) => row.cells.map((cell) => cell.key));
    const actions = [...new Set(rowList.flatMap((row) => row.cells.map((cell) => cell.action)))].sort((a, b) => {
      const ai = ACTION_ORDER.indexOf(a);
      const bi = ACTION_ORDER.indexOf(b);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi) || a.localeCompare(b);
    });
    return { id, label: MODULE_LABELS[id] ?? id, rows: rowList, keys, actions };
  });
}

const MODULES = buildModules();

/**
 * Permission editor grouped by module, one row per resource and one column per action
 * (view / create / update / delete / approve …). `isLocked` marks keys the editor may not change.
 */
export function PermissionMatrix({
  value,
  onChange,
  isLocked,
  readOnly = false,
}: {
  value: Set<string>;
  onChange: (next: Set<string>) => void;
  isLocked?: (key: string) => boolean;
  readOnly?: boolean;
}) {
  const locked = (key: string) => readOnly || Boolean(isLocked?.(key));

  function toggle(key: string) {
    if (locked(key)) return;
    const next = new Set(value);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onChange(next);
  }

  function setModule(module: Module, on: boolean) {
    const next = new Set(value);
    for (const key of module.keys) {
      if (locked(key)) continue;
      if (on) next.add(key);
      else next.delete(key);
    }
    onChange(next);
  }

  return (
    <div className="space-y-4">
      {MODULES.map((module) => {
        const selected = module.keys.filter((key) => value.has(key)).length;
        return (
          <section key={module.id} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3">
            <div className="flex items-center justify-between gap-3 px-1">
              <h3 className="text-sm font-semibold text-slate-800">
                {module.label}{' '}
                <span className="text-xs font-normal text-slate-400">
                  {selected}/{module.keys.length}
                </span>
              </h3>
              {readOnly ? null : (
                <div className="flex gap-3 text-xs font-semibold text-[#0087C3]">
                  <button type="button" onClick={() => setModule(module, true)}>
                    All
                  </button>
                  <button type="button" className="text-slate-400" onClick={() => setModule(module, false)}>
                    None
                  </button>
                </div>
              )}
            </div>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-[10px] uppercase tracking-wider text-slate-400">
                    <th className="px-2 py-1 font-semibold" />
                    {module.actions.map((action) => (
                      <th key={action} className="px-2 py-1 text-center font-semibold">
                        {action}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {module.rows.map((row) => (
                    <tr key={row.resource} className="border-t border-slate-100">
                      <td className="whitespace-nowrap px-2 py-1.5 font-medium capitalize text-slate-600">
                        {row.resource.replace(/_/g, ' ')}
                      </td>
                      {module.actions.map((action) => {
                        const cell = row.cells.find((item) => item.action === action);
                        return (
                          <td key={action} className="px-2 py-1.5 text-center">
                            {cell ? (
                              <input
                                type="checkbox"
                                aria-label={cell.key}
                                title={cell.key}
                                checked={value.has(cell.key)}
                                disabled={locked(cell.key)}
                                onChange={() => toggle(cell.key)}
                              />
                            ) : null}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </div>
  );
}
