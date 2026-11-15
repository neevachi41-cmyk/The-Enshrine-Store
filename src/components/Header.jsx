import { useState } from 'react'
import Logo from './sections/Logo'
import NavLinks from './sections/NavLinks'

function Header({ currentTheme, toggleTheme, onSearchClick, onAdminClick }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header>
      <nav className="nav">
        <Logo />
        <NavLinks mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />
        <div className="nav-actions">
          <button className="iconbtn" onClick={onSearchClick} aria-label="Search">⌕</button>
          <button className="iconbtn" onClick={onAdminClick} aria-label="Admin">♙</button>
          <button
            className="iconbtn mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? '×' : '≡'}
          </button>
        </div>
      </nav>
    </header>
  )
}

export default Header
