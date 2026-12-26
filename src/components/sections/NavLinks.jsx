import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'

function NavLinks({ mobileMenuOpen, setMobileMenuOpen, onNavigateHome, currentCustomer, onCustomerLogout }) {
  const location = useLocation()
  const navigate = useNavigate()
  const currentPath = location.pathname
  const [activeSection, setActiveSection] = useState('')

  useEffect(() => {
    const handleScroll = () => {
      if (currentPath !== '/') {
        setActiveSection('')
        return
      }
      const sections = ['shop', 'custom']
      const scrollPosition = window.scrollY + 100

      for (const section of sections) {
        const element = document.getElementById(section)
        if (element) {
          const { offsetTop, offsetHeight } = element
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section)
            break
          }
        }
      }
    }

    window.addEventListener('scroll', handleScroll)
    handleScroll() // Check on mount

    return () => window.removeEventListener('scroll', handleScroll)
  }, [currentPath])

  const handleLinkClick = () => {
    if (setMobileMenuOpen) {
      setMobileMenuOpen(false)
    }
  }

  const handleSectionClick = (e, sectionId) => {
    e.preventDefault()
    handleLinkClick()
    if (onNavigateHome) {
      onNavigateHome()
    }
    if (currentPath !== '/') {
      navigate(`/#${sectionId}`)
      return
    }
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate(`/#${sectionId}`)
    }
  }

  return (
    <>
      <div className={`navlinks ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <a
          href="/#shop"
          className={activeSection === 'shop' && currentPath === '/' ? 'active' : ''}
          onClick={(e) => handleSectionClick(e, 'shop')}
        >
          Shop
        </a>
        <a
          href="/#custom"
          className={activeSection === 'custom' && currentPath === '/' ? 'active' : ''}
          onClick={(e) => handleSectionClick(e, 'custom')}
        >
          Custom
        </a>
        <Link to="/about" className={currentPath === '/about' ? 'active' : ''} onClick={handleLinkClick}>About</Link>
        {currentCustomer ? (
          <Link
            to="/register"
            className={`nav-account-link ${currentPath === '/register' ? 'active' : ''}`}
            onClick={handleLinkClick}
          >
            Hi, {currentCustomer.name.split(' ')[0]}
          </Link>
        ) : (
          <Link
            to="/register"
            className={currentPath === '/register' ? 'active' : ''}
            onClick={handleLinkClick}
          >
            Register
          </Link>
        )}
      </div>
      {mobileMenuOpen && (
        <div className="mobile-menu-overlay show" onClick={() => setMobileMenuOpen(false)}></div>
      )}
    </>
  )
}

export default NavLinks
