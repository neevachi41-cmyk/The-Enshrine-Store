import { Link, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'

function NavLinks({ mobileMenuOpen, setMobileMenuOpen }) {
  const location = useLocation()
  const currentPath = location.pathname
  const [activeSection, setActiveSection] = useState('')

  useEffect(() => {
    const handleScroll = () => {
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
  }, [])

  const handleLinkClick = () => {
    if (setMobileMenuOpen) {
      setMobileMenuOpen(false)
    }
  }

  return (
    <>
      <div className={`navlinks ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <a href="#shop" className={activeSection === 'shop' && currentPath === '/' ? 'active' : ''} onClick={handleLinkClick}>Shop</a>
        <a href="#custom" className={activeSection === 'custom' && currentPath === '/' ? 'active' : ''} onClick={handleLinkClick}>Custom</a>
        <Link to="/about" className={currentPath === '/about' ? 'active' : ''} onClick={handleLinkClick}>About</Link>
      </div>
      {mobileMenuOpen && (
        <div className="mobile-menu-overlay show" onClick={() => setMobileMenuOpen(false)}></div>
      )}
    </>
  )
}

export default NavLinks
