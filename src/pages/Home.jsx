// Home page: 3D story, introduction, services, customers,
// CEO message, location and enquiry section
import { useEffect } from 'react'
import WaterHero from '../components/WaterHero.jsx'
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
      {/* Video hero */}
      <WaterHero/>

      {/* Company introduction */}
      <AboutSection />
      <ServiceSection />

      {/* Customer logos, CEO message and map */}
      <Customers />
      <CeoMessage />
      <Location />
    </>
  )
}

export default Home