import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { EMPLOYMENT_TYPES, I18N_KEYS, ORG_ROLES, ORG_ROLE_LABELS, PERMISSIONS } from '../shared';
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
import {
  createOfferLetter,
  fetchBranches,
  fetchOfferLetters,
  offerLetterAction,
  type OfferLetterRecord,
} from '../lib/modules-api';

const statusStyle: Record<OfferLetterRecord['status'], string> = {
  DRAFT: 'bg-slate-200 text-slate-600',
  SENT: 'bg-sky-100 text-sky-700',
  ACCEPTED: 'bg-emerald-100 text-emerald-700',
  DECLINED: 'bg-red-100 text-red-700',
  REVOKED: 'bg-slate-300 text-slate-700',
};

export function OfferLettersPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const can = (key: string) => user?.permissions.includes(key) ?? false;
  const [showCreate, setShowCreate] = useState(false);
  const [preview, setPreview] = useState<OfferLetterRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  const offers = useQuery({ queryKey: ['offer-letters'], queryFn: fetchOfferLetters });
  const branches = useQuery({ queryKey: ['branches'], queryFn: fetchBranches, enabled: can(PERMISSIONS.HRM_OFFER_LETTER_CREATE) });
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['offer-letters'] });
  const fail = (err: unknown) => setError(translateMessage(err instanceof ApiError ? err.message : err));
  const act = (id: string, action: 'send' | 'revoke' | 'respond', body?: Record<string, unknown>) =>
    offerLetterAction(id, action, body).then(refresh).catch(fail);

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className={pageEyebrowClass}>HRM</p>
          <h1 className={pageTitleClass}>{t(I18N_KEYS.NAV_OFFER_LETTERS)}</h1>
          <p className={pageLeadClass}>
            Draft, send and track offer letters. Contract offers are only available for Acquisition Managers.
          </p>
        </div>
        {can(PERMISSIONS.HRM_OFFER_LETTER_CREATE) ? (
          <button type="button" className={buttonClass} onClick={() => setShowCreate((value) => !value)}>
            {showCreate ? 'Hide form' : 'New offer'}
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
              createOfferLetter({
                candidateName: String(form.get('candidateName')),
                candidateEmail: String(form.get('candidateEmail')),
                candidatePhone: String(form.get('candidatePhone') || ''),
                orgRole: String(form.get('orgRole')),
                employmentType: String(form.get('employmentType')),
                designationTitle: String(form.get('designationTitle') || ''),
                branchId: String(form.get('branchId')),
                joiningDate: String(form.get('joiningDate')),
                basicSalary: Number(form.get('basicSalary') || 0),
                hra: Number(form.get('hra') || 0),
                allowances: Number(form.get('allowances') || 0),
                deductions: Number(form.get('deductions') || 0),
                validUntil: form.get('validUntil') ? String(form.get('validUntil')) : undefined,
              })
                .then(() => {
                  formEl.reset();
                  setShowCreate(false);
                  refresh();
                })
                .catch(fail);
            }}
          >
            <input name="candidateName" placeholder="Candidate name" className={fieldClass} required minLength={2} />
            <input name="candidateEmail" type="email" placeholder="Candidate email" className={fieldClass} required />
            <input name="candidatePhone" placeholder="Phone" className={fieldClass} />
            <select name="orgRole" className={fieldClass} defaultValue="ACQUISITION_MANAGER">
              {ORG_ROLES.map((role) => (
                <option key={role} value={role}>
                  {ORG_ROLE_LABELS[role]}
                </option>
              ))}
            </select>
            <select name="employmentType" className={fieldClass} defaultValue="INTERNAL">
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type === 'INTERNAL' ? 'Internal (MZ)' : 'Contract (MC)'}
                </option>
              ))}
            </select>
            <input name="designationTitle" placeholder="Title (optional)" className={fieldClass} />
            <select name="branchId" className={fieldClass} required defaultValue="">
              <option value="" disabled>
                Branch
              </option>
              {(branches.data ?? []).map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
            <label className="text-xs text-slate-500">
              Joining date
              <input name="joiningDate" type="date" className={`${fieldClass} mt-1`} required />
            </label>
            <label className="text-xs text-slate-500">
              Offer valid until
              <input name="validUntil" type="date" className={`${fieldClass} mt-1`} />
            </label>
            <input name="basicSalary" type="number" min={0} placeholder="Basic (monthly)" className={fieldClass} />
            <input name="hra" type="number" min={0} placeholder="HRA" className={fieldClass} />
            <input name="allowances" type="number" min={0} placeholder="Allowances" className={fieldClass} />
            <input name="deductions" type="number" min={0} placeholder="Deductions" className={fieldClass} />
            <button type="submit" className={buttonClass}>
              {t(I18N_KEYS.COMMON_CREATE)}
            </button>
          </form>
        </section>
      ) : null}

      <section className={cardClass}>
        <div className="overflow-x-auto">
          <table className={tableClass}>
            <thead>
              <tr>
                <th className={thClass}>Offer</th>
                <th className={thClass}>Candidate</th>
                <th className={thClass}>Role</th>
                <th className={thClass}>Branch</th>
                <th className={thClass}>Net / month</th>
                <th className={thClass}>Status</th>
                <th className={thClass} />
              </tr>
            </thead>
            <tbody>
              {(offers.data ?? []).map((offer) => (
                <tr key={offer.id} className="border-t border-slate-100">
                  <td className={tdClass}>{offer.offerNo}</td>
                  <td className={tdClass}>
                    {offer.candidateName}
                    <div className="text-xs text-slate-400">{offer.candidateEmail}</div>
                  </td>
                  <td className={tdClass}>
                    {offer.designationTitle}
                    <div className="text-xs text-slate-400">{offer.employmentType}</div>
                  </td>
                  <td className={tdClass}>{offer.branchName}</td>
                  <td className={tdClass}>{offer.netMonthly.toLocaleString('en-IN')}</td>
                  <td className={tdClass}>
                    <span className={`rounded-lg px-2 py-1 text-xs font-semibold ${statusStyle[offer.status]}`}>
                      {offer.status}
                    </span>
                  </td>
                  <td className={`${tdClass} space-x-3 whitespace-nowrap text-sm font-semibold`}>
                    <button type="button" className="text-slate-600" onClick={() => setPreview(offer)}>
                      View
                    </button>
                    {offer.status === 'DRAFT' && can(PERMISSIONS.HRM_OFFER_LETTER_SEND) ? (
                      <button type="button" className="text-[#0087C3]" onClick={() => act(offer.id, 'send')}>
                        Send
                      </button>
                    ) : null}
                    {offer.status === 'SENT' && can(PERMISSIONS.HRM_OFFER_LETTER_SEND) ? (
                      <>
                        <button type="button" className="text-emerald-600" onClick={() => act(offer.id, 'respond', { response: 'ACCEPTED' })}>
                          Accepted
                        </button>
                        <button type="button" className="text-slate-600" onClick={() => act(offer.id, 'respond', { response: 'DECLINED' })}>
                          Declined
                        </button>
                      </>
                    ) : null}
                    {(offer.status === 'DRAFT' || offer.status === 'SENT') && can(PERMISSIONS.HRM_OFFER_LETTER_REVOKE) ? (
                      <button
                        type="button"
                        className="text-[#C62127]"
                        onClick={() => {
                          if (!window.confirm('Revoke this offer?')) return;
                          act(offer.id, 'revoke');
                        }}
                      >
                        Revoke
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!offers.isLoading && (offers.data?.length ?? 0) === 0 ? (
            <p className="py-6 text-sm text-slate-400">No offer letters yet.</p>
          ) : null}
        </div>
      </section>

      {preview ? (
        <section className={cardClass}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-[#0c1624]">{preview.offerNo}</h2>
            <button type="button" className="text-sm font-semibold text-slate-500" onClick={() => setPreview(null)}>
              Close
            </button>
          </div>
          <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">{preview.body}</pre>
        </section>
      ) : null}
    </div>
  );
}
