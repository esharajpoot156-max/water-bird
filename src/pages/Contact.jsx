// Contact page: heading and map, enquiry form, then contact cards
import { useEffect, useState } from 'react'
import services from '../data/services.js'
import './Contact.css'

// "website" is a hidden spam trap
const emptyForm = { name: '', company: '', phone: '', email: '', service: '', message: '', website: '' }

// Cards below the form: [label, text shown, link]
const cards = [
  ['Call Us', '+92 333 4373687', 'tel:+923334373687'],
  ['WhatsApp', 'Chat with Water Bird', 'https://wa.me/923334373687'],
  ['Email', 'waterbird_pk@yahoo.com', 'mailto:waterbird_pk@yahoo.com'],
]

function Contact() {
  const [form, setForm] = useState(emptyForm)
  const [status, setStatus] = useState('idle') // idle, sending, success or error

  useEffect(() => {
    document.title = 'Contact Us | Water Bird'
  }, [])

  // WhatsApp link with the enquiry already typed in
  const [whatsappLink, setWhatsappLink] = useState('')

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  // Sends the enquiry to contact.php
  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('sending')

    const text = [
      'New website enquiry',
      `Name: ${form.name}`,
      `Company: ${form.company || '-'}`,
      `Phone: ${form.phone}`,
      `Email: ${form.email || '-'}`,
      `Service: ${form.service || '-'}`,
      `Message: ${form.message}`,
    ].join('\n')
    setWhatsappLink(`https://wa.me/923334373687?text=${encodeURIComponent(text)}`)
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}contact.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error('Sending failed')
      setStatus('success')
      setForm(emptyForm)
    } catch {
      setStatus('error')
    }
  }

  // Shared settings for the text fields
  const field = (name, placeholder, extra = {}) => (
    <input
      name={name}
      placeholder={placeholder}
      aria-label={placeholder}
      value={form[name]}
      onChange={handleChange}
      {...extra}
    />
  )

  return (
    <>
      <section className="ct">
        <div className="container ct-grid">
          {/* Heading and map */}
          <div className="ct-intro">
            <p className="ct-tag">Contact Us</p>
            <h1>Need clean <span>water?</span><br />Let’s talk.</h1>
            <iframe
              className="ct-map"
              title="Water Bird location"
              src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3403.223304620407!2d74.2366553756091!3d31.4630428742406!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2s!5e0!3m2!1sen!2s!4v1798355358904!5m2!1sen!2s"
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>

          {/* Enquiry form */}
          <form className="ct-form" onSubmit={handleSubmit}>
            {field('name', 'Name *', { required: true, maxLength: 80 })}
            {field('company', 'Company (optional)', { maxLength: 100 })}
            {field('phone', 'Phone *', {
              type: 'tel', required: true, maxLength: 20,
              pattern: '[0-9+ \\-]{7,20}', title: 'Use 7 to 20 digits, spaces, + or -',
            })}
            {field('email', 'Email address (optional)', { type: 'email', maxLength: 120 })}
            <select name="service" aria-label="Service" value={form.service} onChange={handleChange}>
              <option value="">Service of interest</option>
              {services.map((item) => <option key={item.slug}>{item.title}</option>)}
            </select>
            <textarea
              name="message"
              placeholder="How can we help you? *"
              aria-label="Message"
              rows={5}
              required
              maxLength={2000}
              value={form.message}
              onChange={handleChange}
            />
            {field('website', 'Website', { className: 'hp-field', tabIndex: -1, autoComplete: 'off', 'aria-hidden': true })}

            <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending...' : 'Get In Touch ➤'}
            </button>
            {status === 'success' && <p className="form-success" role="status">Thank you. Your enquiry has been sent.</p>}
            {status === 'error' && <p className="form-error" role="alert">Email not sent. Please send it on WhatsApp.</p>}
            {(status === 'success' || status === 'error') && (
              <a href={whatsappLink} className="btn btn-outline" target="_blank" rel="noopener noreferrer">
                {status === 'success' ? 'Also send on WhatsApp' : 'Send on WhatsApp'}
              </a>
            )}
          </form>
        </div>
      </section>

      {/* Contact cards */}
      <section className="container ct-cards">
        {cards.map(([label, text, link]) => (
          <a key={label} href={link} target={link.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
            <small>{label}</small>
            <strong>{text}</strong>
          </a>
        ))}
      </section>
    </>
  )
}

export default Contact