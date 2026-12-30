import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { I18N_KEYS, ORG_ROLE_LABELS } from '../../shared';
import { cardClass } from '../../components/ui';
import { t } from '../../lib/i18n';
import { fetchTeamMember } from '../../lib/modules-api';
import { TeamBreadcrumb, TeamLevelView, teamHref, type TeamTab } from './MobileTeamPage';

const fmtDate = (value: string) => new Date(value).toLocaleDateString();
const fmtTime = (value: string | null) =>
  value ? new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—';

export function MobileTeamMemberPage() {
  const { id = '' } = useParams();
  const detail = useQuery({ queryKey: ['app-team', 'member', id], queryFn: () => fetchTeamMember(id), enabled: Boolean(id) });
  const data = detail.data;
  const [tab, setTab] = useState<TeamTab>('level');
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (detail.isLoading) return <p className="text-sm text-slate-400">{t(I18N_KEYS.COMMON_LOADING)}</p>;
  if (!data) return <p className="text-sm text-[#C62127]">{t(I18N_KEYS.TEAM_UNAVAILABLE)}</p>;
  const { profile } = data;
  const boss = profile.supervisor ?? profile.manager;

  return (
    <div className="space-y-4">
      {data.team && data.team.breadcrumb.length > 1 ? (
        <TeamBreadcrumb crumbs={data.team.breadcrumb} />
      ) : (
        <Link to="/m/team" className="text-sm font-semibold text-[#0087C3]">
          ← {t(I18N_KEYS.NAV_MY_TEAM)}
        </Link>
      )}
      <section className={cardClass}>
        <p className="text-lg font-semibold text-slate-800">{profile.name}</p>
        <p className="text-sm text-slate-500">
          {profile.employeeCode} · {ORG_ROLE_LABELS[profile.orgRole as keyof typeof ORG_ROLE_LABELS] ?? profile.orgRole}
          {profile.employmentType === 'CONTRACT' ? ' · Contract' : ' · Internal'}
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-xs text-slate-500">
          <div>
            <dt className="uppercase tracking-wide">Branch</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">
              {profile.branch ? (
                <Link to={teamHref({ kind: 'branch', id: profile.branch.id })} className="text-[#0087C3]">
                  {profile.branch.name}
                </Link>
              ) : (
                '—'
              )}
            </dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide">Joined</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">{fmtDate(profile.joiningDate)}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide">Phone</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">
              {profile.phone ? <a href={`tel:${profile.phone}`}>{profile.phone}</a> : '—'}
            </dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide">Reports to</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">
              {boss?.canOpen ? (
                <Link to={teamHref({ kind: 'employee', id: boss.id })} className="text-[#0087C3]">
                  {boss.name}
                </Link>
              ) : (
                (boss?.name ?? '—')
              )}
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="uppercase tracking-wide">Email</dt>
            <dd className="mt-0.5 break-all font-semibold text-slate-800">{profile.email}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide">App login</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">{data.login.status}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide">Last login</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">
              {data.login.lastLoginAt ? new Date(data.login.lastLoginAt).toLocaleString() : 'Never'}
            </dd>
          </div>
        </dl>
      </section>

      {data.team && data.canDrill ? (
        <section className="space-y-3">
          <h2 className="font-display text-[#0c1624]">
            {t(I18N_KEYS.TEAM_MEMBERS_OF)} {profile.name}
          </h2>
          <TeamLevelView level={data.team} tab={tab} onTab={setTab} />
        </section>
      ) : null}

      {data.performance ? (
        <section className={cardClass}>
          <h2 className="font-display text-[#0c1624]">Leads and calls</h2>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            {Object.entries(data.performance.leadsByStatus).map(([status, count]) => (
              <li key={status} className="flex justify-between">
                <span>{status.replace(/_/g, ' ').toLowerCase()}</span>
                <span className="font-semibold">{count}</span>
              </li>
            ))}
            {Object.keys(data.performance.leadsByStatus).length === 0 ? <li className="text-slate-400">No leads assigned.</li> : null}
          </ul>
          <p className="mt-3 text-xs uppercase tracking-wide text-slate-400">Calls, last 7 days</p>
          <ul className="mt-1 space-y-1 text-sm text-slate-600">
            {Object.entries(data.performance.calls7d).map(([outcome, row]) => (
              <li key={outcome} className="flex justify-between">
                <span>{outcome.replace(/_/g, ' ').toLowerCase()}</span>
                <span className="font-semibold">{row.count}</span>
              </li>
            ))}
            {Object.keys(data.performance.calls7d).length === 0 ? <li className="text-slate-400">No calls logged.</li> : null}
          </ul>
        </section>
      ) : null}

      <section className={cardClass}>
        <h2 className="font-display text-[#0c1624]">Attendance (14 days)</h2>
        <ul className="mt-2 space-y-1 text-sm text-slate-600">
          {data.attendance.map((row) => (
            <li key={row.date} className="flex justify-between">
              <span>{row.date}</span>
              <span>
                {fmtTime(row.clockInAt)} – {fmtTime(row.clockOutAt)}
              </span>
            </li>
          ))}
          {data.attendance.length === 0 ? <li className="text-slate-400">No attendance yet.</li> : null}
        </ul>
      </section>

      <section className={cardClass}>
        <h2 className="font-display text-[#0c1624]">Recent leave</h2>
        <ul className="mt-2 space-y-2 text-sm text-slate-600">
          {data.leaves.map((leave) => (
            <li key={leave.id}>
              <p className="flex justify-between">
                <span>
                  {leave.type} · {fmtDate(leave.startDate)} – {fmtDate(leave.endDate)}
                </span>
                <span className="font-semibold">{leave.status}</span>
              </p>
              <p className="text-xs text-slate-400">{leave.reason}</p>
            </li>
          ))}
          {data.leaves.length === 0 ? <li className="text-slate-400">No leave requests.</li> : null}
        </ul>
      </section>
    </div>
  );
}
