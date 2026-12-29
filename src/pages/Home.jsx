// Home page: 3D story, introduction, services, customers,
// CEO message, location and enquiry section
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import services from '../data/services.js'
import Hero3D from '../components/Hero3D.jsx'
import Customers from '../components/Customers.jsx'
import CeoMessage from '../components/CeoMessage.jsx'
import Location from '../components/Location.jsx'
import ServiceSection from '../components/ServiceSection.jsx'
import AboutSection from '../components/AboutSection.jsx'
import './Home.css'

function Home() {
  // Sets the browser tab title
  useEffect(() => {
    document.title = 'Water Bird | Water Treatment & Engineering'
  }, [])

  return (
    <>
      {/* 3D scroll story */}
      <Hero3D />

      {/* Company introduction */}
      <AboutSection />
      <ServiceSection />

      {/* Customer logos, CEO message and map */}
      <Customers />
      <CeoMessage />
      <Location />

      {/* Enquiry call-to-action */}
      <section className="cta">
        <div className="container">
          <h2>Need a water treatment solution?</h2>
          <p>Talk to Water Bird about your requirements.</p>
          <Link to="/contact-us" className="btn btn-outline">Request a Quote</Link>
        </div>
      </section>
    </>
  )
}

export default Home