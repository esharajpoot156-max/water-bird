// Lusion Kinetic Marquee + 3D Counter-Scrolling Client Gallery
import { useState } from 'react'
import './Customers.css'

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

const rowA = customers.slice(0, 16)
const rowB = customers.slice(16)

function LogoTile({ file, name }) {
  const [missing, setMissing] = useState(false)
  return (
    <li className="lx-logo-tile">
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
    <section className="lx-clients">
      {/* Lusion monumental kinetic marquee */}
      <div className="lx-marquee" aria-hidden="true">
        <div className="lx-marquee-track">
          {[0, 1].map((i) => (
            <span key={i}>
              Pure water · Engineered precision · Water Bird · Zero compromise ·
            </span>
          ))}
        </div>
      </div>

      <div className="container lx-clients-head">
        <p className="lx-eyebrow">Trusted Partners</p>
        <h2>Built for 32+ leading industries.</h2>
      </div>

      <div className="lx-wall-viewport">
        <div className="lx-wall-plane">
          <div className="lx-row lx-forward">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1}>
                {rowA.map(([file, name]) => <LogoTile key={file} file={file} name={name} />)}
              </ul>
            ))}
          </div>
          <div className="lx-row lx-reverse">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1}>
                {rowB.map(([file, name]) => <LogoTile key={file} file={file} name={name} />)}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Customers