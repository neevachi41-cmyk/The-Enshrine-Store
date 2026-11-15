function FooterLogo() {
  return (
    <div>
      <img
        className="footer-logo"
        src="/assets/Logo.png"
        alt="Enshrine"
        loading="lazy"
        style={{
          height: '50px',
          width: 'auto',
          maxWidth: '180px',
          objectFit: 'contain',
          display: 'block',
          marginBottom: '12px',
          opacity: 0.95
        }}
        onError={(e) => {
          console.error('Footer logo failed to load:', e.target.src);
          e.target.style.display = 'none';
        }}
      />
      <p style={{ marginTop: '12px', color: 'var(--muted)', fontSize: '13px', lineHeight: '1.6' }}>
        Gifts for brighter days. We create personalized aesthetic objects that bring joy to your space.
      </p>
    </div>
  )
}

export default FooterLogo
