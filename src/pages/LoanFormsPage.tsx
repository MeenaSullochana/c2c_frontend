import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { I18N_KEYS, LOAN_TYPES, LOAN_TYPE_LABELS, PERMISSIONS } from '../shared';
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
import { useAuth } from '../lib/auth';
import { t, translateMessage } from '../lib/i18n';
import {
  createLoanForm,
  decideLoanForm,
  deleteLoanForm,
  fetchLoanForms,
  submitLoanForm,
  type LoanFormRecord,
} from '../lib/modules-api';

const FILTERS = ['', 'DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'] as const;
const statusStyle: Record<LoanFormRecord['status'], string> = {
  DRAFT: 'bg-slate-200 text-slate-600',
  SUBMITTED: 'bg-amber-100 text-amber-700',
  APPROVED: 'bg-emerald-100 text-emerald-700',
  REJECTED: 'bg-red-100 text-red-700',
};

export function LoanFormsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const can = (key: string) => user?.permissions.includes(key) ?? false;
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('');
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const forms = useQuery({ queryKey: ['loan-forms', filter], queryFn: () => fetchLoanForms(filter) });
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['loan-forms'] });
  const fail = (err: unknown) => setError(translateMessage(err instanceof ApiError ? err.message : err));

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className={pageEyebrowClass}>Employees</p>
          <h1 className={pageTitleClass}>{t(I18N_KEYS.NAV_LOAN_FORMS)}</h1>
          <p className={pageLeadClass}>
            Applications prepared by acquisition managers. Managers in the reporting line review submitted forms.
          </p>
        </div>
        {can(PERMISSIONS.LOAN_FORM_CREATE) ? (
          <button type="button" className={buttonClass} onClick={() => setShowCreate((value) => !value)}>
            {showCreate ? 'Hide form' : 'New loan form'}
          </button>
        ) : null}
      </header>
      {error ? <p className="text-sm text-[#C62127]">{error}</p> : null}

      {showCreate ? (
        <section className={cardClass}>
          <form
            className="grid gap-3 md:grid-cols-3"
            onSubmit={(event) => {
              event.preventDefault();
              const formEl = event.currentTarget;
              const form = new FormData(formEl);
              setError(null);
              createLoanForm({
                applicantName: String(form.get('applicantName')),
                phone: String(form.get('phone') || ''),
                email: String(form.get('email') || ''),
                city: String(form.get('city') || ''),
                companyName: String(form.get('companyName') || ''),
                monthlyIncome: Number(form.get('monthlyIncome') || 0),
                loanType: String(form.get('loanType')),
                bankName: String(form.get('bankName') || ''),
                amount: Number(form.get('amount')),
                tenureMonths: Number(form.get('tenureMonths')),
                notes: String(form.get('notes') || ''),
              })
                .then(() => {
                  formEl.reset();
                  setShowCreate(false);
                  refresh();
                })
                .catch(fail);
            }}
          >
            <input name="applicantName" placeholder="Applicant name" className={fieldClass} required minLength={2} />
            <input name="phone" placeholder="Phone" className={fieldClass} />
            <input name="email" type="email" placeholder="Email" className={fieldClass} />
            <input name="city" placeholder="City" className={fieldClass} />
            <input name="companyName" placeholder="Company" className={fieldClass} />
            <input name="monthlyIncome" type="number" min={0} placeholder="Monthly income" className={fieldClass} />
            <select name="loanType" className={fieldClass} defaultValue="PL">
              {LOAN_TYPES.map((code) => (
                <option key={code} value={code}>
                  {LOAN_TYPE_LABELS[code]}
                </option>
              ))}
            </select>
            <input name="bankName" placeholder="Preferred bank" className={fieldClass} />
            <input name="amount" type="number" min={1} placeholder="Loan amount" className={fieldClass} required />
            <input
              name="tenureMonths"
              type="number"
              min={1}
              max={480}
              placeholder="Tenure (months)"
              className={fieldClass}
              required
            />
            <input name="notes" placeholder="Notes" className={`${fieldClass} md:col-span-2`} />
            <button type="submit" className={buttonClass}>
              {t(I18N_KEYS.COMMON_CREATE)}
            </button>
          </form>
        </section>
      ) : null}

      <section className={cardClass}>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <button
              key={item || 'all'}
              type="button"
              className={filter === item ? buttonClass : ghostButtonClass}
              onClick={() => setFilter(item)}
            >
              {item ? item[0] + item.slice(1).toLowerCase() : 'All'}
            </button>
          ))}
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className={tableClass}>
            <thead>
              <tr>
                <th className={thClass}>Form</th>
                <th className={thClass}>Applicant</th>
                <th className={thClass}>Loan</th>
                <th className={thClass}>Owner</th>
                <th className={thClass}>Status</th>
                <th className={thClass} />
              </tr>
            </thead>
            <tbody>
              {(forms.data ?? []).map((form) => (
                <tr key={form.id} className="border-t border-slate-100">
                  <td className={tdClass}>{form.formNo}</td>
                  <td className={tdClass}>
                    {form.applicantName}
                    <div className="text-xs text-slate-400">{form.phone}</div>
                  </td>
                  <td className={tdClass}>
                    {LOAN_TYPE_LABELS[form.loanType as keyof typeof LOAN_TYPE_LABELS] ?? form.loanType}
                    <div className="text-xs text-slate-400">
                      {form.amount.toLocaleString('en-IN')} / {form.tenureMonths} mo
                    </div>
                  </td>
                  <td className={tdClass}>
                    {form.ownerName}
                    <div className="text-xs text-slate-400">{form.ownerCode}</div>
                  </td>
                  <td className={tdClass}>
                    <span className={`rounded-lg px-2 py-1 text-xs font-semibold ${statusStyle[form.status]}`}>
                      {form.status}
                    </span>
                    {form.decisionRemarks ? (
                      <div className="mt-1 text-xs text-slate-400">{form.decisionRemarks}</div>
                    ) : null}
                  </td>
                  <td className={`${tdClass} space-x-3 whitespace-nowrap text-sm font-semibold`}>
                    {form.status === 'DRAFT' && can(PERMISSIONS.LOAN_FORM_SUBMIT) ? (
                      <button type="button" className="text-[#0087C3]" onClick={() => submitLoanForm(form.id).then(refresh).catch(fail)}>
                        Submit
                      </button>
                    ) : null}
                    {form.status === 'SUBMITTED' && can(PERMISSIONS.LOAN_FORM_APPROVE) ? (
                      <>
                        <button type="button" className="text-emerald-600" onClick={() => decideLoanForm(form.id, 'approve').then(refresh).catch(fail)}>
                          Approve
                        </button>
                        <button
                          type="button"
                          className="text-slate-600"
                          onClick={() => {
                            const remarks = window.prompt('Reason for rejection');
                            if (!remarks) return;
                            decideLoanForm(form.id, 'reject', remarks).then(refresh).catch(fail);
                          }}
                        >
                          Reject
                        </button>
                      </>
                    ) : null}
                    {form.status === 'DRAFT' && can(PERMISSIONS.LOAN_FORM_DELETE) ? (
                      <button
                        type="button"
                        className="text-[#C62127]"
                        onClick={() => {
                          if (!window.confirm('Delete this draft?')) return;
                          deleteLoanForm(form.id).then(refresh).catch(fail);
                        }}
                      >
                        Delete
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!forms.isLoading && (forms.data?.length ?? 0) === 0 ? (
            <p className="py-6 text-sm text-slate-400">No loan forms here yet.</p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
