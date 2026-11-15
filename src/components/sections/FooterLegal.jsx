function FooterLegal() {
  return (
    <div>
      <h4>Legal</h4>
      <p style={{ color: 'var(--muted)', fontSize: '13px', lineHeight: '1.7' }}>
        <a href="/privacy" style={{ color: 'inherit', textDecoration: 'none', display: 'block', marginBottom: '8px' }}>Privacy Policy</a>
        <a href="/terms" style={{ color: 'inherit', textDecoration: 'none', display: 'block', marginBottom: '8px' }}>Terms & Conditions</a>
      </p>
    </div>
  )
}

export default FooterLegal
