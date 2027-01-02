// Ultra-minimal Apple-inspired top bar
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import services from '../data/services.js'
import './Header.css'

const groups = [
  ['Water Treatment', [
    'boiler-water-treatment', 'cooling-water-treatment', 'drinking-water-treatment',
    'waste-water-treatment', 'swimming-pool-treatment',
  ]],
  ['Treatment Plants', ['softening-plant', 'ro-plant', 'dm-plant']],
  ['Industrial & Building', ['water-proofing', 'coolants']],
]

const canHover = () => window.matchMedia('(hover: hover) and (min-width: 901px)').matches

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const [scrolled, setScrolled] = useState(() => window.scrollY > 30)
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const closeMenus = () => {
    setMenuOpen(false)
    setMegaOpen(false)
  }

  const onBrightHero = pathname === '/' && !scrolled && !menuOpen

  return (
    <header className={onBrightHero ? 'header header-light-hero' : 'header header-solid'}>
      <div className="container header-inner">
        <Link to="/" className="logo" onClick={closeMenus}>
          {/* Small WebP copy of the logo, sized for the header */}
          <img src={`${import.meta.env.BASE_URL}images/logo-header.webp`} alt="Water Bird" width="384" height="120" />
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? '✕' : '☰'}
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
              Solutions {megaOpen ? '▴' : '▾'}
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

          <NavLink to="/about-us" onClick={closeMenus}>About</NavLink>
          <NavLink to="/contact-us" onClick={closeMenus}>Contact</NavLink>
        </nav>

        <Link to="/contact-us" className="header-cta" onClick={closeMenus}>
          Get Quote
        </Link>
      </div>
    </header>
  )
}

export default Header