import { useState } from 'react'
import Logo from './sections/Logo'
import NavLinks from './sections/NavLinks'

function Header({ onSearchClick, onAdminClick, onNavigateHome, currentCustomer, onCustomerLogout }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header>
      <nav className="nav">
        <Logo onLogoClick={() => {
          setMobileMenuOpen(false)
          if (onNavigateHome) onNavigateHome()
        }} />
        <NavLinks
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
          onNavigateHome={onNavigateHome}
          currentCustomer={currentCustomer}
          onCustomerLogout={onCustomerLogout}
        />
        <div className="nav-actions">
          <button className="iconbtn" onClick={onSearchClick} aria-label="Search">⌕</button>
          <button className="iconbtn" onClick={onAdminClick} aria-label="Admin">
            <img src="/assets/user-solid-full.svg" alt="" className="nav-icon" />
          </button>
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
