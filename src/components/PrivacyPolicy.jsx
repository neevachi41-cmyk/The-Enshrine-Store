import { Link } from 'react-router-dom'

function PrivacyPolicy() {
  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)',
      background: 'var(--white)',
      padding: '56px 24px 60px',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box'
    }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Link to="/" style={{ color: 'var(--p)', textDecoration: 'none', fontWeight: '600', marginBottom: '24px', display: 'inline-block' }}>
          &larr; Back to Home
        </Link>

        <h1 style={{
          font: '600 clamp(36px, 5vw, 48px) "Playfair Display", serif',
          color: 'var(--ink)',
          margin: '24px 0 32px'
        }}>
          Privacy Policy
        </h1>

        <p style={{ color: 'var(--muted)', fontSize: '16px', lineHeight: '1.8', marginBottom: '32px' }}>
          Last updated: {new Date().toLocaleDateString()}
        </p>

        <div style={{ color: 'var(--ink)', fontSize: '16px', lineHeight: '1.8' }}>
          <h2 style={{ font: '600 24px "Playfair Display", serif', color: 'var(--ink)', margin: '32px 0 16px' }}>
            Information We Collect
          </h2>
          <p style={{ marginBottom: '16px' }}>
            We collect information you provide directly to us, such as when you create an account, make a purchase, or contact us for support. This may include your name, email address, phone number, and payment information.
          </p>

          <h2 style={{ font: '600 24px "Playfair Display", serif', color: 'var(--ink)', margin: '32px 0 16px' }}>
            How We Use Your Information
          </h2>
          <p style={{ marginBottom: '16px' }}>
            We use the information we collect to process orders, send you updates about your orders, provide customer support, and improve our services. We may also use your information to send you marketing communications if you have consented to receive them.
          </p>

          <h2 style={{ font: '600 24px "Playfair Display", serif', color: 'var(--ink)', margin: '32px 0 16px' }}>
            Information Sharing
          </h2>
          <p style={{ marginBottom: '16px' }}>
            We do not sell your personal information to third parties. We may share your information with service providers who assist us in operating our business, such as payment processors and shipping companies. These third parties are only allowed to use your information as necessary to provide these services.
          </p>

          <h2 style={{ font: '600 24px "Playfair Display", serif', color: 'var(--ink)', margin: '32px 0 16px' }}>
            Data Security
          </h2>
          <p style={{ marginBottom: '16px' }}>
            We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the internet is completely secure.
          </p>

          <h2 style={{ font: '600 24px "Playfair Display", serif', color: 'var(--ink)', margin: '32px 0 16px' }}>
            Your Rights
          </h2>
          <p style={{ marginBottom: '16px' }}>
            You have the right to access, correct, or delete your personal information. You may also opt out of marketing communications at any time. To exercise these rights, please contact us at contact@enshrine.com.
          </p>

          <h2 style={{ font: '600 24px "Playfair Display", serif', color: 'var(--ink)', margin: '32px 0 16px' }}>
            Contact Us
          </h2>
          <p style={{ marginBottom: '16px' }}>
            If you have any questions about this Privacy Policy, please contact us at:
          </p>
          <p style={{ marginBottom: '16px' }}>
            Email: <a href="mailto:contact@enshrine.com" style={{ color: 'var(--p)' }}>contact@enshrine.com</a><br />
            Phone: <a href="tel:+919021282176" style={{ color: 'var(--p)' }}>+91 90212 82176</a>
          </p>
        </div>
      </div>
    </div>
  )
}

export default PrivacyPolicy
