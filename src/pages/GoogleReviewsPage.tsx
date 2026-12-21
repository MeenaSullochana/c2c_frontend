import { I18N_KEYS, LOAN_TYPES, LOAN_TYPE_LABELS, PERMISSIONS } from '../shared';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  buttonClass,
  cardClass,
  fieldClass,
  ghostButtonClass,
  pageEyebrowClass,
  pageLeadClass,
  pageTitleClass,
} from '../components/ui';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';
import { t, translateMessage } from '../lib/i18n';
import {
  createReviewAsAdmin,
  deleteReview,
  fetchReviews,
  updateReview,
  type GoogleReview,
} from '../lib/modules-api';

const FILTERS = ['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const;

const statusStyle: Record<GoogleReview['status'], string> = {
  PENDING: 'bg-amber-100 text-amber-700',
  APPROVED: 'bg-emerald-100 text-emerald-700',
  REJECTED: 'bg-slate-200 text-slate-600',
};

function Stars({ value }: { value: number }) {
  return (
    <span aria-label={`${value} out of 5`} className="text-amber-500">
      {'★'.repeat(value)}
      <span className="text-slate-300">{'★'.repeat(5 - value)}</span>
    </span>
  );
}

export function GoogleReviewsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const canManage = user?.permissions.includes(PERMISSIONS.REVIEW_APPROVE) ?? false;
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('ALL');
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const reviews = useQuery({
    queryKey: ['reviews', filter, search],
    queryFn: () => fetchReviews({ status: filter === 'ALL' ? '' : filter, search }),
  });

  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['reviews'] });
  const fail = (err: unknown) => setError(translateMessage(err instanceof ApiError ? err.message : err));
  const summary = reviews.data?.summary ?? {};
  const reviewLink = user?.tenant.googleReviewUrl;

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className={pageEyebrowClass}>Website</p>
          <h1 className={pageTitleClass}>{t(I18N_KEYS.NAV_GOOGLE_REVIEWS)}</h1>
          <p className={pageLeadClass}>
            Reviews shared from the app land here as <strong>Pending</strong>. Approve a review to publish it
            in the website&apos;s customer reviews section.
            {reviewLink ? null : ' Set the Google review link under Brand settings so the app can open it.'}
          </p>
        </div>
        {canManage ? (
          <button type="button" className={buttonClass} onClick={() => setShowCreate((value) => !value)}>
            {showCreate ? 'Hide form' : 'Add review'}
          </button>
        ) : null}
      </header>

      {error ? <p className="text-sm text-[#C62127]">{error}</p> : null}

      {canManage && showCreate ? (
        <section className={cardClass}>
          <h2 className="font-display text-xl text-[#0c1624]">Add a review (published immediately)</h2>
          <form
            className="mt-4 grid gap-3 md:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              const formEl = event.currentTarget;
              const form = new FormData(formEl);
              setError(null);
              createReviewAsAdmin({
                reviewerName: String(form.get('reviewerName')),
                rating: Number(form.get('rating')),
                comment: String(form.get('comment')),
                city: String(form.get('city') || ''),
                loanType: String(form.get('loanType') || ''),
                reviewUrl: String(form.get('reviewUrl') || ''),
              })
                .then(() => {
                  formEl.reset();
                  setShowCreate(false);
                  refresh();
                })
                .catch(fail);
            }}
          >
            <input name="reviewerName" placeholder="Customer name" className={fieldClass} required />
            <select name="rating" className={fieldClass} defaultValue="5">
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} star{n === 1 ? '' : 's'}
                </option>
              ))}
            </select>
            <input name="city" placeholder="City (optional)" className={fieldClass} />
            <select name="loanType" className={fieldClass} defaultValue="">
              <option value="">Loan type (optional)</option>
              {LOAN_TYPES.map((code) => (
                <option key={code} value={code}>
                  {LOAN_TYPE_LABELS[code]}
                </option>
              ))}
            </select>
            <textarea
              name="comment"
              placeholder="Review text"
              className={`${fieldClass} md:col-span-2`}
              rows={3}
              minLength={5}
              required
            />
            <input
              name="reviewUrl"
              placeholder="Link to the Google review (optional, https://…)"
              className={`${fieldClass} md:col-span-2`}
            />
            <button type="submit" className={buttonClass}>
              {t(I18N_KEYS.COMMON_CREATE)}
            </button>
          </form>
        </section>
      ) : null}

      <section className={cardClass}>
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              className={
                filter === item
                  ? buttonClass
                  : ghostButtonClass
              }
              onClick={() => setFilter(item)}
            >
              {item === 'ALL' ? 'All' : item[0] + item.slice(1).toLowerCase()}
              {item !== 'ALL' ? ` (${summary[item] ?? 0})` : ''}
            </button>
          ))}
          <input
            className={`${fieldClass} ml-auto max-w-xs`}
            placeholder="Search name, city, text…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        {reviews.isLoading ? <p className="text-sm text-slate-400">Loading…</p> : null}
        {(reviews.data?.items ?? []).map((review) => (
          <article key={review.id} className={cardClass}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-800">{review.reviewerName}</p>
                <p className="text-xs text-slate-400">
                  {[review.city, review.loanType ? LOAN_TYPE_LABELS[review.loanType as keyof typeof LOAN_TYPE_LABELS] ?? review.loanType : '']
                    .filter(Boolean)
                    .join(' · ') || '—'}
                </p>
              </div>
              <span className={`rounded-lg px-2 py-1 text-xs font-semibold ${statusStyle[review.status]}`}>
                {review.status}
              </span>
            </div>
            <p className="mt-2 text-sm">
              <Stars value={review.rating} />
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">&ldquo;{review.comment}&rdquo;</p>
            <p className="mt-3 text-xs text-slate-400">
              {review.source === 'APP' ? `Shared in app by ${review.submittedByName || 'staff'}` : 'Added by admin'}
              {review.createdAt ? ` · ${new Date(review.createdAt).toLocaleDateString()}` : ''}
              {review.reviewUrl ? (
                <>
                  {' · '}
                  <a href={review.reviewUrl} target="_blank" rel="noreferrer noopener" className="text-[#0087C3]">
                    Google link
                  </a>
                </>
              ) : null}
            </p>
            {canManage ? (
              <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
                {review.status !== 'APPROVED' ? (
                  <button
                    type="button"
                    className="text-emerald-600"
                    onClick={() => updateReview(review.id, { status: 'APPROVED' }).then(refresh).catch(fail)}
                  >
                    Approve &amp; publish
                  </button>
                ) : null}
                {review.status !== 'REJECTED' ? (
                  <button
                    type="button"
                    className="text-slate-600"
                    onClick={() => updateReview(review.id, { status: 'REJECTED' }).then(refresh).catch(fail)}
                  >
                    {review.status === 'APPROVED' ? 'Unpublish' : 'Reject'}
                  </button>
                ) : null}
                <button
                  type="button"
                  className="text-[#C62127]"
                  onClick={() => {
                    if (!window.confirm('Delete this review permanently?')) return;
                    deleteReview(review.id).then(refresh).catch(fail);
                  }}
                >
                  Delete
                </button>
              </div>
            ) : null}
          </article>
        ))}
        {!reviews.isLoading && (reviews.data?.items.length ?? 0) === 0 ? (
          <p className="text-sm text-slate-400">No reviews here yet.</p>
        ) : null}
      </section>
    </div>
  );
}
