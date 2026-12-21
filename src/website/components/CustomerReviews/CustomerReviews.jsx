import { useEffect, useState } from 'react'
import { FaStar, FaQuoteLeft, FaChevronLeft, FaChevronRight } from 'react-icons/fa'
import { reviews as fallbackReviews } from '../../data/reviews'
import { fetchPublicReviews } from '../../../lib/modules-api'
import './CustomerReviews.css'

const INTERVAL = 4500
const TENANT_SLUG = import.meta.env.VITE_PUBLIC_TENANT_SLUG || 'acme-hr'

const getPerView = () => {
  if (typeof window === 'undefined') return 3
  if (window.innerWidth <= 700) return 1
  if (window.innerWidth <= 1024) return 2
  return 3
}

const initials = (name) =>
  name
    .split(' ')
    .map((n) => n[0])
    .join('')

export default function CustomerReviews() {
  const [perView, setPerView] = useState(getPerView)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  // Reviews come from the admin panel (approved only); static copy is the fallback.
  const [reviews, setReviews] = useState(fallbackReviews)
  const maxIndex = Math.max(reviews.length - perView, 0)
  const current = Math.min(index, maxIndex)

  useEffect(() => {
    let cancelled = false
    fetchPublicReviews(TENANT_SLUG)
      .then((data) => {
        if (!cancelled && data.reviews.length > 0) setReviews(data.reviews)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const onResize = () => setPerView(getPerView())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => setIndex((i) => (Math.min(i, maxIndex) >= maxIndex ? 0 : i + 1)), INTERVAL)
    return () => clearInterval(timer)
  }, [paused, maxIndex, current])

  const prev = () => setIndex(current <= 0 ? maxIndex : current - 1)
  const next = () => setIndex(current >= maxIndex ? 0 : current + 1)

  return (
    <section id="reviews" className="section section--light reviews">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-tag">Testimonials</span>
          <h2 className="section-title">
            What Our <span>Customers Say</span>
          </h2>
          <p className="section-subtitle">Real stories from customers who achieved their goals with MoneyZone.</p>
        </div>

        <div
          className="reviews__carousel reveal"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          style={{ '--per-view': perView }}
        >
          <div className="reviews__viewport">
            <div className="reviews__track" style={{ transform: `translateX(-${(current * 100) / perView}%)` }}>
              {reviews.map((review, i) => (
                <div key={review.id} className="reviews__slide" aria-hidden={i < current || i >= current + perView}>
                  <article className="review-card">
                    <FaQuoteLeft className="review-card__quote" aria-hidden="true" />
                    <div className="review-card__stars" aria-label={`Rated ${review.rating} out of 5`}>
                      {Array.from({ length: 5 }, (_, s) => (
                        <FaStar key={s} className={s < review.rating ? 'filled' : ''} />
                      ))}
                    </div>
                    <p className="review-card__text">&ldquo;{review.text}&rdquo;</p>
                    <div className="review-card__author">
                      <span className="review-card__avatar" aria-hidden="true">
                        {initials(review.name)}
                      </span>
                      <div>
                        <h3>{review.name}</h3>
                        <span>
                          {review.city} &middot; <em>{review.loan}</em>
                        </span>
                      </div>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>

          <div className="reviews__controls">
            <button className="reviews__arrow" onClick={prev} aria-label="Previous review">
              <FaChevronLeft />
            </button>
            <div className="reviews__dots">
              {Array.from({ length: maxIndex + 1 }, (_, i) => (
                <button
                  key={i}
                  className={`reviews__dot ${i === current ? 'active' : ''}`}
                  onClick={() => setIndex(i)}
                  aria-label={`Go to review set ${i + 1}`}
                />
              ))}
            </div>
            <button className="reviews__arrow" onClick={next} aria-label="Next review">
              <FaChevronRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
