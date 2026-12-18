import {
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaWhatsapp,
  FaClock,
  FaChevronRight,
} from 'react-icons/fa'
import logo from '../../assets/logo.png'
import { company } from '../../data/company'
import { loans } from '../../data/loans'
import { socials } from '../../data/socials'
import './Footer.css'

export default function Footer({ onOpenModal }) {
  const quickLinks = [
    { label: 'About Us', href: '#about' },
    { label: 'Careers', href: company.careersLink },
    { label: 'Track Application', onClick: () => onOpenModal('track') },
    { label: 'CIBIL Score', onClick: () => onOpenModal('cibil') },
    { label: 'Referral', href: '#referral' },
    { label: 'Payment', href: '#payment' },
    { label: 'FAQs', href: '#faq' },
  ]

  return (
    <footer className="footer" id="contact">
      <div className="container footer__grid">
        <div className="footer__col footer__about">
          <div className="footer__logo">
            <img src={logo} alt="MoneyZone Financial Services" width="936" height="570" />
          </div>
          <p>
            {company.name} is your one-stop destination for personal loans, business loans, home loans, gold loans,
            loans against property and credit cards from India&apos;s leading banks and NBFCs.
          </p>
          <div className="footer__socials">
            {socials.map(({ icon: Icon, label, href }) => (
              <a key={label} href={href} aria-label={label}>
                <Icon />
              </a>
            ))}
          </div>
        </div>

        <div className="footer__col">
          <h3>Quick Links</h3>
          <ul className="footer__links">
            {quickLinks.map(({ label, href, onClick }) => (
              <li key={label}>
                {onClick ? (
                  <button onClick={onClick}>
                    <FaChevronRight /> {label}
                  </button>
                ) : (
                  <a href={href}>
                    <FaChevronRight /> {label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__col">
          <h3>Loan Products</h3>
          <ul className="footer__links">
            {loans.map((loan) => (
              <li key={loan.id}>
                <a href={`/loan/${loan.id}`}>
                  <FaChevronRight /> {loan.name} ({loan.code})
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__col">
          <h3>Contact Us</h3>
          <ul className="footer__contact">
            <li>
              <FaMapMarkerAlt />
              <span>{company.address}</span>
            </li>
            <li>
              <FaPhoneAlt />
              <span>
                <a href={`tel:${company.phoneLink}`}>{company.phone}</a>
                <br />
                Toll Free: <a href={`tel:${company.tollFreeLink}`}>{company.tollFree}</a>
              </span>
            </li>
            <li>
              <FaEnvelope />
              <span>
                <a href={`mailto:${company.email}`}>{company.email}</a>
                <br />
                <a href={`mailto:${company.supportEmail}`}>{company.supportEmail}</a>
              </span>
            </li>
            <li>
              <FaWhatsapp />
              <a href={company.whatsappLink} target="_blank" rel="noopener noreferrer">
                {company.whatsapp}
              </a>
            </li>
            <li>
              <FaClock />
              <span>{company.workingHours}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>&copy; 2026 {company.name}. All Rights Reserved.</p>
          <nav aria-label="Legal">
            <a href="#">Privacy Policy</a>
            <span aria-hidden="true">|</span>
            <a href="#">Terms &amp; Conditions</a>
            <span aria-hidden="true">|</span>
            <a href="#">Disclaimer</a>
          </nav>
        </div>
      </div>
    </footer>
  )
}
