// App layout: header and footer stay, the middle changes with the URL
import { useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import WhatsAppButton from './components/WhatsAppButton.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
//import ServicePage from './pages/ServicePage.jsx'
import Contact from './pages/Contact.jsx'
import SiteEffects from './components/SiteEffects.jsx'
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

function App() {
  const { pathname } = useLocation()

  // Start each new page at the top
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <Header />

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
      <SiteEffects />

      <Footer />
      <WhatsAppButton />
    </>
  )
}

export default App