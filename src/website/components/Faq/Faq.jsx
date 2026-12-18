import { useState } from 'react'
import { FaPlus, FaPhoneAlt, FaWhatsapp } from 'react-icons/fa'
import { faqs } from '../../data/site'
import { company } from '../../data/company'
import './Faq.css'

export default function Faq() {
  const [open, setOpen] = useState(0)

  return (
    <section id="faq" className="section faq">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-tag">FAQs</span>
          <h2 className="section-title">
            Frequently Asked <span>Questions</span>
          </h2>
          <p className="section-subtitle">Quick answers to the questions our customers ask most.</p>
        </div>

        <div className="faq__layout">
          <div className="faq__list reveal">
            {faqs.map(({ q, a }, i) => {
              const isOpen = open === i
              return (
                <div key={q} className={`faq__item ${isOpen ? 'open' : ''}`}>
                  <button
                    className="faq__question"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${i}`}
                    id={`faq-question-${i}`}
                  >
                    <span>{q}</span>
                    <FaPlus className="faq__icon" />
                  </button>
                  <div
                    className="faq__answer"
                    id={`faq-answer-${i}`}
                    role="region"
                    aria-labelledby={`faq-question-${i}`}
                  >
                    <div>
                      <p>{a}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <aside className="faq__help reveal">
            <h3>Still have questions?</h3>
            <p>Our loan experts are happy to help you choose the right product.</p>
            <a href={`tel:${company.phoneLink}`} className="btn btn--red btn--block">
              <FaPhoneAlt /> Call {company.phone}
            </a>
            <a
              href={company.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--outline-blue btn--block"
            >
              <FaWhatsapp /> Chat on WhatsApp
            </a>
          </aside>
        </div>
      </div>
    </section>
  )
}
