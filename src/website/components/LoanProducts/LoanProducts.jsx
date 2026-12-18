import { FaArrowRight } from 'react-icons/fa'
import { loans } from '../../data/loans'
import './LoanProducts.css'

export default function LoanProducts({ onApply }) {
  return (
    <section id="loans" className="section loans">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-tag">Retail Loans</span>
          <h2 className="section-title">
            Our Retail <span>Loan Products</span>
          </h2>
          <p className="section-subtitle">
            Choose from a wide range of loan products designed for every need, with the best offers from leading banks
            and NBFCs.
          </p>
        </div>

        <div className="loans__grid">
          {loans.map((loan) => (
            <article key={loan.id} id={`loan-${loan.id}`} className="loan-card reveal">
              <a href={`/loan/${loan.id}`} className="loan-card__media" aria-label={`${loan.name} details`}>
                <img
                  src={loan.image}
                  alt={loan.name}
                  className="loan-card__img"
                  width="800"
                  height="500"
                  loading="lazy"
                />
                <span className="loan-card__code">{loan.code}</span>
              </a>
              <h3 className="loan-card__title">
                <a href={`/loan/${loan.id}`}>{loan.name}</a>
              </h3>
              <p className="loan-card__desc">{loan.description}</p>

              <ul className="loan-card__features">
                {loan.features.map((f) => (
                  <li key={f.label}>
                    <span>{f.label}</span>
                    <strong>{f.value}</strong>
                  </li>
                ))}
              </ul>

              <div className="loan-card__actions">
                <button className="btn btn--red btn--sm" onClick={() => onApply(loan.id)}>
                  Apply Now
                </button>
                <a href={`/loan/${loan.id}`} className="btn btn--outline-blue btn--sm loan-card__toggle">
                  View Details <FaArrowRight className="loan-card__arrow" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
