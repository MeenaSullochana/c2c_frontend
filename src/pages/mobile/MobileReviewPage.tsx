import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { LOAN_TYPES, LOAN_TYPE_LABELS } from '../../shared';
import { buttonClass, cardClass, fieldClass } from '../../components/ui';
import { ApiError } from '../../lib/api';
import { translateMessage } from '../../lib/i18n';
import { fetchMyReviews, fetchReviewConfig, submitReview } from '../../lib/modules-api';

/** Staff share a customer's Google review. It stays pending until an admin approves it. */
export function MobileReviewPage() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const config = useQuery({ queryKey: ['review-config'], queryFn: fetchReviewConfig });
  const mine = useQuery({ queryKey: ['my-reviews'], queryFn: fetchMyReviews });

  return (
    <div className="space-y-5">
      <h1 className="font-display text-[#0c1624]">Google reviews</h1>
      {config.data?.googleReviewUrl ? (
        <a
          href={config.data.googleReviewUrl}
          target="_blank"
          rel="noreferrer noopener"
          className={`${buttonClass} block text-center`}
        >
          Open our Google review page
        </a>
      ) : null}

      <section className={cardClass}>
        <h2 className="font-display text-[#0c1624]">Share a customer review</h2>
        <form
          className="mt-3 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            const formEl = event.currentTarget;
            const form = new FormData(formEl);
            setError(null);
            setDone(false);
            submitReview({
              reviewerName: String(form.get('reviewerName')),
              rating: Number(form.get('rating')),
              comment: String(form.get('comment')),
              city: String(form.get('city') || ''),
              loanType: String(form.get('loanType') || ''),
              reviewUrl: String(form.get('reviewUrl') || ''),
            })
              .then(() => {
                formEl.reset();
                setDone(true);
                void queryClient.invalidateQueries({ queryKey: ['my-reviews'] });
              })
              .catch((err) => setError(translateMessage(err instanceof ApiError ? err.message : err)));
          }}
        >
          <input name="reviewerName" placeholder="Customer name" className={fieldClass} required minLength={2} />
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
          <textarea name="comment" placeholder="Review text" className={fieldClass} rows={3} minLength={5} required />
          <input name="reviewUrl" placeholder="Link to the Google review (optional)" className={fieldClass} />
          {error ? <p className="text-sm text-[#C62127]">{error}</p> : null}
          {done ? <p className="text-sm text-emerald-600">Sent. It will show on the website once approved.</p> : null}
          <button type="submit" className={`${buttonClass} w-full`}>
            Submit
          </button>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-[#0c1624]">My submissions</h2>
        {(mine.data ?? []).map((review) => (
          <article key={review.id} className={cardClass}>
            <p className="text-sm font-semibold text-slate-800">
              {review.reviewerName} · {'★'.repeat(review.rating)}
            </p>
            <p className="mt-1 text-sm text-slate-600">{review.comment}</p>
            <p className="mt-2 text-xs font-semibold text-slate-500">{review.status}</p>
          </article>
        ))}
        {!mine.isLoading && (mine.data?.length ?? 0) === 0 ? (
          <p className="text-sm text-slate-400">Nothing submitted yet.</p>
        ) : null}
      </section>
    </div>
  );
}
