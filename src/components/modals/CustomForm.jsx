import { useState, forwardRef } from 'react'

const CustomForm = forwardRef(({ initialProduct, initialName = '', initialPhone = '', onSubmit }, ref) => {
  const [formData, setFormData] = useState({
    name: initialName,
    phone: initialPhone,
    product: initialProduct || '',
    details: '',
    file: null
  })
  const [errors, setErrors] = useState({})

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value })
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormData({ ...formData, file: file.name })
    }
  }

  const handleFormSubmit = (e) => {
    e.preventDefault()
    const nextErrors = {}
    if (!formData.name.trim()) {
      nextErrors.name = 'Please enter your name.'
    }
    const digits = formData.phone.replace(/\D/g, '')
    if (!formData.phone.trim() || digits.length < 10) {
      nextErrors.phone = 'Please enter a valid 10-digit phone or WhatsApp number.'
    }
    if (!formData.details.trim()) {
      nextErrors.details = 'Please describe your customisation or order details.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onSubmit(formData)
  }

  return (
    <form ref={ref} className="form-grid" onSubmit={handleFormSubmit} noValidate>
      <div className="field">
        <label>Your name *</label>
        <input
          value={formData.name}
          className={errors.name ? 'input-error' : ''}
          onChange={(e) => handleChange('name', e.target.value)}
          placeholder="Your name"
        />
        {errors.name && <span className="field-error-text">{errors.name}</span>}
      </div>
      <div className="field">
        <label>Phone / WhatsApp *</label>
        <input
          value={formData.phone}
          className={errors.phone ? 'input-error' : ''}
          onChange={(e) => handleChange('phone', e.target.value)}
          placeholder="+91 ..."
        />
        {errors.phone && <span className="field-error-text">{errors.phone}</span>}
      </div>
      <div className="field full">
        <input
          value={formData.product}
          onChange={(e) => handleChange('product', e.target.value)}
          placeholder="e.g. personalised moon lamp"
          style={{ display: 'none' }}
        />
      </div>
      <div className="field full">
        <label>Details *</label>
        <textarea
          value={formData.details}
          className={errors.details ? 'input-error' : ''}
          onChange={(e) => handleChange('details', e.target.value)}
          placeholder="Photo, name, quote, colour, size, reference idea..."
        />
        {errors.details && <span className="field-error-text">{errors.details}</span>}
      </div>
      <div className="field full">
        <label>Attach File (Photo, STL, Reference)</label>
        <input
          type="file"
          onChange={handleFileChange}
          accept="image/*,.stl,.obj,.3mf,.step,.iges,.pdf"
          style={{ padding: '8px' }}
        />
        <p style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '4px' }}>
          Supported: Images, STL, 3D files, PDF
        </p>
      </div>
    </form>
  )
})

CustomForm.displayName = 'CustomForm'

export default CustomForm
