import { useState } from 'react'

function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})

  const handleSubmit = (e) => {
    e.preventDefault()
    const nextErrors = {}
    if (!email.trim()) {
      nextErrors.email = 'Please enter your admin email.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (!password) {
      nextErrors.password = 'Please enter your password.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onLogin(email.trim(), password)
  }

  return (
    <div className="admin-login glass-card">
      <div className="admin-badge-pill">PRIVATE CONTROL ROOM</div>
      <h2 className="admin-login-title">Store Admin</h2>
      <p className="admin-login-sub">
        Manage products, pricing, OFF discounts, photos, color options, and customer reviews.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="field" style={{ marginTop: '18px' }}>
          <label htmlFor="admin-email">Email</label>
          <input
            id="admin-email"
            type="email"
            value={email}
            className={`glass-input ${errors.email ? 'input-error' : ''}`}
            onChange={(e) => {
              setEmail(e.target.value)
              if (errors.email) setErrors((prev) => ({ ...prev, email: '' }))
            }}
            placeholder="admin@gmail.com"
            autoComplete="email"
          />
          {errors.email && <span className="field-error-text">{errors.email}</span>}
        </div>

        <div className="field" style={{ marginTop: '14px' }}>
          <label htmlFor="admin-password">Password</label>
          <div className="password-input-wrap">
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              className={`glass-input ${errors.password ? 'input-error' : ''}`}
              onChange={(e) => {
                setPassword(e.target.value)
                if (errors.password) setErrors((prev) => ({ ...prev, password: '' }))
              }}
              placeholder="••••••••"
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
          {errors.password && <span className="field-error-text">{errors.password}</span>}
        </div>

        <button
          type="submit"
          className="btn primary glass-primary-btn"
          style={{ width: '100%', marginTop: '20px' }}
        >
          Sign in to Control Room &rarr;
        </button>
      </form>

      <p className="admin-login-note">
        Demo credentials are stored in the front-end. For production, replace with secure server-side authentication.
      </p>
    </div>
  )
}

export default AdminLogin
