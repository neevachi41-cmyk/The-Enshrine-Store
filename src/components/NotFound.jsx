import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      textAlign: 'center',
      background: 'var(--white)',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box'
    }}>
      <h1 style={{
        font: '600 clamp(72px, 10vw, 120px)/1 "Playfair Display", serif',
        color: 'var(--p)',
        margin: '0 0 24px',
        fontSize: 'clamp(72px, 15vw, 120px)'
      }}>
        404
      </h1>
      <h2 style={{
        font: '600 clamp(24px, 5vw, 32px) "Playfair Display", serif',
        color: 'var(--ink)',
        margin: '0 0 16px'
      }}>
        Page Not Found
      </h2>
      <p style={{
        color: 'var(--muted)',
        fontSize: 'clamp(14px, 3vw, 18px)',
        lineHeight: '1.6',
        margin: '0 0 32px',
        maxWidth: '480px',
        width: '100%'
      }}>
        Oops! The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        to="/"
        className="btn primary"
        style={{
          display: 'inline-block',
          padding: '16px 32px',
          background: 'var(--p)',
          color: 'white',
          borderRadius: '4px',
          fontWeight: '700',
          textDecoration: 'none',
          transition: 'transform 0.2s',
          fontSize: 'clamp(14px, 3vw, 16px)'
        }}
        onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
        onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
      >
        Go Home
      </Link>
    </div>
  )
}

export default NotFound
