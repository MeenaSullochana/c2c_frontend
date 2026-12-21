import { I18N_KEYS, PERMISSIONS } from '../shared';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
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
import { downloadCompanyTemplate, parseCompanyFile } from '../lib/company-import';
import { t, translateMessage } from '../lib/i18n';
import {
  createCompany,
  deleteCompany,
  fetchCompanies,
  fetchCompanyMeta,
  importCompanies,
  updateCompany,
  type CompanyCategory,
  type CompanyImportResult,
} from '../lib/modules-api';

const PAGE_SIZE = 50;

export function CompanyCategoriesPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  // Page shows the manage tools to anyone with a write permission; the API enforces each action.
  const canManage =
    [
      PERMISSIONS.COMPANY_IMPORT,
      PERMISSIONS.COMPANY_CREATE,
      PERMISSIONS.COMPANY_UPDATE,
      PERMISSIONS.COMPANY_DELETE,
    ].some((permission) => user?.permissions.includes(permission)) ?? false;
  const fileInput = useRef<HTMLInputElement>(null);

  const [search, setSearch] = useState('');
  const [bank, setBank] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [result, setResult] = useState<CompanyImportResult | null>(null);
  const [busy, setBusy] = useState(false);

  const meta = useQuery({ queryKey: ['company-meta'], queryFn: fetchCompanyMeta });
  const list = useQuery({
    queryKey: ['companies', search, bank, category, page],
    queryFn: () => fetchCompanies({ search, bank, category, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['companies'] });
    void queryClient.invalidateQueries({ queryKey: ['company-meta'] });
  };
  const fail = (err: unknown) => setError(translateMessage(err instanceof ApiError ? err.message : err));

  const createMutation = useMutation({ mutationFn: createCompany, onSuccess: refresh });

  const total = list.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  async function handleUpload(file: File) {
    setBusy(true);
    setError(null);
    setNotice(null);
    setResult(null);
    try {
      const parsed = await parseCompanyFile(file);
      if (parsed.missingColumns.length > 0) {
        setError(`Missing column(s): ${parsed.missingColumns.join(', ')}. Use the template headers.`);
        return;
      }
      if (parsed.rows.length === 0) {
        setError('The file has no data rows.');
        return;
      }
      const outcome = await importCompanies(parsed.rows);
      setResult(outcome);
      setNotice(`Imported ${outcome.created} new and updated ${outcome.updated} existing.`);
      setPage(1);
      refresh();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  }

  return (
    <div className="space-y-7">
      <header>
        <p className={pageEyebrowClass}>C2C</p>
        <h1 className={pageTitleClass}>{t(I18N_KEYS.NAV_COMPANY_CATEGORIES)}</h1>
        <p className={pageLeadClass}>
          Upload an Excel sheet with <strong>Bank Name</strong>, <strong>Company Name</strong> and{' '}
          <strong>Company Category</strong>. The mobile app reads this list from the API, so changes show up
          there right away.
        </p>
      </header>

      {error ? <p className="text-sm text-[#C62127]">{error}</p> : null}
      {notice ? <p className="text-sm text-emerald-600">{notice}</p> : null}

      {canManage ? (
        <section className={`${cardClass} space-y-5`}>
          <div>
            <h2 className="font-display text-xl text-[#0c1624]">Upload Excel</h2>
            <p className="mt-1 text-sm text-slate-500">
              .xlsx or .csv, up to 5,000 rows. A bank + company that already exists is updated, not duplicated.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <input
                ref={fileInput}
                type="file"
                accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                disabled={busy}
                className="text-sm"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void handleUpload(file);
                }}
              />
              {busy ? <span className="text-sm text-slate-400">{t(I18N_KEYS.COMMON_LOADING)}…</span> : null}
              <button type="button" className={ghostButtonClass} onClick={downloadCompanyTemplate}>
                Download template
              </button>
            </div>
          </div>

          {result ? (
            <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
              <p>
                {result.received} rows read · {result.created} created · {result.updated} updated ·{' '}
                {result.unchanged} unchanged
                {result.duplicatesInFile ? ` · ${result.duplicatesInFile} repeated in file (last one kept)` : ''}
              </p>
              {result.errorCount > 0 ? (
                <div className="mt-2 text-[#C62127]">
                  <p>{result.errorCount} row(s) skipped:</p>
                  <ul className="mt-1 list-disc pl-5">
                    {result.errors.slice(0, 20).map((item) => (
                      <li key={item.row}>
                        Row {item.row}: {translateMessage(item.message)}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}

          <form
            className="grid gap-3 md:grid-cols-4"
            onSubmit={(event) => {
              event.preventDefault();
              const formEl = event.currentTarget;
              const form = new FormData(formEl);
              setError(null);
              setNotice(null);
              createMutation.mutate(
                {
                  bankName: String(form.get('bankName')),
                  companyName: String(form.get('companyName')),
                  companyCategory: String(form.get('companyCategory')),
                },
                { onSuccess: () => formEl.reset(), onError: fail },
              );
            }}
          >
            <input name="bankName" placeholder="Bank name" className={fieldClass} required />
            <input name="companyName" placeholder="Company name" className={fieldClass} required />
            <input name="companyCategory" placeholder="Company category" className={fieldClass} required />
            <button type="submit" className={buttonClass} disabled={createMutation.isPending}>
              Add one
            </button>
          </form>
        </section>
      ) : null}

      <section className={cardClass}>
        <div className="grid gap-3 md:grid-cols-3">
          <input
            className={fieldClass}
            placeholder="Search bank, company or category…"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
          <select
            className={fieldClass}
            value={bank}
            onChange={(event) => {
              setBank(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All banks</option>
            {(meta.data?.banks ?? []).map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <select
            className={fieldClass}
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All categories</option>
            {(meta.data?.categories ?? []).map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <p className="mt-3 text-xs text-slate-400">
          {total} entr{total === 1 ? 'y' : 'ies'}
          {meta.data ? ` · ${meta.data.banks.length} banks · ${meta.data.categories.length} categories` : ''}
        </p>
      </section>

      <section className={`${cardClass} overflow-hidden p-0`}>
        <div className="overflow-x-auto">
          <table className={tableClass}>
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                <th className={`${thClass} pl-6 pt-4`}>Bank</th>
                <th className={`${thClass} pt-4`}>Company</th>
                <th className={`${thClass} pt-4`}>Category</th>
                {canManage ? <th className={`${thClass} pt-4`}>{t(I18N_KEYS.COMMON_STATUS)}</th> : null}
                {canManage ? <th className={`${thClass} pt-4 pr-6`} /> : null}
              </tr>
            </thead>
            <tbody>
              {(list.data?.items ?? []).map((row) => (
                <CompanyRow
                  key={row.id}
                  row={row}
                  canManage={canManage}
                  onChanged={refresh}
                  onError={fail}
                />
              ))}
            </tbody>
          </table>
          {list.isLoading ? <p className="px-6 py-8 text-sm text-slate-400">Loading…</p> : null}
          {!list.isLoading && (list.data?.items.length ?? 0) === 0 ? (
            <p className="px-6 py-8 text-sm text-slate-400">
              No entries yet. {canManage ? 'Upload an Excel sheet above to get started.' : ''}
            </p>
          ) : null}
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
          <p className="text-xs text-slate-400">
            Page {Math.min(page, totalPages)} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              className={ghostButtonClass}
              disabled={page <= 1}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className={ghostButtonClass}
              disabled={page >= totalPages}
              onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function CompanyRow({
  row,
  canManage,
  onChanged,
  onError,
}: {
  row: CompanyCategory;
  canManage: boolean;
  onChanged: () => void;
  onError: (error: unknown) => void;
}) {
  return (
    <tr className="border-t border-slate-50">
      <td className={`${tdClass} pl-6 font-medium text-slate-800`}>{row.bankName}</td>
      <td className={tdClass}>{row.companyName}</td>
      <td className={tdClass}>
        <span className="rounded-lg bg-[#0087C3]/10 px-2 py-1 text-xs font-semibold text-[#0087C3]">
          {row.companyCategory}
        </span>
      </td>
      {canManage ? <td className={tdClass}>{row.status}</td> : null}
      {canManage ? (
        <td className={`${tdClass} space-x-3 pr-6 text-right`}>
          <button
            type="button"
            className="text-sm font-semibold text-slate-600"
            onClick={() => {
              const companyCategory = window.prompt('Company category', row.companyCategory);
              if (!companyCategory?.trim()) return;
              updateCompany(row.id, { companyCategory: companyCategory.trim() })
                .then(onChanged)
                .catch(onError);
            }}
          >
            Edit category
          </button>
          <button
            type="button"
            className="text-sm font-semibold text-[#0087C3]"
            onClick={() =>
              updateCompany(row.id, { status: row.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' })
                .then(onChanged)
                .catch(onError)
            }
          >
            {row.status === 'ACTIVE' ? 'Hide from app' : 'Show in app'}
          </button>
          <button
            type="button"
            className="text-sm font-semibold text-[#C62127]"
            onClick={() => {
              if (!window.confirm(`Delete ${row.companyName} (${row.bankName})?`)) return;
              deleteCompany(row.id).then(onChanged).catch(onError);
            }}
          >
            Delete
          </button>
        </td>
      ) : null}
    </tr>
  );
}
