import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faInstagram, faWhatsapp, faFacebook } from '@fortawesome/free-brands-svg-icons'

function FooterContact() {
  return (
    <div>
      <h4>Contact</h4>
      <p style={{ color: 'var(--muted)', fontSize: '13px', lineHeight: '1.7', marginTop: '8px' }}>
        <a href="tel:+919021282176" style={{ color: 'inherit', textDecoration: 'none', display: 'block', marginBottom: '8px' }}>
          +91 90212 82176
        </a>
        <a href="mailto:contact@enshrine.com" style={{ color: 'inherit', textDecoration: 'none', display: 'block', marginBottom: '8px' }}>
          contact@enshrine.com
        </a>
      </p>
      <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
        <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" style={{ display: 'block', color: 'white', fontSize: '20px', textDecoration: 'none' }}>
          <FontAwesomeIcon icon={faInstagram} style={{color: "rgb(255, 255, 255)"}} />
        </a>
        <a href="https://wa.me/919021282176" target="_blank" rel="noopener noreferrer" style={{ display: 'block', color: 'white', fontSize: '20px', textDecoration: 'none' }}>
          <FontAwesomeIcon icon={faWhatsapp} style={{color: "rgb(255, 255, 255)"}} />
        </a>
        <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" style={{ display: 'block', color: 'white', fontSize: '20px', textDecoration: 'none' }}>
          <FontAwesomeIcon icon={faFacebook} style={{color: "rgb(255, 255, 255)"}} />
        </a>
      </div>
    </div>
  )
}

export default FooterContact
