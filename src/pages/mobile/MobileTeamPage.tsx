import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { I18N_KEYS, ORG_ROLES, ORG_ROLE_LABELS, type I18nKey } from '../../shared';
import { fieldClass } from '../../components/ui';
import { t } from '../../lib/i18n';
import {
  fetchTeamLevel,
  type TeamBranch,
  type TeamCrumb,
  type TeamFigures,
  type TeamLevel,
  type TeamMember,
  type TeamNode,
  type TeamSummary,
} from '../../lib/modules-api';

export const todayStyle: Record<TeamMember['today'], { label: I18nKey; className: string }> = {
  CLOCKED_IN: { label: I18N_KEYS.TEAM_TODAY_IN, className: 'bg-emerald-100 text-emerald-700' },
  CLOCKED_OUT: { label: I18N_KEYS.TEAM_TODAY_OUT, className: 'bg-slate-200 text-slate-600' },
  ON_LEAVE: { label: I18N_KEYS.TEAM_TODAY_LEAVE, className: 'bg-sky-100 text-sky-700' },
  NOT_MARKED: { label: I18N_KEYS.TEAM_NOT_MARKED, className: 'bg-amber-100 text-amber-700' },
};

export type TeamTab = 'level' | 'branches' | 'all';
type Tab = TeamTab;

const roleLabel = (role?: string) => (role ? (ORG_ROLE_LABELS[role as keyof typeof ORG_ROLE_LABELS] ?? role) : '');

export function teamHref(target: { kind: TeamCrumb['kind']; id: string | null }, tab: Tab = 'level') {
  const params = new URLSearchParams();
  if (target.kind === 'employee' && target.id) params.set('underId', target.id);
  if (target.kind === 'branch' && target.id) params.set('branchId', target.id);
  if (tab !== 'level') params.set('tab', tab);
  const query = params.toString();
  return query ? `/m/team?${query}` : '/m/team';
}

function Figures({ value, prefix }: { value: Partial<TeamFigures>; prefix?: string }) {
  return (
    <p className="mt-2 text-xs text-slate-500">
      {prefix ? `${prefix}: ` : ''}
      {t(I18N_KEYS.TEAM_LEADS)} {value.assignedLeads ?? 0} · {t(I18N_KEYS.TEAM_CALLS)} {value.calls7d ?? 0} ·{' '}
      {t(I18N_KEYS.TEAM_CONNECTED)} {value.connected7d ?? 0}
    </p>
  );
}

export function TeamBreadcrumb({ crumbs }: { crumbs: TeamCrumb[] }) {
  if (crumbs.length < 2) return null;
  const back = crumbs[crumbs.length - 2];
  return (
    <nav className="flex flex-wrap items-center gap-1 text-xs text-slate-500">
      <Link to={teamHref(back)} className="me-2 text-sm font-semibold text-[#0087C3]">
        ← {t(I18N_KEYS.TEAM_BACK)}
      </Link>
      {crumbs.map((crumb, index) => {
        const label = crumb.kind === 'root' ? t(I18N_KEYS.NAV_MY_TEAM) : crumb.name;
        return (
          <span key={`${crumb.kind}-${crumb.id}`} className="flex items-center gap-1">
            {index > 0 ? <span aria-hidden>›</span> : null}
            {index === crumbs.length - 1 ? (
              <span className="font-semibold text-slate-800">{label}</span>
            ) : (
              <Link to={teamHref(crumb)} className="font-semibold text-[#0087C3]">
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}

function Summary({ summary }: { summary: TeamSummary }) {
  const cells: Array<[I18nKey, number]> = [
    [I18N_KEYS.TEAM_TOTAL, summary.total],
    [I18N_KEYS.TEAM_IN_TODAY, summary.clockedIn],
    [I18N_KEYS.TEAM_ON_LEAVE, summary.onLeave],
    [I18N_KEYS.TEAM_NOT_MARKED, summary.notMarked],
  ];
  return (
    <section className="grid grid-cols-4 gap-2 text-center text-xs">
      {cells.map(([label, value]) => (
        <div key={label} className="rounded-xl bg-white p-2 shadow-sm">
          <p className="text-lg font-semibold text-slate-800">{value}</p>
          <p className="text-slate-500">{t(label)}</p>
        </div>
      ))}
    </section>
  );
}

function BranchCard({ branch, performance }: { branch: TeamBranch; performance: boolean }) {
  return (
    <Link
      to={teamHref({ kind: 'branch', id: branch.id })}
      className="block rounded-2xl bg-white p-3 shadow-sm active:bg-slate-50"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold text-slate-800">{branch.name}</p>
          <p className="truncate text-xs text-slate-500">
            {t(I18N_KEYS.TEAM_BRANCH)} {branch.code} · {branch.cityName}
          </p>
          {branch.manager ? (
            <p className="truncate text-xs text-slate-400">
              {roleLabel('BRANCH_MANAGER')}: {branch.manager.name}
            </p>
          ) : null}
        </div>
        <span className="shrink-0 rounded-lg bg-[#0087C3]/10 px-2 py-1 text-[11px] font-semibold text-[#0087C3]">
          {branch.underCount} {t(I18N_KEYS.TEAM_PEOPLE)} ›
        </span>
      </div>
      {performance ? <Figures value={branch.summary} /> : null}
    </Link>
  );
}

function MemberCard({ member, performance }: { member: TeamMember; performance: boolean }) {
  const state = todayStyle[member.today];
  const profile = `/m/team/${member.id}`;
  return (
    <div className="rounded-2xl bg-white shadow-sm">
      <Link
        to={member.canDrill ? teamHref({ kind: 'employee', id: member.id }) : profile}
        className="block rounded-2xl p-3 active:bg-slate-50"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-800">{member.name}</p>
            <p className="truncate text-xs text-slate-500">
              {member.employeeCode} · {roleLabel(member.orgRole)}
              {member.employmentType === 'CONTRACT' ? ` · ${t(I18N_KEYS.TEAM_CONTRACT)}` : ''}
            </p>
            <p className="truncate text-xs text-slate-400">{member.areaName || member.branchName}</p>
          </div>
          <span className={`shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold ${state.className}`}>
            {t(state.label)}
          </span>
        </div>
        {performance ? (
          member.canDrill && member.team ? (
            <Figures value={member.team} prefix={t(I18N_KEYS.TEAM_TEAM_FIGURES)} />
          ) : (
            <Figures value={member} />
          )
        ) : null}
        {member.pendingLeaves ? (
          <p className="mt-1 text-xs text-amber-700">
            {member.pendingLeaves} {t(I18N_KEYS.TEAM_LEAVE_PENDING)}
          </p>
        ) : null}
        {member.canDrill ? (
          <p className="mt-2 text-xs font-semibold text-[#0087C3]">
            {member.underCount} {t(I18N_KEYS.TEAM_UNDER)} ›
          </p>
        ) : null}
      </Link>
      {member.canDrill ? (
        <Link to={profile} className="block border-t border-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
          {t(I18N_KEYS.TEAM_PROFILE)}
        </Link>
      ) : null}
    </div>
  );
}

function NodeList({ nodes, performance }: { nodes: TeamNode[]; performance: boolean }) {
  if (nodes.length === 0) return <p className="text-sm text-slate-400">{t(I18N_KEYS.TEAM_EMPTY)}</p>;
  return (
    <ul className="space-y-2">
      {nodes.map((node) => (
        <li key={`${node.kind}-${node.id}`}>
          {node.kind === 'branch' ? (
            <BranchCard branch={node} performance={performance} />
          ) : (
            <MemberCard member={node} performance={performance} />
          )}
        </li>
      ))}
    </ul>
  );
}

/** Summary, tabs and list for one point in the hierarchy. Used on the team page and on a profile. */
export function TeamLevelView({
  level,
  tab,
  onTab,
}: {
  level: TeamLevel;
  tab: Tab;
  onTab: (tab: Tab) => void;
}) {
  const [orgRole, setOrgRole] = useState('');
  const [search, setSearch] = useState('');
  const q = search.trim().toLowerCase();
  const filtering = Boolean(q || orgRole);
  const current: Tab = tab === 'branches' && level.branches.length === 0 ? 'level' : tab;

  const tabs: Array<[Tab, I18nKey, number]> = [['level', I18N_KEYS.TEAM_TAB_LEVEL, level.nodes.length]];
  if (level.branches.length > 0) tabs.push(['branches', I18N_KEYS.TEAM_TAB_BRANCHES, level.branches.length]);
  tabs.push(['all', I18N_KEYS.TEAM_TAB_ALL, level.members.length]);

  const nodes: TeamNode[] = filtering
    ? level.members.filter(
        (row) =>
          (!orgRole || row.orgRole === orgRole) &&
          (!q || [row.name, row.employeeCode, row.phone].some((value) => value.toLowerCase().includes(q))),
      )
    : current === 'branches'
      ? level.branches
      : current === 'all'
        ? level.members
        : level.nodes;

  return (
    <div className="space-y-4">
      <Summary summary={level.summary} />

      <div className="flex gap-2">
        <input
          className={`${fieldClass} min-w-0`}
          placeholder={t(I18N_KEYS.TEAM_SEARCH)}
          aria-label={t(I18N_KEYS.TEAM_SEARCH)}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          className={`${fieldClass} min-w-0`}
          aria-label={t(I18N_KEYS.TEAM_ALL_ROLES)}
          value={orgRole}
          onChange={(event) => setOrgRole(event.target.value)}
        >
          <option value="">{t(I18N_KEYS.TEAM_ALL_ROLES)}</option>
          {ORG_ROLES.filter((role) => level.summary.byRole[role]).map((role) => (
            <option key={role} value={role}>
              {ORG_ROLE_LABELS[role]} ({level.summary.byRole[role]})
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-2" role="tablist">
        {tabs.map(([key, label, count]) => {
          const selected = !filtering && current === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => {
                setSearch('');
                setOrgRole('');
                onTab(key);
              }}
              className={`flex-1 rounded-xl px-2 py-2 text-xs font-semibold ${
                selected ? 'bg-[#0087C3] text-white' : 'bg-white text-slate-600 shadow-sm'
              }`}
            >
              {t(label)} ({count})
            </button>
          );
        })}
      </div>

      <NodeList nodes={nodes} performance={level.performance} />
    </div>
  );
}

/** "My team": tap a person or branch to see everyone under them, at every level. */
export function MobileTeamPage() {
  const [params, setParams] = useSearchParams();
  const underId = params.get('underId') ?? '';
  const branchId = params.get('branchId') ?? '';
  const rawTab = params.get('tab');
  const tab: Tab = rawTab === 'branches' || rawTab === 'all' ? rawTab : 'level';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [underId, branchId]);

  const team = useQuery({
    queryKey: ['app-team', 'level', underId, branchId],
    queryFn: () => fetchTeamLevel({ underId, branchId }),
    retry: 1,
  });
  const data = team.data;

  const setTab = (next: Tab) => {
    const copy = new URLSearchParams(params);
    if (next === 'level') copy.delete('tab');
    else copy.set('tab', next);
    setParams(copy, { replace: true });
  };

  return (
    <div className="space-y-4">
      <header className="space-y-2">
        {data ? <TeamBreadcrumb crumbs={data.breadcrumb} /> : null}
        <h1 className="font-display text-[#0c1624]">
          {data && data.parent.kind !== 'root' ? data.parent.name : t(I18N_KEYS.NAV_MY_TEAM)}
        </h1>
        {data?.parent.kind === 'employee' ? (
          <p className="flex items-center justify-between text-sm text-slate-500">
            <span>{roleLabel(data.parent.orgRole)}</span>
            <Link to={`/m/team/${data.parent.id}`} className="font-semibold text-[#0087C3]">
              {t(I18N_KEYS.TEAM_PROFILE)}
            </Link>
          </p>
        ) : null}
        {data?.parent.kind === 'branch' ? <p className="text-sm text-slate-500">{t(I18N_KEYS.TEAM_BRANCH)}</p> : null}
      </header>

      {team.isLoading ? <p className="text-sm text-slate-400">{t(I18N_KEYS.COMMON_LOADING)}</p> : null}
      {team.isError ? (
        <div className="space-y-2 text-sm">
          <p className="text-[#C62127]">{t(I18N_KEYS.TEAM_UNAVAILABLE)}</p>
          <Link to="/m/team" className="font-semibold text-[#0087C3]">
            ← {t(I18N_KEYS.NAV_MY_TEAM)}
          </Link>
        </div>
      ) : null}
      {data ? <TeamLevelView key={`${underId}-${branchId}`} level={data} tab={tab} onTab={setTab} /> : null}
    </div>
  );
}
