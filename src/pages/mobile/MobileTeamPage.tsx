import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ORG_ROLES, ORG_ROLE_LABELS } from '../../shared';
import { fieldClass } from '../../components/ui';
import { fetchTeam, type TeamMember } from '../../lib/modules-api';

export const todayStyle: Record<TeamMember['today'], { label: string; className: string }> = {
  CLOCKED_IN: { label: 'In', className: 'bg-emerald-100 text-emerald-700' },
  CLOCKED_OUT: { label: 'Out', className: 'bg-slate-200 text-slate-600' },
  ON_LEAVE: { label: 'Leave', className: 'bg-sky-100 text-sky-700' },
  NOT_MARKED: { label: 'Not marked', className: 'bg-amber-100 text-amber-700' },
};

/** "My team": everyone in my data scope. A Business Head sees all employees. */
export function MobileTeamPage() {
  const [orgRole, setOrgRole] = useState('');
  const [search, setSearch] = useState('');
  const team = useQuery({
    queryKey: ['app-team', orgRole, search],
    queryFn: () => fetchTeam({ ...(orgRole ? { orgRole } : {}), ...(search ? { search } : {}) }),
  });
  const data = team.data;

  return (
    <div className="space-y-4">
      <h1 className="font-display text-[#0c1624]">My team</h1>

      {data ? (
        <section className="grid grid-cols-4 gap-2 text-center text-xs">
          {[
            ['Total', data.summary.total],
            ['In today', data.summary.clockedIn],
            ['On leave', data.summary.onLeave],
            ['Not marked', data.summary.notMarked],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-xl bg-white p-2 shadow-sm">
              <p className="text-lg font-semibold text-slate-800">{value}</p>
              <p className="text-slate-500">{label}</p>
            </div>
          ))}
        </section>
      ) : null}

      <div className="flex gap-2">
        <input
          className={fieldClass}
          placeholder="Name, ID or phone"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select className={fieldClass} value={orgRole} onChange={(event) => setOrgRole(event.target.value)}>
          <option value="">All roles</option>
          {ORG_ROLES.map((role) => (
            <option key={role} value={role}>
              {ORG_ROLE_LABELS[role]}
              {data?.summary.byRole[role] ? ` (${data.summary.byRole[role]})` : ''}
            </option>
          ))}
        </select>
      </div>

      {team.isLoading ? <p className="text-sm text-slate-400">Loading…</p> : null}
      <ul className="space-y-2">
        {(data?.members ?? []).map((member) => {
          const state = todayStyle[member.today];
          return (
            <li key={member.id}>
              <Link to={`/m/team/${member.id}`} className="block rounded-2xl bg-white p-3 shadow-sm active:bg-slate-50">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-800">{member.name}</p>
                    <p className="truncate text-xs text-slate-500">
                      {member.employeeCode} · {ORG_ROLE_LABELS[member.orgRole as keyof typeof ORG_ROLE_LABELS] ?? member.orgRole}
                      {member.employmentType === 'CONTRACT' ? ' · Contract' : ''}
                    </p>
                    <p className="truncate text-xs text-slate-400">{member.branchName}</p>
                  </div>
                  <span className={`shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold ${state.className}`}>
                    {state.label}
                  </span>
                </div>
                {data?.performance ? (
                  <p className="mt-2 text-xs text-slate-500">
                    Leads {member.assignedLeads ?? 0} · Calls (7d) {member.calls7d ?? 0} · Connected{' '}
                    {member.connected7d ?? 0}
                    {member.pendingLeaves ? ` · ${member.pendingLeaves} leave pending` : ''}
                  </p>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
      {!team.isLoading && (data?.members.length ?? 0) === 0 ? (
        <p className="text-sm text-slate-400">No employees found.</p>
      ) : null}
    </div>
  );
}
