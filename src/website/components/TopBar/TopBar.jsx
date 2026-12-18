import { FaBriefcase, FaSearch, FaTachometerAlt, FaHeadset } from 'react-icons/fa'
import { company } from '../../data/company'
import { socials } from '../../data/socials'
import './TopBar.css'

export default function TopBar({ onOpenModal }) {
  return (
    <div className="topbar">
      <div className="container topbar__inner">
        <div className="topbar__socials">
          {socials.map(({ icon: Icon, label, href }) => (
            <a key={label} href={href} aria-label={label}>
              <Icon />
            </a>
          ))}
        </div>
        <ul className="topbar__links">
          <li>
            <a href={company.careersLink} className="topbar__link" aria-label="Careers">
              <FaBriefcase /> <span>Careers</span>
            </a>
          </li>
          <li>
            <button className="topbar__link" onClick={() => onOpenModal('track')} aria-label="Track Application">
              <FaSearch /> <span>Track Application</span>
            </button>
          </li>
          <li className="topbar__divider" aria-hidden="true" />
          <li>
            <a href="#contact" className="topbar__link" aria-label="Customer Services">
              <FaHeadset /> <span>Customer Services</span>
            </a>
          </li>
        </ul>
        <button className="topbar__cibil" onClick={() => onOpenModal('cibil')}>
          <FaTachometerAlt /> <span>Check CIBIL Score</span>
          <em>FREE</em>
        </button>
      </div>
    </div>
  )
}
