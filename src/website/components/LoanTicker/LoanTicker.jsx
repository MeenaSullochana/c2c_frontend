import { loans } from '../../data/loans'
import './LoanTicker.css'

export default function LoanTicker() {
  return (
    <div className="loan-ticker" aria-label="Retail Loans">
      <div className="loan-ticker__track">
        {[...loans, ...loans].map(({ id, name, icon: Icon, short }, i) => (
          <span key={`${id}-${i}`} className="loan-ticker__item" aria-hidden={i >= loans.length}>
            <Icon className="loan-ticker__icon" />
            <strong>{name}</strong>
            <span className="loan-ticker__short">{short}</span>
          </span>
        ))}
      </div>
    </div>
  )
}
