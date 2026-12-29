// Header: logo, navigation, Services dropdown and WhatsApp button
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import services from '../data/services.js'
import './Header.css'

function Header() {
  // Mobile menu open or closed
  const [menuOpen, setMenuOpen] = useState(false)
  // Services dropdown open or closed
  const [servicesOpen, setServicesOpen] = useState(false)

  // Closes both menus after a link is clicked
  const closeMenus = () => {
    setMenuOpen(false)
    setServicesOpen(false)
  }

  return (
    <header className="header">
      <div className="container header-inner">
        {/* Text logo for now; replace with the logo image later */}
        <Link to="/" className="logo" onClick={closeMenus}>
          Water <span>Bird</span>
        </Link>

        {/* Menu button, visible only on small screens */}
        <button
          type="button"
          className="menu-toggle"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>

        <nav className={menuOpen ? 'nav nav-open' : 'nav'}>
          <NavLink to="/" onClick={closeMenus}>Home</NavLink>
          <NavLink to="/about-us" onClick={closeMenus}>About Us</NavLink>

          {/* Services dropdown */}
          <div className="dropdown">
            <button
              type="button"
              className="dropdown-toggle"
              aria-expanded={servicesOpen}
              onClick={() => setServicesOpen(!servicesOpen)}
            >
              Services ▾
            </button>
            <ul className={servicesOpen ? 'dropdown-menu show' : 'dropdown-menu'}>
              {services.map((service) => (
                <li key={service.slug}>
                  <NavLink to={`/services/${service.slug}`} onClick={closeMenus}>
                    {service.title}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <NavLink to="/contact-us" onClick={closeMenus}>Contact Us</NavLink>

          {/* Opens a WhatsApp chat in a new tab */}
          <a
            href="https://wa.me/923334373687"
            className="btn btn-primary"
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp Us
          </a>
        </nav>
      </div>
    </header>
  )
}

export default Header