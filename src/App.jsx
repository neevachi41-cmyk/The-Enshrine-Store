import { useState, useEffect, useRef } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import emailjs from '@emailjs/browser'
import Header from './components/Header'
import UpdatesSection from './components/sections/UpdatesSection'
import Shop from './components/Shop'
import Footer from './components/Footer'
import CustomModal from './components/CustomModal'
import ProductDetailPage from './components/ProductDetailPage'
import SearchModal from './components/SearchModal'
import AdminPanel from './components/AdminPanel'
import About from './components/About'
import RegisterPage from './components/RegisterPage'
import NotFound from './components/NotFound'
import PrivacyPolicy from './components/PrivacyPolicy'
import Terms from './components/Terms'
import { DEMO_PRODUCTS, DEFAULT_REVIEW_GALLERY, CATS, THEME_DATA, UPDATES } from './data'
import {
  getCurrentCustomer,
  registerCustomer,
  loginCustomer,
  logoutCustomer,
} from './utils/authStorage'
import {
  loadReviewGallery,
  saveReviewGallery,
  resetReviewGallery,
  revokeGalleryUrls,
} from './utils/reviewGalleryStorage'
import {
  loadProducts,
  saveProductsToDb,
  resetProductsToDemo,
  revokeProductUrls,
  parsePriceNumber,
} from './utils/productStorage'

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const [products, setProducts] = useState(DEMO_PRODUCTS)
  const productsRef = useRef(DEMO_PRODUCTS)
  const [reviewGallery, setReviewGallery] = useState(DEFAULT_REVIEW_GALLERY)
  const galleryItemsRef = useRef(DEFAULT_REVIEW_GALLERY)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [currentTheme, setCurrentTheme] = useState('female')
  const [showCustomModal, setShowCustomModal] = useState(false)
  const [showProductDetail, setShowProductDetail] = useState(false)
  const [showSearchModal, setShowSearchModal] = useState(false)
  const [showAdmin, setShowAdmin] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [customTitle, setCustomTitle] = useState('Make it yours')
  const [searchQuery, setSearchQuery] = useState('')
  const [toast, setToast] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)
  const [currentCustomer, setCurrentCustomer] = useState(() => getCurrentCustomer())
  const [pendingOrder, setPendingOrder] = useState(null)

  useEffect(() => {
    const adminSession = sessionStorage.getItem('fizzAdmin')
    if (adminSession === '1') {
      setIsAdmin(true)
    }

    // Initialize EmailJS
    emailjs.init("YOUR_EMAILJS_PUBLIC_KEY")

    let active = true
    loadProducts().then((loadedProducts) => {
      if (!active) {
        revokeProductUrls(loadedProducts)
        return
      }
      productsRef.current = loadedProducts
      setProducts(loadedProducts)
    })

    loadReviewGallery().then((items) => {
      if (!active) {
        revokeGalleryUrls(items)
        return
      }
      galleryItemsRef.current = items
      setReviewGallery(items)
    })

    return () => {
      active = false
      revokeProductUrls(productsRef.current)
      revokeGalleryUrls(galleryItemsRef.current)
    }
  }, [])

  useEffect(() => {
    const pageTitles = {
      '/': 'The Enshrine Store - Aesthetic Gifts & Custom Decor',
      '/about': 'About Enshrine - Our Story & Mission',
      '/register': 'Create Account - The Enshrine Store',
      '/privacy': 'Privacy Policy - Enshrine',
      '/terms': 'Terms & Conditions - Enshrine'
    }

    const pageDescriptions = {
      '/': 'Discover personalized lamps, OLED displays, and custom gifts designed to brighten your space. Shop unique aesthetic decor for your home and workspace.',
      '/about': 'Learn about Enshrine\'s mission to create personalized aesthetic pieces that transform ordinary spaces into extraordinary experiences.',
      '/register': 'Register or sign in to place personalised lamp, OLED, and custom gift orders at The Enshrine Store.',
      '/privacy': 'Enshrine Privacy Policy - Learn how we collect, use, and protect your personal information.',
      '/terms': 'Enshrine Terms & Conditions - Read our terms of service and conditions for using our website.'
    }

    document.title = pageTitles[location.pathname] || 'The Enshrine Store'

    const metaDescription = document.querySelector('meta[name="description"]')
    if (metaDescription) {
      metaDescription.setAttribute('content', pageDescriptions[location.pathname] || pageDescriptions['/'])
    }
  }, [location.pathname])

  useEffect(() => {
    if (location.pathname === '/' && location.hash) {
      const targetId = location.hash.slice(1)
      const scrollToTarget = () => {
        const element = document.getElementById(targetId)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' })
        }
      }
      requestAnimationFrame(scrollToTarget)
    } else if (!location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }
  }, [location.pathname, location.hash, showAdmin])

  const saveProducts = async (newProducts, toastMessage = 'Products saved') => {
    try {
      const saved = await saveProductsToDb(newProducts)
      const previous = productsRef.current
      productsRef.current = saved
      setProducts(saved)
      revokeProductUrls(previous)
      showToast(toastMessage, 'success')
    } catch (error) {
      console.error('Failed to save products:', error)
      showToast('Failed to save products. Try smaller photo sizes.', 'error')
    }
  }

  const handleResetProducts = async () => {
    try {
      const restored = await resetProductsToDemo()
      const previous = productsRef.current
      productsRef.current = restored
      setProducts(restored)
      revokeProductUrls(previous)
      showToast('Demo catalog restored', 'success')
    } catch (error) {
      console.error('Failed to reset products:', error)
      showToast('Failed to reset demo catalog.', 'error')
    }
  }

  const handleSaveReviewGallery = async (newItems, toastMessage = 'Review gallery updated') => {
    try {
      const saved = await saveReviewGallery(newItems)
      const previous = galleryItemsRef.current
      galleryItemsRef.current = saved
      setReviewGallery(saved)
      revokeGalleryUrls(previous)
      showToast(toastMessage, 'success')
    } catch (error) {
      console.error('Review gallery save failed:', error)
      showToast('Failed to save media. Try a smaller file or free up browser storage.', 'error')
    }
  }

  const handleResetReviewGallery = async () => {
    try {
      const restored = await resetReviewGallery()
      const previous = galleryItemsRef.current
      galleryItemsRef.current = restored
      setReviewGallery(restored)
      revokeGalleryUrls(previous)
      showToast('Demo review gallery restored', 'success')
    } catch (error) {
      console.error('Review gallery reset failed:', error)
      showToast('Failed to reset review gallery.', 'error')
    }
  }

  const toggleTheme = () => {
    setCurrentTheme(prev => prev === 'female' ? 'male' : 'female')
  }

  const requireCustomerForOrder = (orderAction) => {
    if (currentCustomer) return true
    setPendingOrder(orderAction)
    setShowSearchModal(false)
    if (showProductDetail) {
      closeProductDetail()
    }
    showToast('Please register or sign in to place your order', 'info')
    navigate('/register')
    return false
  }

  const executeBuyNow = (product, quantity, color = 'White', customer = currentCustomer) => {
    const unitPrice = parsePriceNumber(product.price)
    const totalPrice = unitPrice ? `₹${(unitPrice * quantity).toLocaleString('en-IN')}` : product.price
    const customerLines = customer
      ? `%0A%0ACustomer: ${encodeURIComponent(customer.name)}%0APhone: ${encodeURIComponent(customer.phone)}${customer.address ? `%0AAddress: ${encodeURIComponent(customer.address)}` : ''}`
      : ''
    const msg = `Hello Enshrine!%0A%0AI want to order: ${encodeURIComponent(product.name)}%0AColor: ${encodeURIComponent(color)}%0AQuantity: ${quantity}%0APrice: ${encodeURIComponent(product.price)}%0ATotal: ${encodeURIComponent(totalPrice)}${customerLines}%0A%0APlease confirm availability and payment details.`
    window.open(`https://wa.me/919021282176?text=${msg}`, '_blank')
    showToast('Opening WhatsApp to place your order…', 'success')
    closeProductDetail()
  }

  const openCustom = (title) => {
    if (!requireCustomerForOrder({ type: 'custom', title })) return
    setCustomTitle(title === 'General Customisation' ? 'Make it yours' : title)
    setShowCustomModal(true)
  }

  const viewProduct = (id) => {
    const product = products.find(p => p.id === id)
    if (product) {
      setSelectedProduct(product)
      setShowProductDetail(true)
      document.body.style.overflow = 'hidden'
    }
  }

  const closeProductDetail = () => {
    setShowProductDetail(false)
    setSelectedProduct(null)
    document.body.style.overflow = 'auto'
  }

  const addToCart = (product, quantity, color = 'White') => {
    if (!requireCustomerForOrder({ type: 'addToCart', product, quantity, color })) return
    showToast(`${quantity}x ${product.name} (${color}) added to cart`, 'success')
  }

  const buyNow = (product, quantity, color = 'White') => {
    if (!requireCustomerForOrder({ type: 'buyNow', product, quantity, color })) return
    executeBuyNow(product, quantity, color, currentCustomer)
  }

  const completePendingOrder = (customer, order) => {
    if (!order) {
      navigate('/')
      return
    }
    setPendingOrder(null)
    setShowAdmin(false)
    navigate('/')

    if (order.type === 'custom') {
      const title = order.title === 'General Customisation' ? 'Make it yours' : order.title
      setCustomTitle(title)
      setShowCustomModal(true)
    } else if (order.type === 'buyNow' && order.product) {
      executeBuyNow(order.product, order.quantity || 1, order.color || 'White', customer)
    } else if (order.type === 'addToCart' && order.product) {
      showToast(`${order.quantity || 1}x ${order.product.name} (${order.color || 'White'}) added to cart`, 'success')
      setSelectedProduct(order.product)
      setShowProductDetail(true)
      document.body.style.overflow = 'hidden'
    }
  }

  const handleCustomerRegister = async (formValues) => {
    const customer = await registerCustomer(formValues)
    setCurrentCustomer(customer)
    showToast(`Account created! Welcome, ${customer.name}`, 'success')
    completePendingOrder(customer, pendingOrder)
  }

  const handleCustomerLogin = async (credentials) => {
    const customer = await loginCustomer(credentials)
    setCurrentCustomer(customer)
    showToast(`Welcome back, ${customer.name}`, 'success')
    completePendingOrder(customer, pendingOrder)
  }

  const handleCustomerLogout = () => {
    logoutCustomer()
    setCurrentCustomer(null)
    setPendingOrder(null)
    showToast('Signed out successfully', 'success')
  }

  const openProductInNewWindow = (id) => {
    viewProduct(id)
  }

  const showToast = (message, type = 'info') => {
    setToast({ message, type })
    setTimeout(() => setToast(''), 2600)
  }

  const handleLogin = (email, password) => {
    if (email === 'admin@gmail.com' && password === '123admin') {
      setIsAdmin(true)
      sessionStorage.setItem('fizzAdmin', '1')
      showToast('Logged in successfully', 'success')
    } else {
      showToast('Incorrect admin credentials', 'error')
    }
  }

  const handleLogout = () => {
    setIsAdmin(false)
    sessionStorage.removeItem('fizzAdmin')
    setShowAdmin(false)
    showToast('Logged out successfully', 'success')
  }

  const themeData = THEME_DATA[currentTheme]

  const handleShopClick = () => {
    document.getElementById('store').scrollIntoView({ behavior: 'smooth' })
  }

  const handleViewClick = () => {
    setSelectedCategory('all')
    document.getElementById('store').scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <Header
        themeData={themeData}
        currentTheme={currentTheme}
        toggleTheme={toggleTheme}
        currentCustomer={currentCustomer}
        onCustomerLogout={handleCustomerLogout}
        onSearchClick={() => setShowSearchModal(true)}
        onAdminClick={() => {
          setShowAdmin(true)
          if (location.pathname !== '/') {
            navigate('/')
          }
        }}
        onNavigateHome={() => setShowAdmin(false)}
      />

      <Routes>
        <Route path="/" element={
          <>
            {!showAdmin ? (
              <main id="store">
                <UpdatesSection updates={UPDATES} onShopClick={handleShopClick} onViewClick={handleViewClick} />
                <Shop
                  products={products}
                  reviewGallery={reviewGallery}
                  categories={CATS}
                  selectedCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                  onCustomClick={openCustom}
                  onProductClick={openProductInNewWindow}
                  onViewProduct={viewProduct}
                />
              </main>
            ) : (
              <AdminPanel
                products={products}
                reviewGallery={reviewGallery}
                isAdmin={isAdmin}
                onLogin={handleLogin}
                onLogout={handleLogout}
                onBack={() => setShowAdmin(false)}
                onSaveProducts={saveProducts}
                onResetProducts={handleResetProducts}
                onSaveReviewGallery={handleSaveReviewGallery}
                onResetReviewGallery={handleResetReviewGallery}
                onProductClick={openProductInNewWindow}
                onViewProduct={viewProduct}
              />
            )}

            <Footer />
          </>
        } />
        <Route path="/about" element={<About />} />
        <Route
          path="/register"
          element={
            <RegisterPage
              currentCustomer={currentCustomer}
              pendingOrder={pendingOrder}
              onRegister={handleCustomerRegister}
              onLogin={handleCustomerLogin}
              onLogout={handleCustomerLogout}
              onBackToStore={() => navigate('/')}
            />
          }
        />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      {showProductDetail && selectedProduct && (
        <ProductDetailPage
          product={selectedProduct}
          onClose={closeProductDetail}
          onAddToCart={addToCart}
          onBuyNow={buyNow}
        />
      )}

      {showCustomModal && (
        <CustomModal
          title={customTitle}
          customer={currentCustomer}
          onClose={() => setShowCustomModal(false)}
          onSubmit={async (data) => {
            try {
              // Send email via EmailJS
              const templateParams = {
                to_email: "your-email@example.com", // Replace with your email
                from_name: data.name,
                from_email: data.phone,
                product: data.product || 'Custom enquiry',
                details: data.details,
                file: data.file || 'No file attached'
              }

              await emailjs.send(
                "YOUR_SERVICE_ID", // Replace with your EmailJS service ID
                "YOUR_TEMPLATE_ID", // Replace with your EmailJS template ID
                templateParams
              )

              showToast('Enquiry sent successfully!', 'success')
              setShowCustomModal(false)
            } catch (error) {
              console.error('Email error:', error)
              showToast('Failed to send enquiry. Please try again.', 'error')
            }
          }}
        />
      )}

      {showSearchModal && (
        <SearchModal
          products={products}
          query={searchQuery}
          onQueryChange={setSearchQuery}
          onClose={() => setShowSearchModal(false)}
          onProductClick={openProductInNewWindow}
        />
      )}

      {toast && (
        <div
          id="toast"
          className={toast.type}
          style={{ display: 'block' }}
        >
          {toast.message}
        </div>
      )}
    </>
  )
}

export default App
