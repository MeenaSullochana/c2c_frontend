import { useState } from 'react'
import {
  FaUserFriends,
  FaFileSignature,
  FaCopy,
  FaCheck,
  FaWhatsapp,
  FaEnvelope,
  FaCheckCircle,
  FaExclamationCircle,
  FaGift,
} from 'react-icons/fa'
import { loans } from '../../data/loans'
import { referralSteps } from '../../data/site'
import { company } from '../../data/company'
import { isRequired, isMobile, isEmail, isReferralId, onlyDigits, formatINR } from '../../utils/validation'
import { createReferral, findReferral, saveReferralApplication } from '../../utils/referral'
import './Referral.css'

const emptyRefer = { name: '', mobile: '', email: '' }
const emptyApply = { referralId: '', name: '', mobile: '', loan: '', amount: '' }

function Field({ id, label, error, children }) {
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <span className="form-error">{error}</span>}
    </div>
  )
}

function ReferForm() {
  const [form, setForm] = useState(emptyRefer)
  const [errors, setErrors] = useState({})
  const [referral, setReferral] = useState(null)
  const [copied, setCopied] = useState(false)

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const next = {}
    if (!isRequired(form.name)) next.name = 'Please enter your name'
    if (!isMobile(form.mobile)) next.mobile = 'Enter a valid 10-digit mobile number'
    if (!isEmail(form.email)) next.email = 'Enter a valid email address'
    setErrors(next)
    if (Object.keys(next).length) return
    setReferral(createReferral(form))
    setForm(emptyRefer)
    setCopied(false)
  }

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(referral.id)
    } catch {
      const input = document.createElement('input')
      input.value = referral.id
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      input.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (referral) {
    const message = `Hi! I recommend ${company.name} for quick loans & credit cards. Use my referral ID ${referral.id} while applying. Call ${company.phone} or visit the website.`
    return (
      <div className="ref-success">
        <span className="ref-success__icon">
          <FaGift />
        </span>
        <h3>Your Referral ID is ready, {referral.name.split(' ')[0]}!</h3>
        <p>Share this ID with friends &amp; family. Earn up to ₹5,000 on every successful loan disbursal.</p>
        <div className="ref-id">
          <code>{referral.id}</code>
          <button className="btn btn--blue btn--sm" onClick={copyId} aria-label="Copy referral ID">
            {copied ? <FaCheck /> : <FaCopy />} {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <div className="ref-share">
          <a
            className="btn btn--sm ref-share__whatsapp"
            href={`https://wa.me/?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaWhatsapp /> Share on WhatsApp
          </a>
          <a
            className="btn btn--outline-blue btn--sm"
            href={`mailto:?subject=${encodeURIComponent('Get a loan with MoneyZone - Referral ID')}&body=${encodeURIComponent(message)}`}
          >
            <FaEnvelope /> Share via Email
          </a>
        </div>
        <button className="link ref-success__again" onClick={() => setReferral(null)}>
          Generate another referral ID
        </button>
      </div>
    )
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit} noValidate>
      <div className="ref-intro">
        <h3>Refer a friend and earn up to ₹5,000</h3>
        <p>Fill in your details to generate your unique referral ID.</p>
      </div>
      <Field id="ref-name" label="Your Name" error={errors.name}>
        <input
          id="ref-name"
          className={`form-control ${errors.name ? 'has-error' : ''}`}
          value={form.name}
          onChange={(e) => update('name', e.target.value)}
          placeholder="Enter your full name"
        />
      </Field>
      <div className="form-row">
        <Field id="ref-mobile" label="Your Mobile" error={errors.mobile}>
          <input
            id="ref-mobile"
            type="tel"
            className={`form-control ${errors.mobile ? 'has-error' : ''}`}
            value={form.mobile}
            onChange={(e) => update('mobile', onlyDigits(e.target.value))}
            placeholder="10-digit mobile"
          />
        </Field>
        <Field id="ref-email" label="Your Email" error={errors.email}>
          <input
            id="ref-email"
            type="email"
            className={`form-control ${errors.email ? 'has-error' : ''}`}
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            placeholder="you@example.com"
          />
        </Field>
      </div>
      <button type="submit" className="btn btn--red btn--block">
        Generate Referral ID
      </button>
    </form>
  )
}

function ApplyForm() {
  const [form, setForm] = useState(emptyApply)
  const [errors, setErrors] = useState({})
  const [result, setResult] = useState(null)

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const next = {}
    const id = form.referralId.trim().toUpperCase()
    let referrer = null

    if (!isReferralId(id)) {
      next.referralId = 'Referral ID must be in the format MZ-REF-XXXXXX'
    } else {
      referrer = findReferral(id)
      if (!referrer) next.referralId = 'This referral ID does not exist'
    }
    if (!isRequired(form.name)) next.name = 'Please enter applicant name'
    if (!isMobile(form.mobile)) next.mobile = 'Enter a valid 10-digit mobile number'
    if (!form.loan) next.loan = 'Please select a loan type'
    if (!(Number(form.amount) >= 10000)) next.amount = 'Minimum loan amount is ₹10,000'
    setErrors(next)

    if (Object.keys(next).length) {
      setResult(next.referralId ? { type: 'error', text: next.referralId } : null)
      return
    }

    const loanName = loans.find((l) => l.id === form.loan)?.name
    saveReferralApplication({ ...form, referralId: id, loan: loanName })
    setResult({
      type: 'success',
      text: `Application submitted! ${form.name}'s ${loanName} request for ${formatINR(form.amount)} is linked to referral ID ${id} (referred by ${referrer.name}). Our team will call shortly.`,
    })
    setForm(emptyApply)
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit} noValidate>
      <div className="ref-intro">
        <h3>Apply with a Referral ID</h3>
        <p>Got a referral ID from a friend? Apply now and enjoy priority processing.</p>
      </div>
      <Field id="apply-ref" label="Referral ID" error={errors.referralId}>
        <input
          id="apply-ref"
          className={`form-control ref-code-input ${errors.referralId ? 'has-error' : ''}`}
          value={form.referralId}
          maxLength={13}
          onChange={(e) => update('referralId', e.target.value.toUpperCase())}
          placeholder="MZ-REF-XXXXXX"
        />
      </Field>
      <div className="form-row">
        <Field id="apply-name" label="Applicant Name" error={errors.name}>
          <input
            id="apply-name"
            className={`form-control ${errors.name ? 'has-error' : ''}`}
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            placeholder="Full name"
          />
        </Field>
        <Field id="apply-mobile" label="Mobile" error={errors.mobile}>
          <input
            id="apply-mobile"
            type="tel"
            className={`form-control ${errors.mobile ? 'has-error' : ''}`}
            value={form.mobile}
            onChange={(e) => update('mobile', onlyDigits(e.target.value))}
            placeholder="10-digit mobile"
          />
        </Field>
      </div>
      <div className="form-row">
        <Field id="apply-loan" label="Loan Type" error={errors.loan}>
          <select
            id="apply-loan"
            className={`form-control ${errors.loan ? 'has-error' : ''}`}
            value={form.loan}
            onChange={(e) => update('loan', e.target.value)}
          >
            <option value="">Select loan type</option>
            {loans.map((loan) => (
              <option key={loan.id} value={loan.id}>
                {loan.name}
              </option>
            ))}
          </select>
        </Field>
        <Field id="apply-amount" label="Loan Amount (₹)" error={errors.amount}>
          <input
            id="apply-amount"
            type="text"
            inputMode="numeric"
            className={`form-control ${errors.amount ? 'has-error' : ''}`}
            value={form.amount}
            onChange={(e) => update('amount', onlyDigits(e.target.value, 9))}
            placeholder="e.g. 500000"
          />
        </Field>
      </div>
      {result && (
        <div className={`alert alert--${result.type}`} role="status">
          {result.type === 'success' ? <FaCheckCircle /> : <FaExclamationCircle />}
          <span>{result.text}</span>
        </div>
      )}
      <button type="submit" className="btn btn--red btn--block">
        Apply with Referral
      </button>
    </form>
  )
}

export default function Referral({ tab, onTabChange }) {
  return (
    <section id="referral" className="section referral">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-tag">Refer &amp; Earn</span>
          <h2 className="section-title">
            Referral <span>Program</span>
          </h2>
          <p className="section-subtitle">
            Help your friends get the best loan offers and earn exciting rewards for every successful referral.
          </p>
        </div>

        <div className="referral__layout">
          <div className="referral__steps reveal">
            <h3>How it works</h3>
            <ol>
              {referralSteps.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="ref-step">
                  <span className="ref-step__icon">
                    <Icon />
                    <em>{i + 1}</em>
                  </span>
                  <div>
                    <h4>{title}</h4>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="referral__reward">
              <strong>₹5,000</strong>
              <span>Maximum reward per successful referral</span>
            </div>
          </div>

          <div className="referral__card reveal">
            <div className="ref-tabs" role="tablist" aria-label="Referral options">
              <button
                role="tab"
                aria-selected={tab === 'refer'}
                className={`ref-tab ${tab === 'refer' ? 'active' : ''}`}
                onClick={() => onTabChange('refer')}
              >
                <FaUserFriends /> Customer Referral
              </button>
              <button
                role="tab"
                aria-selected={tab === 'apply'}
                className={`ref-tab ${tab === 'apply' ? 'active' : ''}`}
                onClick={() => onTabChange('apply')}
              >
                <FaFileSignature /> Apply Referral
              </button>
            </div>
            <div className="ref-panel" role="tabpanel">
              {tab === 'refer' ? <ReferForm /> : <ApplyForm />}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
