// Apple Retail Style Minimal Floating Map & Direct Contact Strip
import AnimatedContent from './AnimatedContent.jsx'
import './Location.css'

const coordinates = '31.4630429,74.2366554'

function Location() {
  return (
    <section className="loc-ap">
      <div className="container">
        <AnimatedContent variant="slide" direction="up" distance={22} className="loc-ap-head">
          <div>
            <p className="loc-ap-eyebrow">Visit Us</p>
            <h2>Find Water Bird.</h2>
          </div>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${coordinates}`}
            className="btn btn-primary"
            target="_blank"
            rel="noopener noreferrer"
          >
            Get Directions ›
          </a>
        </AnimatedContent>

        <div className="loc-ap-map-wrap">
          <iframe
            className="loc-ap-map"
            title="Water Bird location"
            src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3403.223304620407!2d74.2366553756091!3d31.4630428742406!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2s!5e0!3m2!1sen!2s!4v1798355358904!5m2!1sen!2s"
            loading="lazy"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>

        <AnimatedContent
          variant="tilt"
          distance={24}
          stagger={0.08}
          className="loc-ap-strip"
        >
          <a href="tel:+923334373687">
            <small>Phone</small>
            <strong>+92 333 4373687</strong>
          </a>
          <a href="https://wa.me/923334373687" target="_blank" rel="noopener noreferrer">
            <small>WhatsApp</small>
            <strong>Message directly ›</strong>
          </a>
          <a href="mailto:waterbird_pk@yahoo.com">
            <small>Email</small>
            <strong>waterbird_pk@yahoo.com</strong>
          </a>
        </AnimatedContent>
      </div>
    </section>
  )
}

export default Location