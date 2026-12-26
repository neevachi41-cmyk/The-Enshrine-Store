import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getProductImages } from '../utils/productStorage'

function getPasswordStrength(password) {
  if (!password) return { label: '', level: 0 }
  let score = 0
  if (password.length >= 6) score += 1
  if (password.length >= 10) score += 1
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1
  if (score <= 1) return { label: 'Weak', level: 1 }
  if (score === 2) return { label: 'Fair', level: 2 }
  return { label: 'Strong', level: 3 }
}

function RegisterPage({
  currentCustomer,
  pendingOrder,
  onRegister,
  onLogin,
  onLogout,
  onBackToStore,
}) {
  const [mode, setMode] = useState('register')
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  // Register fields
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // Sign-in fields
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  const [errors, setErrors] = useState({})

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setErrors({})
    setServerError('')
  }

  const validateRegister = () => {
    const nextErrors = {}
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.'
    }
    if (!email.trim()) {
      nextErrors.email = 'Please enter your email address.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    const digits = phone.replace(/\D/g, '')
    if (!phone.trim() || digits.length < 10) {
      nextErrors.phone = 'Enter a valid 10-digit phone / WhatsApp number.'
    }
    if (!password || password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const validateLogin = () => {
    const nextErrors = {}
    if (!loginEmail.trim()) {
      nextErrors.loginEmail = 'Please enter your email address.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail.trim())) {
      nextErrors.loginEmail = 'Enter a valid email address.'
    }
    if (!loginPassword) {
      nextErrors.loginPassword = 'Please enter your password.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleRegisterSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    if (!validateRegister()) return
    setSubmitting(true)
    try {
      await onRegister({ name, email, phone, address, password })
    } catch (err) {
      setServerError(err.message || 'Could not create account. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    if (!validateLogin()) return
    setSubmitting(true)
    try {
      await onLogin({ email: loginEmail, password: loginPassword })
    } catch (err) {
      setServerError(err.message || 'Sign in failed. Please check your credentials.')
    } finally {
      setSubmitting(false)
    }
  }

  const strength = getPasswordStrength(password)
  const pendingProduct = pendingOrder?.product
  const pendingThumb = pendingProduct ? getProductImages(pendingProduct)[0] : ''

  if (currentCustomer) {
    return (
      <section className="register-page">
        <div className="register-container single">
          <div className="register-card">
            <span className="eyebrow">CUSTOMER ACCOUNT</span>
            <h1 className="register-title">Welcome, {currentCustomer.name}</h1>
            <p className="register-sub">
              Your account is active. You can place orders and customise items anytime.
            </p>

            <div className="account-summary-box">
              <div><span>Email</span><strong>{currentCustomer.email}</strong></div>
              <div><span>Phone / WhatsApp</span><strong>{currentCustomer.phone}</strong></div>
              {currentCustomer.address && (
                <div><span>Address</span><strong>{currentCustomer.address}</strong></div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '20px' }}>
              <button type="button" className="btn primary" style={{ flex: 1 }} onClick={onBackToStore}>
                Browse Products &rarr;
              </button>
              <button type="button" className="btn soft" onClick={onLogout}>
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="register-page">
      <div className="register-container">
        <div className="register-info">
          <button type="button" className="back-button" onClick={onBackToStore}>
            &larr; Back to Store
          </button>

          <span className="eyebrow">ENSHRINE ACCOUNT</span>
          <h1 className="register-title">
            {mode === 'register' ? 'Create an account to order.' : 'Welcome back.'}
          </h1>
          <p className="register-sub">
            {mode === 'register'
              ? 'Register once with your WhatsApp number and delivery details so we can process your personalised order smoothly.'
              : 'Sign in with your email and password to continue placing your order.'}
          </p>

          {pendingOrder && (
            <div className="order-preview-banner">
              {pendingThumb && (
                <img src={pendingThumb} alt={pendingProduct?.name || 'Selected product'} />
              )}
              <div>
                <span className="order-banner-kicker">READY TO COMPLETE YOUR ORDER</span>
                <strong>
                  {pendingProduct
                    ? pendingProduct.name
                    : (pendingOrder.title || 'Custom Order')}
                </strong>
                {pendingProduct && (
                  <p>
                    {pendingProduct.price}
                    {pendingOrder.quantity ? ` · Qty ${pendingOrder.quantity}` : ''}
                    {pendingOrder.color ? ` · ${pendingOrder.color}` : ''}
                  </p>
                )}
              </div>
            </div>
          )}

          <ul className="register-perks">
            <li>Fast WhatsApp &amp; custom order checkout with pre-filled details</li>
            <li>Track personalised gifts, custom photos, and colour selections</li>
            <li>Instant access right after you complete registration</li>
          </ul>
        </div>

        <div className="register-card">
          <div className="auth-tabs" role="tablist" aria-label="Account mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Register
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Sign In
            </button>
          </div>

          {serverError && <div className="field-error-banner">{serverError}</div>}

          {mode === 'register' ? (
            <form onSubmit={handleRegisterSubmit} noValidate>
              <div className="form-grid" style={{ marginTop: '14px' }}>
                <div className="field full">
                  <label htmlFor="reg-name">Full Name *</label>
                  <input
                    id="reg-name"
                    type="text"
                    value={name}
                    className={errors.name ? 'input-error' : ''}
                    onChange={(e) => {
                      setName(e.target.value)
                      if (errors.name) setErrors((prev) => ({ ...prev, name: '' }))
                    }}
                    placeholder="Your full name"
                    autoComplete="name"
                  />
                  {errors.name && <span className="field-error-text">{errors.name}</span>}
                </div>

                <div className="field">
                  <label htmlFor="reg-email">Email Address *</label>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    className={errors.email ? 'input-error' : ''}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (errors.email) setErrors((prev) => ({ ...prev, email: '' }))
                    }}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                  {errors.email && <span className="field-error-text">{errors.email}</span>}
                </div>

                <div className="field">
                  <label htmlFor="reg-phone">Phone / WhatsApp *</label>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={phone}
                    className={errors.phone ? 'input-error' : ''}
                    onChange={(e) => {
                      setPhone(e.target.value)
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }))
                    }}
                    placeholder="+91 98765 43210"
                    autoComplete="tel"
                  />
                  {errors.phone && <span className="field-error-text">{errors.phone}</span>}
                </div>

                <div className="field full">
                  <label htmlFor="reg-address">Delivery Address / City (Optional)</label>
                  <input
                    id="reg-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street, city, pincode"
                    autoComplete="street-address"
                  />
                </div>

                <div className="field full">
                  <label htmlFor="reg-password">Password *</label>
                  <div className="password-input-wrap">
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      className={errors.password ? 'input-error' : ''}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        if (errors.password) setErrors((prev) => ({ ...prev, password: '' }))
                      }}
                      placeholder="Minimum 6 characters"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {strength.label && (
                    <div className="password-strength-row">
                      <span className={`strength-bar level-${strength.level}`} />
                      <span className="strength-text">Password strength: {strength.label}</span>
                    </div>
                  )}
                  {errors.password && <span className="field-error-text">{errors.password}</span>}
                </div>

                <div className="field full">
                  <label htmlFor="reg-confirm">Confirm Password *</label>
                  <input
                    id="reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    className={errors.confirmPassword ? 'input-error' : ''}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value)
                      if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: '' }))
                    }}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                  />
                  {errors.confirmPassword && <span className="field-error-text">{errors.confirmPassword}</span>}
                </div>
              </div>

              <button
                type="submit"
                className="btn primary"
                style={{ width: '100%', marginTop: '18px' }}
                disabled={submitting}
              >
                {submitting
                  ? 'Creating Account…'
                  : (pendingOrder ? 'Register & Continue to Order →' : 'Create Account →')}
              </button>

              <p className="register-legal-note">
                By creating an account, you agree to our{' '}
                <Link to="/terms">Terms &amp; Conditions</Link> and{' '}
                <Link to="/privacy">Privacy Policy</Link>.
              </p>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} noValidate>
              <div className="form-grid" style={{ marginTop: '14px' }}>
                <div className="field full">
                  <label htmlFor="login-email">Email Address *</label>
                  <input
                    id="login-email"
                    type="email"
                    value={loginEmail}
                    className={errors.loginEmail ? 'input-error' : ''}
                    onChange={(e) => {
                      setLoginEmail(e.target.value)
                      if (errors.loginEmail) setErrors((prev) => ({ ...prev, loginEmail: '' }))
                    }}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                  {errors.loginEmail && <span className="field-error-text">{errors.loginEmail}</span>}
                </div>

                <div className="field full">
                  <label htmlFor="login-password">Password *</label>
                  <div className="password-input-wrap">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      className={errors.loginPassword ? 'input-error' : ''}
                      onChange={(e) => {
                        setLoginPassword(e.target.value)
                        if (errors.loginPassword) setErrors((prev) => ({ ...prev, loginPassword: '' }))
                      }}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {errors.loginPassword && <span className="field-error-text">{errors.loginPassword}</span>}
                </div>
              </div>

              <button
                type="submit"
                className="btn primary"
                style={{ width: '100%', marginTop: '18px' }}
                disabled={submitting}
              >
                {submitting
                  ? 'Signing In…'
                  : (pendingOrder ? 'Sign In & Continue to Order →' : 'Sign In →')}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

export default RegisterPage
