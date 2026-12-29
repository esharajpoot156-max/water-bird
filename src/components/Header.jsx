// Header with a large grouped menu, transparent over the Home video
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import services from '../data/services.js'
import './Header.css'

// Menu columns: a heading and the services under it
const groups = [
  ['Water Treatment', [
    'boiler-water-treatment', 'cooling-water-treatment', 'drinking-water-treatment',
    'waste-water-treatment', 'swimming-pool-treatment',
  ]],
  ['Treatment Plants', ['softening-plant', 'ro-plant', 'dm-plant']],
  ['Industrial & Building', ['water-proofing', 'coolants']],
]

// True on large screens with a mouse
const canHover = () => window.matchMedia('(hover: hover) and (min-width: 901px)').matches

function Header() {
  const [menuOpen, setMenuOpen] = useState(false) // mobile menu
  const [megaOpen, setMegaOpen] = useState(false) // solutions panel
  const [scrolled, setScrolled] = useState(() => window.scrollY > 40)
  const { pathname } = useLocation()

  // Tracks whether the page has been scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const closeMenus = () => {
    setMenuOpen(false)
    setMegaOpen(false)
  }

  // Transparent only at the top of the Home page
  const clear = pathname === '/' && !scrolled && !menuOpen

  return (
    <header className={clear ? 'header header-clear' : 'header'}>
      <div className="container header-inner">
        <Link to="/" className="logo" onClick={closeMenus}>
          <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Water Bird" />
        </Link>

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

          <div
            className="mega-wrap"
            onMouseEnter={() => canHover() && setMegaOpen(true)}
            onMouseLeave={() => canHover() && setMegaOpen(false)}
          >
            <button
              type="button"
              className="mega-toggle"
              aria-expanded={megaOpen}
              onClick={() => setMegaOpen(canHover() ? true : !megaOpen)}
            >
              Industrial Solutions {megaOpen ? '▴' : '▾'}
            </button>

            {megaOpen && (
              <div className="mega">
                {groups.map(([heading, slugs]) => (
                  <div key={heading} className="mega-column">
                    <p>{heading}</p>
                    {slugs.map((slug) => (
                      <NavLink key={slug} to={`/services/${slug}`} onClick={closeMenus}>
                        {services.find((item) => item.slug === slug).title}
                      </NavLink>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          <NavLink to="/about-us" onClick={closeMenus}>About Us</NavLink>
          <NavLink to="/contact-us" onClick={closeMenus}>Contact Us</NavLink>
        </nav>
      </div>
    </header>
  )
}

export default Header