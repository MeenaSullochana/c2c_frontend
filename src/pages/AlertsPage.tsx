import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { I18N_KEYS, ORG_ROLES, ORG_ROLE_LABELS, PERMISSIONS } from '../shared';
import {
  buttonClass,
  cardClass,
  fieldClass,
  pageEyebrowClass,
  pageLeadClass,
  pageTitleClass,
} from '../components/ui';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';
import { t, translateMessage } from '../lib/i18n';
import {
  createAlert,
  deleteAlert,
  fetchBranches,
  fetchMyAlerts,
  fetchSentAlerts,
  markAlertRead,
} from '../lib/modules-api';

const severityStyle = {
  INFO: 'bg-sky-100 text-sky-700',
  WARNING: 'bg-amber-100 text-amber-700',
  CRITICAL: 'bg-red-100 text-red-700',
} as const;

const AUDIENCES = ['ALL', 'BRANCH', 'ROLE'] as const;

export function AlertsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const can = (key: string) => user?.permissions.includes(key) ?? false;
  const canCreate = can(PERMISSIONS.ALERT_CREATE);
  const canBroadcast = can(PERMISSIONS.ALERT_BROADCAST);
  const [tab, setTab] = useState<'inbox' | 'sent'>('inbox');
  const [error, setError] = useState<string | null>(null);
  const [audience, setAudience] = useState<(typeof AUDIENCES)[number]>(canBroadcast ? 'ALL' : 'BRANCH');
  const [branchIds, setBranchIds] = useState<string[]>([]);
  const [orgRoles, setOrgRoles] = useState<string[]>([]);

  const inbox = useQuery({ queryKey: ['alerts', 'inbox'], queryFn: fetchMyAlerts });
  const sent = useQuery({ queryKey: ['alerts', 'sent'], queryFn: fetchSentAlerts, enabled: canCreate && tab === 'sent' });
  const branches = useQuery({ queryKey: ['branches'], queryFn: fetchBranches, enabled: canCreate });

  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['alerts'] });
  const fail = (err: unknown) => setError(translateMessage(err instanceof ApiError ? err.message : err));
  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

  return (
    <div className="space-y-7">
      <header>
        <p className={pageEyebrowClass}>Employees</p>
        <h1 className={pageTitleClass}>{t(I18N_KEYS.NAV_ALERTS)}</h1>
        <p className={pageLeadClass}>
          Notices from your managers and the head office. Unread: {inbox.data?.unread ?? 0}.
        </p>
      </header>
      {error ? <p className="text-sm text-[#C62127]">{error}</p> : null}

      {canCreate ? (
        <section className={cardClass}>
          <h2 className="font-display text-xl text-[#0c1624]">Send an alert</h2>
          <form
            className="mt-4 grid gap-3 md:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              const formEl = event.currentTarget;
              const form = new FormData(formEl);
              setError(null);
              createAlert({
                title: String(form.get('title')),
                message: String(form.get('message')),
                severity: String(form.get('severity')),
                audienceType: audience,
                branchIds: audience === 'BRANCH' ? branchIds : [],
                orgRoles: audience === 'ROLE' ? orgRoles : [],
                expiresAt: form.get('expiresAt') ? new Date(String(form.get('expiresAt'))).toISOString() : undefined,
              })
                .then(() => {
                  formEl.reset();
                  setBranchIds([]);
                  setOrgRoles([]);
                  refresh();
                })
                .catch(fail);
            }}
          >
            <input name="title" placeholder="Title" className={fieldClass} required minLength={2} />
            <select name="severity" className={fieldClass} defaultValue="INFO">
              <option value="INFO">Info</option>
              <option value="WARNING">Warning</option>
              <option value="CRITICAL">Critical</option>
            </select>
            <textarea
              name="message"
              placeholder="Message"
              className={`${fieldClass} md:col-span-2`}
              rows={3}
              required
              minLength={2}
            />
            <select
              className={fieldClass}
              value={audience}
              onChange={(event) => setAudience(event.target.value as (typeof AUDIENCES)[number])}
            >
              {AUDIENCES.filter((item) => item !== 'ALL' || canBroadcast).map((item) => (
                <option key={item} value={item}>
                  {item === 'ALL' ? 'Everyone' : item === 'BRANCH' ? 'Selected branches' : 'Selected roles'}
                </option>
              ))}
            </select>
            <input name="expiresAt" type="datetime-local" className={fieldClass} aria-label="Expires at" />
            {audience === 'BRANCH' ? (
              <div className="flex flex-wrap gap-3 md:col-span-2">
                {(branches.data ?? []).map((branch) => (
                  <label key={branch.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={branchIds.includes(branch.id)}
                      onChange={() => setBranchIds((list) => toggle(list, branch.id))}
                    />
                    {branch.name}
                  </label>
                ))}
              </div>
            ) : null}
            {audience === 'ROLE' ? (
              <div className="flex flex-wrap gap-3 md:col-span-2">
                {ORG_ROLES.map((role) => (
                  <label key={role} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={orgRoles.includes(role)}
                      onChange={() => setOrgRoles((list) => toggle(list, role))}
                    />
                    {ORG_ROLE_LABELS[role]}
                  </label>
                ))}
              </div>
            ) : null}
            <button type="submit" className={buttonClass}>
              Send
            </button>
          </form>
        </section>
      ) : null}

      {canCreate ? (
        <div className="flex gap-2 text-sm font-semibold">
          {(['inbox', 'sent'] as const).map((item) => (
            <button
              key={item}
              type="button"
              className={tab === item ? 'text-[#C62127] underline' : 'text-slate-500'}
              onClick={() => setTab(item)}
            >
              {item === 'inbox' ? 'Inbox' : 'Sent by me'}
            </button>
          ))}
        </div>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-2">
        {tab === 'inbox'
          ? (inbox.data?.items ?? []).map((alert) => (
              <article key={alert.id} className={`${cardClass} ${alert.read ? 'opacity-70' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold text-slate-800">{alert.title}</p>
                  <span className={`rounded-lg px-2 py-1 text-xs font-semibold ${severityStyle[alert.severity]}`}>
                    {alert.severity}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{alert.message}</p>
                <p className="mt-3 text-xs text-slate-400">
                  {alert.createdByName}
                  {alert.createdAt ? ` · ${new Date(alert.createdAt).toLocaleString()}` : ''}
                </p>
                {!alert.read ? (
                  <button
                    type="button"
                    className="mt-3 text-sm font-semibold text-[#0087C3]"
                    onClick={() => markAlertRead(alert.id).then(refresh).catch(fail)}
                  >
                    Mark as read
                  </button>
                ) : null}
              </article>
            ))
          : (sent.data ?? []).map((alert) => (
              <article key={alert.id} className={cardClass}>
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold text-slate-800">{alert.title}</p>
                  <span className={`rounded-lg px-2 py-1 text-xs font-semibold ${severityStyle[alert.severity]}`}>
                    {alert.severity}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{alert.message}</p>
                <p className="mt-3 text-xs text-slate-400">
                  To: {alert.audienceLabel} · {alert.recipientCount ?? 0} people · read by {alert.readCount ?? 0}
                </p>
                <button
                  type="button"
                  className="mt-3 text-sm font-semibold text-[#C62127]"
                  onClick={() => {
                    if (!window.confirm('Delete this alert?')) return;
                    deleteAlert(alert.id).then(refresh).catch(fail);
                  }}
                >
                  Delete
                </button>
              </article>
            ))}
        {tab === 'inbox' && !inbox.isLoading && (inbox.data?.items.length ?? 0) === 0 ? (
          <p className="text-sm text-slate-400">No alerts.</p>
        ) : null}
      </section>
    </div>
  );
}
