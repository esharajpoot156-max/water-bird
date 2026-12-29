// Sliding row of customer logos
import { useState } from 'react'
import './Customers.css'

// [file name, company name]
const customers = [
  ['al-rehman', 'Al Rehman Developers'], ['big-bird', 'Big Bird'],
  ['penta-square', 'Penta Square'], ['al-khair', 'Al-Khair Group'],
  ['sun-gold', 'Sun Gold'], ['hoest', 'HOEST'],
  ['frp-engineers', 'FRP Engineers'], ['master', 'Master Ballpoint Pen'],
  ['pak-one', 'Pak One Engineers'], ['fbl-group', 'FBL Group'],
  ['steak-studio', 'Steak Studio'], ['cannon-foam', 'Cannon Foam Industries'],
  ['tnic', 'TNIC'], ['tauheed', 'Tauheed'],
  ['shams', 'Shams'], ['gfc-fans', 'GFC Fans'],
  ['super-asia', 'Super Asia'], ['gree', 'GREE'],
  ['electrolux', 'Electrolux'], ['izhar', 'Izhar Group'],
  ['industrad', 'Industrad Group'], ['advanzo', 'Advanzo'],
  ['coca-cola', 'Coca-Cola'], ['ng-appliances', 'NG Appliances'],
  ['mep-solutions', 'MEP Solutions'], ['svaruba', 'SVARUBA'],
  ['api-solutions', 'API Solutions'], ['eggspectation', 'eggspectation'],
  ['royal-palm', 'Royal Palm Golf & Country Club'], ['rizcon', 'Rizcon Engineering'],
  ['sarwar', 'Sarwar'], ['elite', 'Elite'],
]

// One logo card: shows the company name until the image is added
function LogoCard({ file, name }) {
  const [missing, setMissing] = useState(false)

  return (
    <li className="logo-card">
      {missing ? (
        <span>{name}</span>
      ) : (
        <img
          src={`${import.meta.env.BASE_URL}images/customers/${file}.png`}
          alt={name}
          onError={() => setMissing(true)}
        />
      )}
    </li>
  )
}

function Customers() {
  return (
    <section className="section customers">
      <div className="container customers-layout">
        <div>
          <p className="customers-tag">Trusted Partnerships</p>
          <h2>Our Esteemed Customers</h2>
        </div>

        <div className="logo-slider">
          <div className="logo-track">
            {/* The list is repeated so the slide loops without a gap */}
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1}>
                {customers.map(([file, name]) => (
                  <LogoCard key={file} file={file} name={name} />
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Customers