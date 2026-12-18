import { useCallback, useEffect, useState } from 'react'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa'
import { heroLinks, heroSlides } from '../../data/site'
import { company } from '../../data/company'
import LoanTicker from '../LoanTicker/LoanTicker'
import './HeroSlider.css'

const INTERVAL = 5000

export default function HeroSlider({ onApply }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = heroSlides.length

  const goTo = useCallback((i) => setIndex((i + count) % count), [count])

  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), INTERVAL)
    return () => clearInterval(timer)
  }, [paused, count, index])

  return (
    <>
      <section
        id="home"
        className="hero"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        aria-roledescription="carousel"
        aria-label="Featured loan offers"
      >
        <div className="hero__track" style={{ transform: `translateX(-${index * 100}%)` }}>
          {heroSlides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              className="hero__slide"
              onClick={() => onApply(slide.loanId)}
              aria-hidden={i !== index}
              tabIndex={i === index ? 0 : -1}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}: ${slide.alt}`}
            >
              <picture>
                <source media="(max-width: 768px)" srcSet={slide.mobileImage} width="941" height="1672" />
                <img
                  src={slide.image}
                  alt={slide.alt}
                  width="1366"
                  height="400"
                  loading={i === 0 ? 'eager' : 'lazy'}
                  draggable="false"
                />
              </picture>
            </button>
          ))}
        </div>

        <button className="hero__arrow hero__arrow--prev" onClick={() => goTo(index - 1)} aria-label="Previous slide">
          <FaChevronLeft />
        </button>
        <button className="hero__arrow hero__arrow--next" onClick={() => goTo(index + 1)} aria-label="Next slide">
          <FaChevronRight />
        </button>

        <div className="hero__dots">
          {heroSlides.map((slide, i) => (
            <button
              key={slide.id}
              className={`hero__dot ${i === index ? 'active' : ''}`}
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === index}
            />
          ))}
        </div>

        <p className="sr-only">{company.tagline}</p>
      </section>

      <LoanTicker />

      <nav className="hero-nav" aria-label="Quick links">
        <div className="hero-nav__bar">
          {heroLinks.map((link) => (
            <a key={link.href} href={link.href} className="hero-nav__pill">
              {link.label}
            </a>
          ))}
        </div>
      </nav>
    </>
  )
}
