// Location section: contact card with an animated pin, beside the map
import './Location.css'

// Map centre taken from the client's embed code. TODO: confirm with the client
const coordinates = '31.4630429,74.2366554'

function Location() {
  return (
    <section className="location">
      {/* Contact card */}
      <div className="location-info">
        {/* Bouncing pin with a spreading ring */}
        <div className="pin-scene" aria-hidden="true">
          <span className="pin-ring" />
          <span className="pin" />
        </div>

        <h2>Find Us</h2>
        <p><a href="tel:+923334373687">+92 333 4373687</a></p>
        <p><a href="mailto:waterbird_pk@yahoo.com">waterbird_pk@yahoo.com</a></p>

        {/* Opens Google Maps directions in a new tab */}
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${coordinates}`}
          className="btn btn-outline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Get Directions
        </a>
      </div>

      {/* Google Map supplied by the client */}
      <iframe
        className="location-map"
        title="Water Bird location"
        src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3403.223304620407!2d74.2366553756091!3d31.4630428742406!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2s!5e0!3m2!1sen!2s!4v1798355358904!5m2!1sen!2s"
        loading="lazy"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </section>
  )
}

export default Location