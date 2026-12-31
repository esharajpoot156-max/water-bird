// Floating WhatsApp button, shown on every page
import { FaWhatsapp } from 'react-icons/fa6'
import './WhatsAppButton.css'

function WhatsAppButton() {
  return (
    <a
      href="https://wa.me/923334373687"
      className="whatsapp-float"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Water Bird on WhatsApp"
    >
      <FaWhatsapp aria-hidden="true" />
    </a>
  )
}

export default WhatsAppButton