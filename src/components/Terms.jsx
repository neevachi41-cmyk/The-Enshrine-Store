import { Link } from 'react-router-dom'

function Terms() {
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
          Terms & Conditions
        </h1>

        <p style={{ color: 'var(--muted)', fontSize: '16px', lineHeight: '1.8', marginBottom: '32px' }}>
          Last updated: {new Date().toLocaleDateString()}
        </p>

        <div style={{ color: 'var(--ink)', fontSize: '16px', lineHeight: '1.8' }}>
          <h2 style={{ font: '600 24px "Playfair Display", serif', color: 'var(--ink)', margin: '32px 0 16px' }}>
            Acceptance of Terms
          </h2>
          <p style={{ marginBottom: '16px' }}>
            By accessing or using the Enshrine website, you agree to be bound by these Terms & Conditions. If you do not agree to these terms, please do not use our website.
          </p>

          <h2 style={{ font: '600 24px "Playfair Display", serif', color: 'var(--ink)', margin: '32px 0 16px' }}>
            Products and Services
          </h2>
          <p style={{ marginBottom: '16px' }}>
            We reserve the right to modify, discontinue, or change any products or services at any time without notice. We make every effort to display accurate product information, but we do not warrant that descriptions are error-free.
          </p>

          <h2 style={{ font: '600 24px "Playfair Display", serif', color: 'var(--ink)', margin: '32px 0 16px' }}>
            Pricing and Payment
          </h2>
          <p style={{ marginBottom: '16px' }}>
            All prices are listed in Indian Rupees (INR) and are subject to change without notice. We accept payment through various methods as indicated on our website. Payment is required at the time of order.
          </p>

          <h2 style={{ font: '600 24px "Playfair Display", serif', color: 'var(--ink)', margin: '32px 0 16px' }}>
            Orders and Cancellations
          </h2>
          <p style={{ marginBottom: '16px' }}>
            Once an order is placed, you may request cancellation within 24 hours. After this period, cancellations may not be possible as production may have begun. Custom orders cannot be cancelled once production has started.
          </p>

          <h2 style={{ font: '600 24px "Playfair Display", serif', color: 'var(--ink)', margin: '32px 0 16px' }}>
            Shipping and Delivery
          </h2>
          <p style={{ marginBottom: '16px' }}>
            Shipping times are estimates and not guaranteed. We are not responsible for delays caused by shipping carriers or customs. Delivery times may vary based on your location and product availability.
          </p>

          <h2 style={{ font: '600 24px "Playfair Display", serif', color: 'var(--ink)', margin: '32px 0 16px' }}>
            Returns and Refunds
          </h2>
          <p style={{ marginBottom: '16px' }}>
            Due to the custom nature of many of our products, returns are generally not accepted. If you receive a defective or damaged item, please contact us within 48 hours of delivery with photos of the damage. We will work with you to resolve the issue.
          </p>

          <h2 style={{ font: '600 24px "Playfair Display", serif', color: 'var(--ink)', margin: '32px 0 16px' }}>
            Intellectual Property
          </h2>
          <p style={{ marginBottom: '16px' }}>
            All content on this website, including text, images, logos, and designs, is the property of Enshrine and is protected by copyright laws. You may not use, reproduce, or distribute any content without our express written permission.
          </p>

          <h2 style={{ font: '600 24px "Playfair Display", serif', color: 'var(--ink)', margin: '32px 0 16px' }}>
            Limitation of Liability
          </h2>
          <p style={{ marginBottom: '16px' }}>
            Enshrine shall not be liable for any indirect, incidental, special, or consequential damages arising from the use of our products or services. Our liability is limited to the purchase price of the product.
          </p>

          <h2 style={{ font: '600 24px "Playfair Display", serif', color: 'var(--ink)', margin: '32px 0 16px' }}>
            Governing Law
          </h2>
          <p style={{ marginBottom: '16px' }}>
            These Terms & Conditions are governed by the laws of India. Any disputes shall be resolved in the courts of India.
          </p>

          <h2 style={{ font: '600 24px "Playfair Display", serif', color: 'var(--ink)', margin: '32px 0 16px' }}>
            Contact Us
          </h2>
          <p style={{ marginBottom: '16px' }}>
            If you have any questions about these Terms & Conditions, please contact us at:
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

export default Terms
