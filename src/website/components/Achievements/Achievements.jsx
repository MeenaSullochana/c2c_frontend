import { useEffect, useState } from 'react'
import useInView from '../../hooks/useInView'
import { stats, awards, partners } from '../../data/site'
import './Achievements.css'

const DURATION = 2000

function Counter({ end, prefix, suffix, start }) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!start) return
    let frame
    const begin = performance.now()
    const tick = (now) => {
      const progress = Math.min((now - begin) / DURATION, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(end * eased))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [start, end])

  return (
    <strong className="stat__value">
      {prefix}
      {value.toLocaleString('en-IN')}
      {suffix}
    </strong>
  )
}

function PartnerLogos({ copy }) {
  return partners.map(({ name, logo }) => (
    <span key={`${copy}-${name}`} className="partner">
      <img
        src={logo}
        alt={copy === 0 ? name : ''}
        title={name}
        width="152"
        height="48"
        loading="eager"
        decoding="async"
        draggable="false"
      />
    </span>
  ))
}

export default function Achievements() {
  const [statsRef, statsInView] = useInView({ threshold: 0.3 })

  return (
    <section id="achievements" className="section achievements">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-tag section-tag--light">Our Achievements</span>
          <h2 className="section-title">
            Numbers That <span>Speak Trust</span>
          </h2>
          <p className="section-subtitle">
            A decade of helping Indians achieve their dreams with the right financial products.
          </p>
        </div>

        <div className="stats" ref={statsRef}>
          {stats.map(({ icon: Icon, label, ...counter }) => (
            <div key={label} className="stat">
              <span className="stat__icon">
                <Icon />
              </span>
              <Counter {...counter} start={statsInView} />
              <span className="stat__label">{label}</span>
            </div>
          ))}
        </div>

        <div className="awards">
          {awards.map(({ icon: Icon, title, by }) => (
            <div key={title} className="award reveal">
              <span className="award__icon">
                <Icon />
              </span>
              <div>
                <h3>{title}</h3>
                <span>{by}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="partners">
          <h3 className="partners__title">Our Banking Partners</h3>
          <div className="partners__marquee" aria-label="Banking partner logos">
            <div className="partners__track">
              <div className="partners__group">
                <PartnerLogos copy={0} />
              </div>
              <div className="partners__group" aria-hidden="true">
                <PartnerLogos copy={1} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
