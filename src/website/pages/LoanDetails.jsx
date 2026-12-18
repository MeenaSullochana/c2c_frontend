import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FaCheck, FaChevronRight, FaArrowRight, FaPhoneAlt } from 'react-icons/fa'
import TopBar from '../components/TopBar/TopBar'
import Header from '../components/Header/Header'
import QuickApply from '../components/QuickApply/QuickApply'
import EmiCalculator from '../components/EmiCalculator/EmiCalculator'
import Footer from '../components/Footer/Footer'
import WhatsAppButton from '../components/WhatsAppButton/WhatsAppButton'
import BackToTop from '../components/BackToTop/BackToTop'
import useReveal from '../hooks/useReveal'
import { loans } from '../data/loans'
import { company } from '../data/company'
import './LoanDetails.css'

const noop = () => {}

export default function LoanDetails() {
  const { loanId = '' } = useParams()
  const loan = loans.find((l) => l.id === loanId)
  const [selectedLoan, setSelectedLoan] = useState(loanId)

  useEffect(() => {
    setSelectedLoan(loanId)
  }, [loanId])

  useReveal(loanId)

  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = loan ? `${loan.name} | ${company.name}` : company.name
  }, [loan])

  const handleApply = useCallback(() => {
    setSelectedLoan(loanId)
    document.getElementById('quick-apply')?.scrollIntoView({ behavior: 'smooth' })
    setTimeout(() => document.getElementById('qa-name')?.focus({ preventScroll: true }), 600)
  }, [loanId])

  const otherLoans = loans.filter((l) => l.id !== loanId)

  return (
    <>
      <TopBar onOpenModal={noop} />
      <Header onOpenModal={noop} onReferralTab={noop} onApply={handleApply} />

      <main>
        {loan ? (
          <>
            <section className="loan-hero">
              <img src={loan.image} alt="" className="loan-hero__bg" width="800" height="500" />
              <div className="container loan-hero__inner">
                <nav className="loan-hero__crumbs" aria-label="Breadcrumb">
                  <Link to="/">Home</Link>
                  <FaChevronRight />
                  <Link to="/#loans">Retail Loans</Link>
                  <FaChevronRight />
                  <span aria-current="page">{loan.name}</span>
                </nav>
                <span className="loan-hero__code">{loan.code}</span>
                <h1>{loan.name}</h1>
                <p>{loan.description}</p>
                <div className="loan-hero__actions">
                  <button className="btn btn--red" onClick={handleApply}>
                    Apply Now <FaArrowRight />
                  </button>
                  <a href={`tel:${company.phoneLink}`} className="btn btn--outline-white">
                    <FaPhoneAlt /> {company.phone}
                  </a>
                </div>
              </div>
            </section>

            <section className="container loan-stats">
              {loan.features.map((f) => (
                <div key={f.label} className="loan-stats__item">
                  <span>{f.label}</span>
                  <strong>{f.value}</strong>
                </div>
              ))}
            </section>

            <section className="section loan-info">
              <div className="container loan-info__grid">
                {[
                  { title: 'Key Benefits', items: loan.benefits },
                  { title: 'Eligibility', items: loan.eligibility },
                  { title: 'Documents Required', items: loan.documents },
                ].map(({ title, items }) => (
                  <div key={title} className="loan-info__card reveal">
                    <h2>{title}</h2>
                    <ul>
                      {items.map((item) => (
                        <li key={item}>
                          <FaCheck /> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {loan.id !== 'cc' && <EmiCalculator onApply={handleApply} />}

            <QuickApply selectedLoan={selectedLoan} onLoanChange={setSelectedLoan} />
          </>
        ) : (
          <section className="section loan-missing">
            <div className="container">
              <h1>Loan not found</h1>
              <p>The loan product you are looking for does not exist.</p>
              <Link to="/#loans" className="btn btn--red">
                View all loan products
              </Link>
            </div>
          </section>
        )}

        <section className="section section--light loan-others">
          <div className="container">
            <div className="section-header">
              <span className="section-tag">Explore More</span>
              <h2 className="section-title">
                Other <span>Loan Products</span>
              </h2>
            </div>
            <div className="loan-others__grid">
              {otherLoans.map(({ id, code, name, short, icon: Icon }) => (
                <Link key={id} to={`/loan/${id}`} className="loan-others__item">
                  <span className="loan-others__icon">
                    <Icon />
                  </span>
                  <span>
                    <strong>
                      {name} <em>({code})</em>
                    </strong>
                    <small>{short}</small>
                  </span>
                  <FaArrowRight className="loan-others__arrow" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer onOpenModal={noop} />
      <WhatsAppButton />
      <BackToTop />
    </>
  )
}
