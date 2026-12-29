// CEO message with photo, used on the Home and About pages
import './CeoMessage.css'

function CeoMessage() {
  return (
    <section className="section">
      <div className="container ceo-message">
        {/* If the photo is missing, it is hidden */}
        <img
          src={`${import.meta.env.BASE_URL}images/ceo.jpg`}
          alt="Ch. Rafaqat Ali, Chief Executive Officer of Water Bird"
          loading="lazy"
          onError={(e) => { e.currentTarget.style.display = 'none' }}
        />

        {/* Message typed as real text so it is readable on phones */}
        <div>
          <h2>Message from the CEO</h2>
          <blockquote>
            <p>
              At Water Bird, our focus is to deliver reliable and sustainable water treatment
              solutions that help industries operate efficiently, save water and protect the
              environment.
            </p>
            <p>
              We value the trust of our customers and remain committed to quality, innovation
              and long-term partnership.
            </p>
          </blockquote>
          <p className="ceo-name">
            <strong>Ch. Rafaqat Ali</strong>
            <span>Chief Executive Officer (CEO)</span>
          </p>
        </div>
      </div>
    </section>
  )
}

export default CeoMessage