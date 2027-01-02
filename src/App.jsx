// App layout: header and footer stay, the middle changes with the URL
import { useEffect, useState } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import WhatsAppButton from './components/WhatsAppButton.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import SiteEffects from './components/SiteEffects.jsx'
import IntroLogoReveal from './components/IntroLogoReveal.jsx'
import ServicePage from './pages/ServiceDetail.jsx'

// Shown for any unknown URL (404)
function NotFound() {
  return (
    <section className="section">
      <div className="container">
        <h1>Page Not Found</h1>
        <p>The page you are looking for does not exist.</p>
        <Link to="/" className="btn btn-primary">Back to Home</Link>
      </div>
    </section>
  )
}

// Show the intro only on the home page (or with ?intro=1 for testing)
function shouldShowIntro() {
  if (typeof window === 'undefined') return false
  const params = new URLSearchParams(window.location.search)
  if (params.get('intro') === '1') return true

  // Folder the site is served from: '' on Vercel, '/water-bird' on Hostinger
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  // Current path without '/index.html' and the last slash
  const path = window.location.pathname.replace(/\/index\.html$/, '').replace(/\/$/, '')

  return path === base
}

function App() {
  const { pathname } = useLocation()
  const [showIntro, setShowIntro] = useState(shouldShowIntro)

  // Start each new page at the top
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      {showIntro && (
        // The page (and its 3D) loads only after the intro has gone
        <IntroLogoReveal onComplete={() => setShowIntro(false)} />
      )}

      <Header />

      {/* While the intro plays, hold one screen of space so the footer stays below */}
      {showIntro && <main style={{ minHeight: '100vh' }} />}

      {!showIntro && (
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about-us" element={<About />} />
          {/* :slug matches any of the 10 services */}
          <Route path="/services/:slug" element={<ServicePage />} />
          <Route path="/contact-us" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      )}
      {!showIntro && <SiteEffects />}

      <Footer />
      <WhatsAppButton />
    </>
  )
}

export default App