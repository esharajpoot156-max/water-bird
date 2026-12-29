// Home hero: full-screen image slider with four slides
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './HeroSlider.css'

// One object per slide. The image is picked from the service in "link"
const slides = [
  {
    tab: 'Industrial Water',
    title: 'Water treatment for industry',
    text: 'Boiler and cooling water treatment for industrial systems.',
    link: '/services/boiler-water-treatment',
  },
  {
    tab: 'Waste Water',
    title: 'Responsible waste water treatment',
    text: 'Treating used water to support reuse and protect the environment.',
    link: '/services/waste-water-treatment',
  },
  {
    tab: 'Treatment Plants',
    title: 'R.O, D.M and softening plants',
    text: 'Plant solutions for different water quality requirements.',
    link: '/services/ro-plant',
  },
  {
    tab: 'Pool & Drinking',
    title: 'Clean water for people',
    text: 'Treatment solutions for drinking water and swimming pools.',
    link: '/services/drinking-water-treatment',
  },
]

function HeroSlider() {
  const [active, setActive] = useState(0)
  const slide = slides[active]

  // Image file has the same name as the service in the link
  const image = `${import.meta.env.BASE_URL}images/services/${slide.link.split('/').pop()}.jpg`

  // Moves to the next slide, returning to the first after the last
  const next = () => setActive((active + 1) % slides.length)

  return (
    <section className="hs">
      {/* key restarts the zoom when the slide changes */}
      <img key={image} className="hs-image" src={image} alt="" />
      <div className="hs-shade" />

      {/* key restarts the text animation */}
      <div key={active} className="container hs-content">
        <p className="hs-tag">{slide.tab}</p>
        <h1>{slide.title}</h1>
        <p className="hs-text">{slide.text}</p>
        <Link to={slide.link} className="btn btn-primary">Explore Solution →</Link>
      </div>

      {/* Tabs: the line fills up, then the next slide starts */}
      <div className="container hs-tabs">
        {slides.map((item, index) => (
          <button
            key={item.tab}
            type="button"
            className={index === active ? 'active' : ''}
            aria-pressed={index === active}
            onClick={() => setActive(index)}
          >
            {item.tab}
            <span onAnimationEnd={next} />
          </button>
        ))}
      </div>
    </section>
  )
}

export default HeroSlider