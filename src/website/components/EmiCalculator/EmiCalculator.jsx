import { useMemo, useState } from 'react'
import { formatINR } from '../../utils/validation'
import './EmiCalculator.css'

const RADIUS = 70
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const calculateEmi = (principal, annualRate, years) => {
  const months = years * 12
  const r = annualRate / 12 / 100
  if (r === 0) return principal / months
  return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1)
}

function RangeField({ id, label, value, min, max, step, onChange, display, minLabel, maxLabel }) {
  const percent = ((value - min) / (max - min)) * 100
  return (
    <div className="emi-field">
      <div className="emi-field__head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{display}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--progress': `${percent}%` }}
      />
      <div className="emi-field__limits">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  )
}

export default function EmiCalculator({ onApply }) {
  const [amount, setAmount] = useState(500000)
  const [rate, setRate] = useState(10.5)
  const [years, setYears] = useState(5)

  const { emi, totalInterest, totalPayment } = useMemo(() => {
    const monthly = calculateEmi(amount, rate, years)
    const total = monthly * years * 12
    return { emi: monthly, totalPayment: total, totalInterest: total - amount }
  }, [amount, rate, years])

  const principalShare = amount / totalPayment

  return (
    <section id="emi-calculator" className="section section--light emi">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-tag">Plan Smart</span>
          <h2 className="section-title">
            EMI <span>Calculator</span>
          </h2>
          <p className="section-subtitle">Calculate your monthly EMI instantly and plan your finances better.</p>
        </div>

        <div className="emi__card reveal">
          <div className="emi__inputs">
            <RangeField
              id="emi-amount"
              label="Loan Amount"
              value={amount}
              min={50000}
              max={5000000}
              step={10000}
              onChange={setAmount}
              display={formatINR(amount)}
              minLabel="₹50K"
              maxLabel="₹50L"
            />
            <RangeField
              id="emi-rate"
              label="Interest Rate (p.a.)"
              value={rate}
              min={6}
              max={24}
              step={0.05}
              onChange={setRate}
              display={`${rate.toFixed(2)}%`}
              minLabel="6%"
              maxLabel="24%"
            />
            <RangeField
              id="emi-tenure"
              label="Loan Tenure"
              value={years}
              min={1}
              max={30}
              step={1}
              onChange={setYears}
              display={`${years} ${years === 1 ? 'Year' : 'Years'}`}
              minLabel="1 Yr"
              maxLabel="30 Yrs"
            />
          </div>

          <div className="emi__result">
            <div className="emi__chart">
              <svg viewBox="0 0 180 180" role="img" aria-label="Principal versus interest breakdown">
                <circle className="emi__chart-interest" cx="90" cy="90" r={RADIUS} fill="none" strokeWidth="22" />
                <circle
                  className="emi__chart-principal"
                  cx="90"
                  cy="90"
                  r={RADIUS}
                  fill="none"
                  strokeWidth="22"
                  strokeDasharray={`${CIRCUMFERENCE * principalShare} ${CIRCUMFERENCE}`}
                  transform="rotate(-90 90 90)"
                />
              </svg>
              <div className="emi__chart-center">
                <span>Monthly EMI</span>
                <strong>{formatINR(emi)}</strong>
              </div>
            </div>

            <ul className="emi__legend">
              <li>
                <span className="dot dot--blue" /> Principal Amount
                <strong>{formatINR(amount)}</strong>
              </li>
              <li>
                <span className="dot dot--red" /> Total Interest
                <strong>{formatINR(totalInterest)}</strong>
              </li>
              <li className="emi__total">
                Total Payment
                <strong>{formatINR(totalPayment)}</strong>
              </li>
            </ul>

            <button className="btn btn--red btn--block" onClick={() => onApply('pl')}>
              Apply for Loan
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
