// Footer: company summary, quick links, service links and contact details
import { Link } from 'react-router-dom'
import services from '../data/services.js'
import './Footer.css'

function Footer() {
  // Current year, so the copyright updates by itself
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      {/* Enquiry strip above the columns */}
      <div className="container footer-top">
        <h2>Let’s talk about your water.</h2>
        <Link to="/contact-us" className="btn btn-primary">Get In Touch →</Link>
      </div>

      <div className="container footer-grid">
        {/* Company summary */}
        <div>
          <h3>Water Bird</h3>
          <p>Water Treatment &amp; Engineering. Established in 2007.</p>
        </div>

        {/* Quick links */}
        <div>
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/about-us">About Us</Link></li>
            <li><Link to="/contact-us">Contact Us</Link></li>
          </ul>
        </div>

        {/* All services, taken from the data file */}
        <div>
          <h3>Services</h3>
          <ul>
            {services.map((service) => (
              <li key={service.slug}>
                <Link to={`/services/${service.slug}`}>{service.title}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact details */}
        <div>
          <h3>Contact</h3>
          <ul>
            <li><a href="tel:+923334373687">+92 333 4373687</a></li>
            <li>
              <a href="https://wa.me/923334373687" target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </li>
            <li><a href="mailto:waterbird_pk@yahoo.com">waterbird_pk@yahoo.com</a></li>
          </ul>
        </div>
      </div>

      <p className="footer-bottom">© {year} Water Bird. All rights reserved.</p>
    </footer>
  )
}

export default Footer