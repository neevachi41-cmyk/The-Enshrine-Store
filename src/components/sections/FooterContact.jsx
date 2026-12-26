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
      <div className="footer-social-links">
        <a
          href="https://instagram.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          className="footer-social-link"
        >
          <img src="/assets/instagram-brands-solid-full.svg" alt="Instagram" className="footer-social-icon" />
        </a>
        <a
          href="https://wa.me/919021282176"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          className="footer-social-link"
        >
          <img src="/assets/whatsapp-brands-solid-full.svg" alt="WhatsApp" className="footer-social-icon" />
        </a>
        <a
          href="https://facebook.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Facebook"
          className="footer-social-link"
        >
          <img src="/assets/facebook-brands-solid-full.svg" alt="Facebook" className="footer-social-icon" />
        </a>
      </div>
    </div>
  )
}

export default FooterContact
