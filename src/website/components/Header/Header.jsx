import { useEffect, useRef, useState } from 'react'
import {
  FaChevronDown,
  FaBars,
  FaTimes,
  FaSignInAlt,
  FaHandshake,
  FaUserShield,
  FaBuilding,
  FaUsers,
  FaUserFriends,
  FaFileSignature,
  FaArrowRight,
  FaPhoneAlt,
  FaEnvelope,
  FaWhatsapp,
  FaMapMarkerAlt,
  FaBriefcase,
  FaSearch,
  FaHeadset,
  FaTachometerAlt,
} from 'react-icons/fa'
import logo from '../../assets/logo.png'
import { company } from '../../data/company'
import { socials } from '../../data/socials'
import { loans } from '../../data/loans'
import './Header.css'

const aboutLinks = [
  { label: 'Company Profile', href: '#about', icon: FaBuilding },
  { label: 'Our Team', href: '#team', icon: FaUsers },
]

const referralLinks = [
  { label: 'Customer Referral', tab: 'refer', icon: FaUserFriends },
  { label: 'Apply Referral', tab: 'apply', icon: FaFileSignature },
]

export default function Header({ onOpenModal, onReferralTab, onApply }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState(null)
  const [loginOpen, setLoginOpen] = useState(false)
  const loginRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onClick = (e) => {
      if (loginRef.current && !loginRef.current.contains(e.target)) setLoginOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setLoginOpen(false)
        setMenuOpen(false)
        setOpenDropdown(null)
      }
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
  }, [menuOpen])

  const closeAll = () => {
    setMenuOpen(false)
    setOpenDropdown(null)
    setLoginOpen(false)
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }

  const toggleDropdown = (name) => setOpenDropdown((current) => (current === name ? null : name))

  const handleLogin = () => {
    closeAll()
  }

  const handleModal = (name) => {
    closeAll()
    onOpenModal(name)
  }

  const handleReferral = (tab) => {
    onReferralTab(tab)
    closeAll()
  }

  const handleApply = () => {
    closeAll()
    onApply()
  }

  const dropdownProps = (name) => ({
    className: `nav__item has-dropdown ${openDropdown === name ? 'open' : ''}`,
  })

  const triggerProps = (name) => ({
    className: 'nav__link',
    onClick: () => toggleDropdown(name),
    'aria-expanded': openDropdown === name,
    'aria-haspopup': 'true',
  })

  return (
    <header className={`header ${scrolled ? 'header--scrolled' : ''}`}>
      <div className="container header__inner">
        <a href="/" className="header__logo" onClick={closeAll}>
          <img src={logo} alt="MoneyZone Financial Services" width="936" height="570" />
        </a>

        <div
          className={`nav-backdrop ${menuOpen ? 'show' : ''}`}
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />

        <nav className={`nav ${menuOpen ? 'nav--open' : ''}`} aria-label="Main navigation">
          <div className="nav__mobile-head">
            <img src={logo} alt="MoneyZone" width="936" height="570" />
            <button className="nav__close" onClick={() => setMenuOpen(false)} aria-label="Close menu">
              <FaTimes />
            </button>
          </div>

          <ul className="nav__list">
            <li {...dropdownProps('about')}>
              <button {...triggerProps('about')}>
                About Us <FaChevronDown className="nav__chevron" />
              </button>
              <div className="dropdown">
                {aboutLinks.map(({ label, href, icon: Icon }) => (
                  <a key={label} href={href} className="dropdown__link" onClick={closeAll}>
                    <Icon /> {label}
                  </a>
                ))}
              </div>
            </li>

            <li {...dropdownProps('loans')}>
              <button {...triggerProps('loans')}>
                Retail Loans <FaChevronDown className="nav__chevron" />
              </button>
              <div className="dropdown dropdown--mega">
                <div className="mega">
                  {loans.map(({ id, code, name, short, icon: Icon }) => (
                    <a key={id} href={`/loan/${id}`} className="mega__item" onClick={closeAll}>
                      <span className="mega__icon">
                        <Icon />
                      </span>
                      <span>
                        <strong>
                          {name} <em>({code})</em>
                        </strong>
                        <small>{short}</small>
                      </span>
                    </a>
                  ))}
                </div>
                <a href="#loans" className="mega__footer" onClick={closeAll}>
                  View all loan products <FaArrowRight />
                </a>
              </div>
            </li>

            <li className="nav__item">
              <a href="#achievements" className="nav__link" onClick={closeAll}>
                Achievements
              </a>
            </li>

            <li className="nav__item">
              <a href="#reviews" className="nav__link" onClick={closeAll}>
                Customer Reviews
              </a>
            </li>

            <li {...dropdownProps('referral')}>
              <button {...triggerProps('referral')}>
                Referral <FaChevronDown className="nav__chevron" />
              </button>
              <div className="dropdown">
                {referralLinks.map(({ label, tab, icon: Icon }) => (
                  <a key={tab} href="#referral" className="dropdown__link" onClick={() => handleReferral(tab)}>
                    <Icon /> {label}
                  </a>
                ))}
              </div>
            </li>

            <li className="nav__item">
              <a href="#payment" className="nav__link" onClick={closeAll}>
                Payment
              </a>
            </li>

            <li className="nav__item nav__item--mobile">
              <a href={company.careersLink} className="nav__link" onClick={closeAll}>
                <span className="nav__link-label">
                  <FaBriefcase /> Careers
                </span>
              </a>
            </li>
            <li className="nav__item nav__item--mobile">
              <button className="nav__link" onClick={() => handleModal('track')}>
                <span className="nav__link-label">
                  <FaSearch /> Track Application
                </span>
              </button>
            </li>
            <li className="nav__item nav__item--mobile">
              <a href="#contact" className="nav__link" onClick={closeAll}>
                <span className="nav__link-label">
                  <FaHeadset /> Customer Services
                </span>
              </a>
            </li>
            <li className="nav__item nav__item--mobile">
              <button className="nav__link" onClick={() => handleModal('cibil')}>
                <span className="nav__link-label">
                  <FaTachometerAlt /> Check CIBIL Score
                </span>
                <em className="nav__free">FREE</em>
              </button>
            </li>
          </ul>

          <div className="nav__mobile-actions">
            <p>Login to portal</p>
            <button className="btn btn--outline-blue btn--block" onClick={() => handleLogin('partner')}>
              <FaHandshake /> BR Partner Login
            </button>
            <button className="btn btn--outline-blue btn--block" onClick={() => handleLogin('employee')}>
              <FaUserShield /> Employee Login
            </button>
            <button className="btn btn--red btn--block" onClick={handleApply}>
              Apply Now
            </button>
          </div>

          <div className="nav__mobile-contact">
            <p>Contact us</p>
            <a href={`tel:${company.phoneLink}`} className="nav__contact">
              <span className="nav__contact-icon">
                <FaPhoneAlt />
              </span>
              {company.phone}
            </a>
            <a href={`mailto:${company.email}`} className="nav__contact">
              <span className="nav__contact-icon">
                <FaEnvelope />
              </span>
              {company.email}
            </a>
            <a href={company.whatsappLink} className="nav__contact" target="_blank" rel="noopener noreferrer">
              <span className="nav__contact-icon nav__contact-icon--whatsapp">
                <FaWhatsapp />
              </span>
              Chat on WhatsApp
            </a>
            <div className="nav__contact">
              <span className="nav__contact-icon">
                <FaMapMarkerAlt />
              </span>
              {company.address}
            </div>
            <div className="nav__socials">
              {socials.map(({ icon: Icon, label, href }) => (
                <a key={label} href={href} aria-label={label}>
                  <Icon />
                </a>
              ))}
            </div>
          </div>
        </nav>

        <div className="header__actions">
          <div className={`login ${loginOpen ? 'open' : ''}`} ref={loginRef}>
            <button
              className="btn btn--outline-blue btn--sm"
              onClick={() => setLoginOpen((o) => !o)}
              aria-expanded={loginOpen}
              aria-haspopup="true"
            >
              <FaSignInAlt /> Login <FaChevronDown className="nav__chevron" />
            </button>
            <div className="login__menu">
              <button onClick={() => handleLogin('partner')}>
                <FaHandshake /> BR Partner Login
              </button>
              <button onClick={() => handleLogin('employee')}>
                <FaUserShield /> Employee Login
              </button>
            </div>
          </div>
          <button className="btn btn--red btn--sm header__apply" onClick={handleApply}>
            Apply Now
          </button>
          <button
            className="header__burger"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            <FaBars />
          </button>
        </div>
      </div>
    </header>
  )
}
