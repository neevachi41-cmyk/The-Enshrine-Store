import { Link } from 'react-router-dom'

function Logo({ onLogoClick }) {
  return (
    <Link to="/" className="logo-link" onClick={onLogoClick}>
      <img
        className="logo"
        src="/assets/Logo.png"
        alt="Enshrine"
        width="80"
        height="40"
        loading="eager"
        decoding="sync"
      />
    </Link>
  )
}

export default Logo
