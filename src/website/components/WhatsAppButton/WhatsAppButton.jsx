import { FaWhatsapp } from 'react-icons/fa'
import { company } from '../../data/company'
import './WhatsAppButton.css'

export default function WhatsAppButton() {
  return (
    <a
      href={company.whatsappLink}
      className="whatsapp-btn"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
    >
      <FaWhatsapp />
      <span className="whatsapp-btn__tip">Chat with us</span>
    </a>
  )
}
