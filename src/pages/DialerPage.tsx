import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { I18N_KEYS, PERMISSIONS } from '../shared';
import {
  buttonClass,
  cardClass,
  fieldClass,
  pageEyebrowClass,
  pageLeadClass,
  pageTitleClass,
  tableClass,
  tdClass,
  thClass,
} from '../components/ui';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';
import { t, translateMessage } from '../lib/i18n';
import { fetchCallReport, fetchCalls, fetchDialerQueue, logCall, type DialerQueueItem } from '../lib/modules-api';

const OUTCOMES = ['CONNECTED', 'NO_ANSWER', 'BUSY', 'RNR', 'WRONG_NUMBER', 'FAILED'] as const;

const fmtDuration = (sec: number) => `${Math.floor(sec / 60)}m ${sec % 60}s`;

export function DialerPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const can = (key: string) => user?.permissions.includes(key) ?? false;
  const canCall = can(PERMISSIONS.DIALER_USE);
  const canReport = can(PERMISSIONS.DIALER_REPORT_VIEW);
  const [active, setActive] = useState<DialerQueueItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  const queue = useQuery({ queryKey: ['dialer', 'queue'], queryFn: fetchDialerQueue });
  const calls = useQuery({ queryKey: ['dialer', 'calls'], queryFn: () => fetchCalls(), enabled: canCall || canReport });
  const report = useQuery({ queryKey: ['dialer', 'report'], queryFn: () => fetchCallReport(), enabled: canReport });
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['dialer'] });
  const fail = (err: unknown) => setError(translateMessage(err instanceof ApiError ? err.message : err));

  return (
    <div className="space-y-7">
      <header>
        <p className={pageEyebrowClass}>Employees</p>
        <h1 className={pageTitleClass}>{t(I18N_KEYS.NAV_DIALER)}</h1>
        <p className={pageLeadClass}>
          Your call queue, call log and performance. Calls are logged here; the phone line itself is connected
          through the telephony integration later.
        </p>
      </header>
      {error ? <p className="text-sm text-[#C62127]">{error}</p> : null}

      {report.data ? (
        <section className="grid gap-4 md:grid-cols-4">
          {[
            ['Calls (7 days)', report.data.totals.calls],
            ['Connected', report.data.totals.connected],
            ['Connect rate', `${report.data.totals.connectRate}%`],
            ['Talk time', fmtDuration(report.data.totals.totalSec)],
          ].map(([label, value]) => (
            <div key={String(label)} className={cardClass}>
              <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
              <p className="mt-2 text-2xl font-semibold text-slate-800">{value}</p>
            </div>
          ))}
        </section>
      ) : null}

      <section className={cardClass}>
        <h2 className="font-display text-xl text-[#0c1624]">
          Call queue ({queue.data?.total ?? 0}, due now {queue.data?.due ?? 0})
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className={tableClass}>
            <thead>
              <tr>
                <th className={thClass}>Lead</th>
                <th className={thClass}>Phone</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>Reminder</th>
                <th className={thClass} />
              </tr>
            </thead>
            <tbody>
              {(queue.data?.items ?? []).map((item) => (
                <tr key={item.id} className="border-t border-slate-100">
                  <td className={tdClass}>
                    {item.name}
                    {item.due ? <span className="ml-2 rounded bg-red-100 px-1.5 text-xs text-red-700">due</span> : null}
                  </td>
                  <td className={tdClass}>{item.phone}</td>
                  <td className={tdClass}>{item.status}</td>
                  <td className={tdClass}>{item.reminderAt ? new Date(item.reminderAt).toLocaleString() : '—'}</td>
                  <td className={tdClass}>
                    {canCall ? (
                      <button type="button" className="text-sm font-semibold text-[#0087C3]" onClick={() => setActive(item)}>
                        Log call
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!queue.isLoading && (queue.data?.items.length ?? 0) === 0 ? (
            <p className="py-6 text-sm text-slate-400">Nothing to call right now.</p>
          ) : null}
        </div>
      </section>

      {active ? (
        <section className={cardClass}>
          <h2 className="font-display text-xl text-[#0c1624]">
            Log call: {active.name} ({active.phone})
          </h2>
          <form
            className="mt-4 grid gap-3 md:grid-cols-4"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              setError(null);
              logCall({
                leadId: active.id,
                outcome: String(form.get('outcome')),
                durationSec: Number(form.get('minutes') || 0) * 60 + Number(form.get('seconds') || 0),
                notes: String(form.get('notes') || ''),
              })
                .then(() => {
                  setActive(null);
                  refresh();
                })
                .catch(fail);
            }}
          >
            <select name="outcome" className={fieldClass} defaultValue="CONNECTED">
              {OUTCOMES.map((outcome) => (
                <option key={outcome} value={outcome}>
                  {outcome.replace('_', ' ')}
                </option>
              ))}
            </select>
            <input name="minutes" type="number" min={0} placeholder="Minutes" className={fieldClass} />
            <input name="seconds" type="number" min={0} max={59} placeholder="Seconds" className={fieldClass} />
            <input name="notes" placeholder="Notes" className={fieldClass} />
            <button type="submit" className={buttonClass}>
              Save call
            </button>
          </form>
        </section>
      ) : null}

      {report.data && report.data.byEmployee.length > 0 ? (
        <section className={cardClass}>
          <h2 className="font-display text-xl text-[#0c1624]">Team report (last 7 days)</h2>
          <div className="mt-4 overflow-x-auto">
            <table className={tableClass}>
              <thead>
                <tr>
                  <th className={thClass}>Employee</th>
                  <th className={thClass}>Calls</th>
                  <th className={thClass}>Connected</th>
                  <th className={thClass}>Rate</th>
                  <th className={thClass}>Talk time</th>
                </tr>
              </thead>
              <tbody>
                {report.data.byEmployee.map((row) => (
                  <tr key={row.employeeId} className="border-t border-slate-100">
                    <td className={tdClass}>
                      {row.name} <span className="text-xs text-slate-400">{row.employeeCode}</span>
                    </td>
                    <td className={tdClass}>{row.calls}</td>
                    <td className={tdClass}>{row.connected}</td>
                    <td className={tdClass}>{row.connectRate}%</td>
                    <td className={tdClass}>{fmtDuration(row.totalSec)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <section className={cardClass}>
        <h2 className="font-display text-xl text-[#0c1624]">Recent calls</h2>
        <div className="mt-4 overflow-x-auto">
          <table className={tableClass}>
            <thead>
              <tr>
                <th className={thClass}>When</th>
                <th className={thClass}>Lead</th>
                <th className={thClass}>By</th>
                <th className={thClass}>Outcome</th>
                <th className={thClass}>Duration</th>
              </tr>
            </thead>
            <tbody>
              {(calls.data ?? []).slice(0, 50).map((call) => (
                <tr key={call.id} className="border-t border-slate-100">
                  <td className={tdClass}>{new Date(call.startedAt).toLocaleString()}</td>
                  <td className={tdClass}>{call.leadName}</td>
                  <td className={tdClass}>{call.employeeName}</td>
                  <td className={tdClass}>{call.outcome}</td>
                  <td className={tdClass}>{fmtDuration(call.durationSec)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
