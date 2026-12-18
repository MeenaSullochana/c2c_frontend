import { useState } from 'react'
import { FaLock, FaRupeeSign, FaShieldAlt } from 'react-icons/fa'
import { paymentMethods } from '../../data/site'
import { company } from '../../data/company'
import { isMobile, onlyDigits } from '../../utils/validation'
import PaymentSuccessModal from '../Modals/PaymentSuccessModal'
import QrCode from './QrCode'
import './Payment.css'

const emptyForm = { account: '', mobile: '', amount: '' }

export default function Payment() {
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [payment, setPayment] = useState(null)

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const next = {}
    if (!/^[A-Z0-9]{8,20}$/.test(form.account)) next.account = 'Enter a valid loan account number (8-20 characters)'
    if (!isMobile(form.mobile)) next.mobile = 'Enter your registered 10-digit mobile number'
    if (!(Number(form.amount) >= 100)) next.amount = 'Minimum payment amount is ₹100'
    setErrors(next)
    if (Object.keys(next).length) return

    setPayment({
      ...form,
      amount: Number(form.amount),
      reference: `MZTXN${Date.now().toString().slice(-8)}`,
    })
    setForm(emptyForm)
  }

  return (
    <section id="payment" className="section section--light payment">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-tag">Quick Pay</span>
          <h2 className="section-title">
            Pay Your <span>EMI Online</span>
          </h2>
          <p className="section-subtitle">Pay your loan EMI instantly and securely using your preferred payment method.</p>
        </div>

        <div className="payment__layout">
          <form className="payment__form reveal" onSubmit={handleSubmit} noValidate>
            <h3>EMI Payment Details</h3>
            <div className="form-group">
              <label htmlFor="pay-account">Loan Account Number</label>
              <input
                id="pay-account"
                className={`form-control ${errors.account ? 'has-error' : ''}`}
                value={form.account}
                maxLength={20}
                onChange={(e) => update('account', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                placeholder="e.g. MZPL00123456"
              />
              {errors.account && <span className="form-error">{errors.account}</span>}
            </div>
            <div className="form-group">
              <label htmlFor="pay-mobile">Registered Mobile Number</label>
              <input
                id="pay-mobile"
                type="tel"
                className={`form-control ${errors.mobile ? 'has-error' : ''}`}
                value={form.mobile}
                onChange={(e) => update('mobile', onlyDigits(e.target.value))}
                placeholder="10-digit mobile"
              />
              {errors.mobile && <span className="form-error">{errors.mobile}</span>}
            </div>
            <div className="form-group">
              <label htmlFor="pay-amount">Amount</label>
              <div className="input-icon">
                <FaRupeeSign aria-hidden="true" />
                <input
                  id="pay-amount"
                  type="text"
                  inputMode="numeric"
                  className={`form-control ${errors.amount ? 'has-error' : ''}`}
                  value={form.amount}
                  onChange={(e) => update('amount', onlyDigits(e.target.value, 8))}
                  placeholder="Enter amount"
                />
              </div>
              {errors.amount && <span className="form-error">{errors.amount}</span>}
            </div>
            <button type="submit" className="btn btn--red btn--block">
              <FaLock /> Pay Now
            </button>
            <p className="payment__secure">
              <FaShieldAlt /> 256-bit SSL encrypted &amp; PCI-DSS compliant payments
            </p>
          </form>

          <div className="payment__side reveal">
            <div className="payment__qr">
              <div className="payment__qr-code">
                <QrCode value={company.upiId} label={`UPI QR code for ${company.upiId}`} />
              </div>
              <div>
                <h3>Scan &amp; Pay with UPI</h3>
                <p>Scan the QR code using any UPI app to pay instantly.</p>
                <div className="payment__upi">
                  UPI ID: <strong>{company.upiId}</strong>
                </div>
              </div>
            </div>

            <div className="payment__methods">
              <h3>Accepted Payment Methods</h3>
              <ul>
                {paymentMethods.map(({ icon: Icon, label }) => (
                  <li key={label}>
                    <Icon aria-hidden="true" />
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {payment && <PaymentSuccessModal payment={payment} onClose={() => setPayment(null)} />}
    </section>
  )
}
