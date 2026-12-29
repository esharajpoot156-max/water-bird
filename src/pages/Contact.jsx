// Contact page: contact details, enquiry form and map
import { useEffect, useState } from 'react'
import services from '../data/services.js'
import './Contact.css'
import Location from '../components/Location.jsx'

// Starting values of the form ("website" is a hidden spam trap)
const emptyForm = { name: '', company: '', phone: '', email: '', service: '', message: '', website: '' }

function Contact() {
  const [form, setForm] = useState(emptyForm)
  // idle, sending, success or error
  const [status, setStatus] = useState('idle')

  // Sets the browser tab title
  useEffect(() => {
    document.title = 'Contact Us | Water Bird'
  }, [])

  // Saves what the user types
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // Sends the enquiry to the PHP file
  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('sending')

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

  return (
    <>
      {/* Page banner */}
      <section className="contact-hero">
        <div className="container">
          <h1>Contact Us</h1>
        </div>
      </section>

      <section className="section">
        <div className="container contact-layout">
          {/* Contact details */}
          <div>
            <h2>Get in Touch</h2>
            <p>Phone: <a href="tel:+923334373687">+92 333 4373687</a></p>
            <p>Email: <a href="mailto:waterbird_pk@yahoo.com">waterbird_pk@yahoo.com</a></p>
            <a
              href="https://wa.me/923334373687"
              className="btn btn-primary"
              target="_blank"
              rel="noopener noreferrer"
            >
              Chat on WhatsApp
            </a>
          </div>

          {/* Enquiry form */}
          <form className="contact-form" onSubmit={handleSubmit}>
            <label>
              Name *
              <input name="name" value={form.name} onChange={handleChange} required maxLength={80} />
            </label>

            <label>
              Company (optional)
              <input name="company" value={form.company} onChange={handleChange} maxLength={100} />
            </label>

            <label>
              Phone *
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
                maxLength={20}
                pattern="[0-9+ \-]{7,20}"
                title="Use 7 to 20 digits, spaces, + or -"
              />
            </label>

            <label>
              Email (optional)
              <input type="email" name="email" value={form.email} onChange={handleChange} maxLength={120} />
            </label>

            <label>
              Service of Interest
              <select name="service" value={form.service} onChange={handleChange}>
                <option value="">Select a service</option>
                {services.map((item) => (
                  <option key={item.slug} value={item.title}>{item.title}</option>
                ))}
              </select>
            </label>

            <label>
              Message *
              <textarea
                name="message"
                rows={5}
                value={form.message}
                onChange={handleChange}
                required
                maxLength={2000}
              />
            </label>

            {/* Honeypot: hidden from people, bots tend to fill it */}
            <input
              className="hp-field"
              name="website"
              value={form.website}
              onChange={handleChange}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />

            <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending...' : 'Send Enquiry'}
            </button>

            {/* Success and error messages */}
            {status === 'success' && (
              <p className="form-success" role="status">Thank you. Your enquiry has been sent.</p>
            )}
            {status === 'error' && (
              <p className="form-error" role="alert">
                Sorry, your message was not sent. Please call or WhatsApp us.
              </p>
            )}
          </form>
        </div>
      </section>

      {/* Google Map supplied by the client */}

      <Location/>
    </>
  )
}

export default Contact