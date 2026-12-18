import { features } from '../../data/site'
import './WhyChooseUs.css'

export default function WhyChooseUs() {
  return (
    <section id="why-us" className="section why">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-tag">Why MoneyZone</span>
          <h2 className="section-title">
            Why <span>Choose Us</span>
          </h2>
          <p className="section-subtitle">
            Thousands of customers trust us for fast, transparent and hassle-free financial solutions.
          </p>
        </div>

        <div className="why__grid">
          {features.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="why__item reveal" style={{ transitionDelay: `${(i % 3) * 0.1}s` }}>
              <span className="why__icon">
                <Icon />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
