import { useState } from 'react'
import { FaPaperPlane, FaCheckCircle } from 'react-icons/fa'
import { loans } from '../../data/loans'
import { isRequired, isMobile, onlyDigits } from '../../utils/validation'
import { createPublicEnquiry } from '../../../lib/modules-api'
import './QuickApply.css'

const TENANT_SLUG = import.meta.env.VITE_PUBLIC_TENANT_SLUG || 'acme-hr'

export default function QuickApply({ selectedLoan, onLoanChange }) {
  const [form, setForm] = useState({ name: '', mobile: '', city: '' })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    const next = {}
    if (!selectedLoan) next.loan = 'Select a loan type'
    if (!isRequired(form.name)) next.name = 'Enter your name'
    if (!isMobile(form.mobile)) next.mobile = 'Enter valid 10-digit mobile'
    if (!isRequired(form.city)) next.city = 'Enter your city'
    setErrors(next)
    if (Object.keys(next).length) return

    const loan = loans.find((l) => l.id === selectedLoan)
    setSubmitting(true)
    try {
      await createPublicEnquiry({
        tenantSlug: TENANT_SLUG,
        name: form.name.trim(),
        phone: form.mobile,
        loanType: loan?.code || 'PL',
        message: `City: ${form.city.trim()}`,
      })
      setSubmitted({ ...form, loan: loan?.name })
      setForm({ name: '', mobile: '', city: '' })
    } catch (err) {
      setErrors({
        form: err?.message === 'auth.api_unreachable'
          ? 'Unable to reach server. Please try again.'
          : 'Could not submit enquiry. Please try again.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="quick-apply" className="quick-apply" aria-label="Quick apply for a loan">
      <div className="container">
        <div className="quick-apply__card">
          <div className="quick-apply__intro">
            <h2>Quick Apply</h2>
            <p>Get a free callback from our loan expert in 30 minutes</p>
          </div>

          {submitted ? (
            <div className="quick-apply__success alert alert--success">
              <FaCheckCircle />
              <span>
                Thank you <strong>{submitted.name}</strong>! Our {submitted.loan} expert will call you on{' '}
                <strong>{submitted.mobile}</strong> shortly.{' '}
                <button className="link" onClick={() => setSubmitted(null)}>
                  Submit another request
                </button>
              </span>
            </div>
          ) : (
            <form className="quick-apply__form" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="qa-loan">Loan Type</label>
                <select
                  id="qa-loan"
                  className={`form-control ${errors.loan ? 'has-error' : ''}`}
                  value={selectedLoan}
                  onChange={(e) => onLoanChange(e.target.value)}
                >
                  <option value="">Select loan type</option>
                  {loans.map((loan) => (
                    <option key={loan.id} value={loan.id}>
                      {loan.name} ({loan.code})
                    </option>
                  ))}
                </select>
                {errors.loan && <span className="form-error">{errors.loan}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="qa-name">Full Name</label>
                <input
                  id="qa-name"
                  className={`form-control ${errors.name ? 'has-error' : ''}`}
                  placeholder="Your name"
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="qa-mobile">Mobile Number</label>
                <input
                  id="qa-mobile"
                  type="tel"
                  className={`form-control ${errors.mobile ? 'has-error' : ''}`}
                  placeholder="10-digit mobile"
                  value={form.mobile}
                  onChange={(e) => update('mobile', onlyDigits(e.target.value))}
                />
                {errors.mobile && <span className="form-error">{errors.mobile}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="qa-city">City</label>
                <input
                  id="qa-city"
                  className={`form-control ${errors.city ? 'has-error' : ''}`}
                  placeholder="Your city"
                  value={form.city}
                  onChange={(e) => update('city', e.target.value)}
                />
                {errors.city && <span className="form-error">{errors.city}</span>}
              </div>
              {errors.form && <p className="form-error">{errors.form}</p>}
              <button type="submit" className="btn btn--red quick-apply__submit" disabled={submitting}>
                <FaPaperPlane /> {submitting ? 'Sending…' : 'Send Enquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
