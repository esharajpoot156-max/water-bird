// Home page: 3D story, introduction, services, customers,
// CEO message, location and enquiry section
import { useEffect, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import WaterHero from '../components/WaterHero.jsx'
import Customers from '../components/Customers.jsx'
import CeoMessage from '../components/CeoMessage.jsx'
import Location from '../components/Location.jsx'
import ServiceSection from '../components/ServiceSection.jsx'
import AboutSection from '../components/AboutSection.jsx'
import './Home.css'

function Home() {
  // The services section has a second 3D scene, so it is built a little later
  const [showServices, setShowServices] = useState(false)

  // Build it on the first scroll, or after 4 seconds, whichever comes first
  useEffect(() => {
    const show = () => setShowServices(true)
    const timer = window.setTimeout(show, 4000)
    window.addEventListener('scroll', show, { once: true, passive: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('scroll', show)
    }
  }, [])

  // The page gets taller, so scroll animations must measure again
  useEffect(() => {
    if (showServices) ScrollTrigger.refresh()
  }, [showServices])

  // Sets the browser tab title
  useEffect(() => {
    document.title = 'Water Bird | Water Treatment & Engineering'
  }, [])

  return (
    <>
      {/* Video hero */}
      <WaterHero/>

      {/* Company introduction */}
      <AboutSection />
      {showServices ? (
        <ServiceSection />
      ) : (
        // Empty space that keeps the #services link working
        <section id="services" style={{ minHeight: '100vh' }} />
      )}

      {/* Customer logos, CEO message and map */}
      <Customers />
      <CeoMessage />
      <Location />
    </>
  )
}

export default Home