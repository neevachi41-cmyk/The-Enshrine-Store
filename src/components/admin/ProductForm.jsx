import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import {
  DEFAULT_PRODUCT_COLORS,
  parsePriceNumber,
  formatRupeePrice,
  getProductColors,
} from '../../utils/productStorage'
import ImageCropEditor from './ImageCropEditor'

const PRESET_COLOR_PALETTE = [
  ...DEFAULT_PRODUCT_COLORS,
  { name: 'Black', value: '#1F1B24' },
  { name: 'Pink', value: '#F472B6' },
  { name: 'Gold', value: '#D4AF37' },
]

const STOCK_OPTIONS = [
  'In Stock - Ready to Ship',
  'Made to Order',
  'Limited Stock',
  'Out of Stock',
]

function parseDiscountPercent(discount) {
  const num = Number(String(discount || '').replace(/[^0-9.]/g, ''))
  return Number.isFinite(num) && num > 0 ? Math.min(99, Math.round(num)) : ''
}

function buildInitialMedia(product) {
  if (Array.isArray(product?._media) && product._media.length > 0) {
    return product._media.map((m, idx) => ({
      id: m.id || `pm-${idx}-${Date.now()}`,
      src: m.src || '',
      blob: m.blob || undefined,
      mimeType: m.mimeType || undefined,
      fileName: m.fileName || '',
      previewUrl: m.previewUrl || m.src || '',
    }))
  }
  const urls = Array.isArray(product?.images) && product.images.length > 0
    ? product.images
    : (product?.img ? [product.img] : ['/assets/Cozy Glow Figure Lamp.png'])
  return urls.filter(Boolean).map((u, idx) => ({
    id: `pm-${idx}-${Date.now()}`,
    src: u,
    previewUrl: u,
  }))
}

function buildInitialColorOptions(product) {
  return getProductColors(product).map((c, idx) => {
    const media = Array.isArray(c._media) && c._media.length > 0
      ? c._media.map((m, mIdx) => ({
          id: m.id || `cm-${idx}-${mIdx}-${Date.now()}`,
          src: m.src || '',
          blob: m.blob || undefined,
          mimeType: m.mimeType || undefined,
          fileName: m.fileName || '',
          previewUrl: m.previewUrl || m.src || '',
        }))
      : (Array.isArray(c.images) && c.images.length > 0
          ? c.images
          : (c.img ? [c.img] : [])
        ).filter(Boolean).map((u, mIdx) => ({
          id: `cm-${idx}-${mIdx}-${Date.now()}`,
          src: u,
          previewUrl: u,
        }))

    const urls = media.map((m) => m.previewUrl || m.src).filter(Boolean)
    return {
      name: c.name,
      value: c.value || '#FFFFFF',
      _media: media,
      images: urls,
      img: urls[0] || '',
    }
  })
}

function ProductForm({ product, categories, onSave, onCancel }) {
  const tempUrlsRef = useRef([])

  const [name, setName] = useState(product?.name || '')
  const [cat, setCat] = useState(product?.cat || categories?.[0] || 'Lamps')
  const [sub, setSub] = useState(product?.sub || 'Glow Lamps')
  const [priceInput, setPriceInput] = useState(() => {
    const num = parsePriceNumber(product?.price)
    return num ? String(num) : ''
  })
  const [originalPriceInput, setOriginalPriceInput] = useState(() => {
    const num = parsePriceNumber(product?.originalPrice)
    return num ? String(num) : ''
  })
  const [discountPctInput, setDiscountPctInput] = useState(() => {
    const pct = parseDiscountPercent(product?.discount)
    return pct !== '' ? String(pct) : ''
  })
  const [stock, setStock] = useState(product?.stock || 'In Stock - Ready to Ship')
  const [desc, setDesc] = useState(product?.desc || '')
  const [featuresText, setFeaturesText] = useState(
    Array.isArray(product?.features) ? product.features.join('\n') : ''
  )
  const [custom, setCustom] = useState(Boolean(product?.custom))

  const [mediaItems, setMediaItems] = useState(() => buildInitialMedia(product))
  const [photoUrlInput, setPhotoUrlInput] = useState('')
  const [cropTarget, setCropTarget] = useState(null) // { scope: 'general', photoIdx } | { scope: 'color', colorIdx, photoIdx }

  const [colorOptions, setColorOptions] = useState(() => buildInitialColorOptions(product))
  const [colorUrlDrafts, setColorUrlDrafts] = useState({})
  const [newColorName, setNewColorName] = useState('')
  const [newColorHex, setNewColorHex] = useState('#6F46C7')

  const [errors, setErrors] = useState({})

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
      const existingUrls = new Set()
      for (const m of product?._media || []) {
        if (m?.previewUrl) existingUrls.add(m.previewUrl)
      }
      for (const c of product?.colorOptions || []) {
        for (const m of c?._media || []) {
          if (m?.previewUrl) existingUrls.add(m.previewUrl)
        }
      }
      for (const url of tempUrlsRef.current) {
        if (url && url.startsWith('blob:') && !existingUrls.has(url)) {
          URL.revokeObjectURL(url)
        }
      }
    }
  }, [product])

  const trackTempUrl = (url) => {
    if (url && url.startsWith('blob:')) tempUrlsRef.current.push(url)
    return url
  }

  // Price & Discount sync helpers
  const handlePriceChange = (val) => {
    setPriceInput(val)
    if (errors.price) setErrors((prev) => ({ ...prev, price: '' }))
    const priceNum = Number(val)
    const origNum = Number(originalPriceInput)
    if (priceNum > 0 && origNum > priceNum) {
      const pct = Math.round(((origNum - priceNum) / origNum) * 100)
      setDiscountPctInput(pct > 0 ? String(pct) : '')
    } else if (origNum > 0 && priceNum >= origNum) {
      setDiscountPctInput('')
    }
  }

  const handleOriginalPriceChange = (val) => {
    setOriginalPriceInput(val)
    const origNum = Number(val)
    const priceNum = Number(priceInput)
    const pctNum = Number(discountPctInput)
    if (!origNum) {
      setDiscountPctInput('')
      return
    }
    if (priceNum > 0 && origNum > priceNum) {
      const pct = Math.round(((origNum - priceNum) / origNum) * 100)
      setDiscountPctInput(pct > 0 ? String(pct) : '')
    } else if (pctNum > 0 && pctNum < 100) {
      setPriceInput(String(Math.round(origNum * (1 - pctNum / 100))))
    }
  }

  const handleDiscountPctChange = (val) => {
    const clean = val === '' ? '' : String(Math.max(0, Math.min(99, Number(val) || 0)))
    setDiscountPctInput(clean)
    const pctNum = Number(clean)
    const origNum = Number(originalPriceInput)
    const priceNum = Number(priceInput)

    if (pctNum > 0) {
      if (origNum > 0) {
        setPriceInput(String(Math.max(1, Math.round(origNum * (1 - pctNum / 100)))))
      } else if (priceNum > 0) {
        const derivedOrig = Math.round(priceNum / (1 - pctNum / 100))
        setOriginalPriceInput(String(derivedOrig))
      }
    }
  }

  const handleClearDiscount = () => {
    setOriginalPriceInput('')
    setDiscountPctInput('')
  }

  // General product photos handlers
  const handleUploadPhotos = (e) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (!files.length) return

    const validFiles = files.filter((f) => f.type.startsWith('image/') && f.size <= 20 * 1024 * 1024)
    if (validFiles.length !== files.length) {
      setErrors((prev) => ({
        ...prev,
        photos: 'Some files were skipped (only images up to 20 MB are supported).',
      }))
    } else {
      setErrors((prev) => ({ ...prev, photos: '' }))
    }

    const added = validFiles.map((file, idx) => ({
      id: `pm-${Date.now()}-${idx}`,
      src: '',
      blob: file,
      mimeType: file.type,
      fileName: file.name,
      previewUrl: trackTempUrl(URL.createObjectURL(file)),
    }))
    if (added.length) {
      setMediaItems((prev) => [...prev, ...added])
    }
  }

  const handleAddPhotoUrl = () => {
    const url = photoUrlInput.trim()
    if (!url) return
    setMediaItems((prev) => [
      ...prev,
      { id: `pm-${Date.now()}`, src: url, previewUrl: url },
    ])
    setPhotoUrlInput('')
    setErrors((prev) => ({ ...prev, photos: '' }))
  }

  const handleSetPrimaryPhoto = (idx) => {
    if (idx === 0) return
    setMediaItems((prev) => {
      const next = [...prev]
      const [chosen] = next.splice(idx, 1)
      next.unshift(chosen)
      return next
    })
  }

  const handleRemovePhoto = (idx) => {
    setMediaItems((prev) => prev.filter((_, i) => i !== idx))
    if (cropTarget?.scope === 'general' && cropTarget.photoIdx === idx) {
      setCropTarget(null)
    }
  }

  // Color-specific photo handlers
  const handleUploadColorPhotos = (colorIdx, e) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (!files.length) return

    const validFiles = files.filter((f) => f.type.startsWith('image/') && f.size <= 20 * 1024 * 1024)
    if (validFiles.length !== files.length) {
      setErrors((prev) => ({
        ...prev,
        color: 'Some files were skipped (only images up to 20 MB are supported).',
      }))
    } else {
      setErrors((prev) => ({ ...prev, color: '', photos: '' }))
    }

    const added = validFiles.map((file, idx) => ({
      id: `cm-${colorIdx}-${Date.now()}-${idx}`,
      src: '',
      blob: file,
      mimeType: file.type,
      fileName: file.name,
      previewUrl: trackTempUrl(URL.createObjectURL(file)),
    }))
    if (!added.length) return

    setColorOptions((prev) =>
      prev.map((c, idx) => {
        if (idx !== colorIdx) return c
        const nextMedia = [...(c._media || []), ...added]
        const urls = nextMedia.map((m) => m.previewUrl || m.src).filter(Boolean)
        return { ...c, _media: nextMedia, images: urls, img: urls[0] || '' }
      })
    )
  }

  const handleAddColorPhotoUrl = (colorIdx) => {
    const url = (colorUrlDrafts[colorIdx] || '').trim()
    if (!url) return
    const newItem = { id: `cm-${colorIdx}-${Date.now()}`, src: url, previewUrl: url }
    setColorOptions((prev) =>
      prev.map((c, idx) => {
        if (idx !== colorIdx) return c
        const nextMedia = [...(c._media || []), newItem]
        const urls = nextMedia.map((m) => m.previewUrl || m.src).filter(Boolean)
        return { ...c, _media: nextMedia, images: urls, img: urls[0] || '' }
      })
    )
    setColorUrlDrafts((prev) => ({ ...prev, [colorIdx]: '' }))
    setErrors((prev) => ({ ...prev, photos: '' }))
  }

  const handleRemoveColorPhoto = (colorIdx, photoIdx) => {
    setColorOptions((prev) =>
      prev.map((c, idx) => {
        if (idx !== colorIdx) return c
        const nextMedia = (c._media || []).filter((_, mIdx) => mIdx !== photoIdx)
        const urls = nextMedia.map((m) => m.previewUrl || m.src).filter(Boolean)
        return { ...c, _media: nextMedia, images: urls, img: urls[0] || '' }
      })
    )
    if (cropTarget?.scope === 'color' && cropTarget.colorIdx === colorIdx && cropTarget.photoIdx === photoIdx) {
      setCropTarget(null)
    }
  }

  const handleApplyCrop = ({ blob, previewUrl, fileName }) => {
    trackTempUrl(previewUrl)
    if (!cropTarget) return

    if (cropTarget.scope === 'general') {
      setMediaItems((prev) =>
        prev.map((m, i) =>
          i === cropTarget.photoIdx
            ? { ...m, src: '', blob, mimeType: blob.type, fileName: fileName || m.fileName, previewUrl }
            : m
        )
      )
    } else if (cropTarget.scope === 'color') {
      setColorOptions((prev) =>
        prev.map((c, cIdx) => {
          if (cIdx !== cropTarget.colorIdx) return c
          const nextMedia = (c._media || []).map((m, mIdx) =>
            mIdx === cropTarget.photoIdx
              ? { ...m, src: '', blob, mimeType: blob.type, fileName: fileName || m.fileName, previewUrl }
              : m
          )
          const urls = nextMedia.map((m) => m.previewUrl || m.src).filter(Boolean)
          return { ...c, _media: nextMedia, images: urls, img: urls[0] || '' }
        })
      )
    }

    setCropTarget(null)
  }

  // Color options toggle/add/remove
  const togglePresetColor = (preset) => {
    setColorOptions((prev) => {
      const exists = prev.some((c) => c.name.toLowerCase() === preset.name.toLowerCase())
      if (exists) {
        return prev.filter((c) => c.name.toLowerCase() !== preset.name.toLowerCase())
      }
      return [...prev, { name: preset.name, value: preset.value, _media: [], images: [], img: '' }]
    })
  }

  const handleAddCustomColor = () => {
    const trimmed = newColorName.trim()
    if (!trimmed) {
      setErrors((prev) => ({ ...prev, color: 'Enter a color name before adding.' }))
      return
    }
    const exists = colorOptions.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())
    if (exists) {
      setErrors((prev) => ({ ...prev, color: `"${trimmed}" is already added.` }))
      return
    }
    setColorOptions((prev) => [
      ...prev,
      { name: trimmed, value: newColorHex, _media: [], images: [], img: '' },
    ])
    setNewColorName('')
    setErrors((prev) => ({ ...prev, color: '' }))
  }

  const handleRemoveColor = (nameToRemove) => {
    setColorOptions((prev) => prev.filter((c) => c.name !== nameToRemove))
  }

  // Validation & Save
  const validate = () => {
    const nextErrors = {}
    if (!name.trim()) nextErrors.name = 'Product name is required.'
    const priceNum = Number(priceInput)
    if (!priceInput.trim() || !Number.isFinite(priceNum) || priceNum <= 0) {
      nextErrors.price = 'Enter a valid selling price greater than 0.'
    }
    if (originalPriceInput.trim()) {
      const origNum = Number(originalPriceInput)
      if (!Number.isFinite(origNum) || origNum <= 0) {
        nextErrors.originalPrice = 'Original price must be a positive number.'
      } else if (priceNum > 0 && origNum < priceNum) {
        nextErrors.originalPrice = 'Original price should be higher than selling price.'
      }
    }
    const hasAnyColorPhoto = colorOptions.some((c) => (c._media || []).length > 0)
    if (mediaItems.length === 0 && !hasAnyColorPhoto) {
      nextErrors.photos = 'Add at least one product photo (general or under a color option).'
    }
    if (!desc.trim()) {
      nextErrors.desc = 'Enter a short product description.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const formattedPrice = formatRupeePrice(Number(priceInput))
    const formattedOrig = originalPriceInput.trim() ? formatRupeePrice(Number(originalPriceInput)) : ''
    const pctNum = Number(discountPctInput)
    const formattedDiscount = pctNum > 0 ? `${pctNum}%` : ''

    const parsedFeatures = featuresText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    const previewUrls = mediaItems.map((m) => m.previewUrl || m.src).filter(Boolean)
    const firstColorUrl = colorOptions.find((c) => c.img)?.img || ''

    onSave({
      ...(product || {}),
      id: product?.id || `p-${Date.now()}`,
      cat,
      sub: sub.trim() || 'Custom',
      name: name.trim(),
      desc: desc.trim(),
      price: formattedPrice,
      originalPrice: formattedOrig,
      discount: formattedDiscount,
      img: previewUrls[0] || firstColorUrl,
      images: previewUrls.length > 0 ? previewUrls : (firstColorUrl ? [firstColorUrl] : []),
      _media: mediaItems,
      colorOptions,
      stock: stock.trim() || 'In Stock - Ready to Ship',
      features: parsedFeatures.length > 0 ? parsedFeatures : undefined,
      custom,
    })
  }

  const previewSell = Number(priceInput) || 0
  const previewOrig = Number(originalPriceInput) || 0
  const previewPct = Number(discountPctInput) || 0
  const previewSavings = previewOrig > previewSell && previewSell > 0 ? previewOrig - previewSell : 0

  const activeCropSource = cropTarget
    ? cropTarget.scope === 'general'
      ? mediaItems[cropTarget.photoIdx]
      : colorOptions[cropTarget.colorIdx]?._media?.[cropTarget.photoIdx]
    : null

  return createPortal(
    <div
      className="modal show admin-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
      onClick={onCancel}
    >
      <div className="modal-box review-form-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2 id="product-form-title" style={{ fontFamily: '"Playfair Display", serif', fontWeight: 600, fontSize: '28px', margin: 0 }}>
            {product ? 'Edit product' : 'Add new product'}
          </h2>
          <button type="button" className="close" onClick={onCancel} aria-label="Close">×</button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="field full">
              <label htmlFor="prod-name">Product Name *</label>
              <input
                id="prod-name"
                value={name}
                className={errors.name ? 'input-error' : ''}
                onChange={(e) => {
                  setName(e.target.value)
                  if (errors.name) setErrors((prev) => ({ ...prev, name: '' }))
                }}
                placeholder="e.g. Engraved Couple Moon Lamp"
              />
              {errors.name && <span className="field-error-text">{errors.name}</span>}
            </div>

            <div className="field">
              <label htmlFor="prod-cat">Category</label>
              <select id="prod-cat" value={cat} onChange={(e) => setCat(e.target.value)}>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="prod-sub">Sub-category</label>
              <input
                id="prod-sub"
                value={sub}
                onChange={(e) => setSub(e.target.value)}
                placeholder="e.g. Moon Lamps"
              />
            </div>

            {/* Pricing & OFF Discount Section */}
            <div className="field full admin-subcard">
              <div className="admin-subcard-head">
                <strong>Pricing &amp; OFF Discount</strong>
                {(originalPriceInput || discountPctInput) && (
                  <button type="button" className="smallbtn" style={{ flex: 'none', padding: '5px 10px' }} onClick={handleClearDiscount}>
                    Clear OFF
                  </button>
                )}
              </div>

              <div className="pricing-grid">
                <div className="field">
                  <label htmlFor="prod-price">Selling Price (₹) *</label>
                  <input
                    id="prod-price"
                    type="number"
                    min="1"
                    value={priceInput}
                    className={errors.price ? 'input-error' : ''}
                    onChange={(e) => handlePriceChange(e.target.value)}
                    placeholder="1499"
                  />
                  {errors.price && <span className="field-error-text">{errors.price}</span>}
                </div>

                <div className="field">
                  <label htmlFor="prod-orig-price">Original / MRP (₹)</label>
                  <input
                    id="prod-orig-price"
                    type="number"
                    min="1"
                    value={originalPriceInput}
                    className={errors.originalPrice ? 'input-error' : ''}
                    onChange={(e) => handleOriginalPriceChange(e.target.value)}
                    placeholder="2499"
                  />
                  {errors.originalPrice && <span className="field-error-text">{errors.originalPrice}</span>}
                </div>

                <div className="field">
                  <label htmlFor="prod-discount">OFF (%)</label>
                  <input
                    id="prod-discount"
                    type="number"
                    min="0"
                    max="99"
                    value={discountPctInput}
                    onChange={(e) => handleDiscountPctChange(e.target.value)}
                    placeholder="40"
                  />
                </div>
              </div>

              {previewSell > 0 && (
                <div className="price-preview-bar">
                  <span>Live display:</span>
                  <strong>{formatRupeePrice(previewSell)}</strong>
                  {previewOrig > previewSell && (
                    <span className="preview-orig">{formatRupeePrice(previewOrig)}</span>
                  )}
                  {previewPct > 0 && (
                    <span className="preview-off-badge">-{previewPct}% OFF</span>
                  )}
                  {previewSavings > 0 && (
                    <span className="preview-save-badge">Save {formatRupeePrice(previewSavings)}</span>
                  )}
                </div>
              )}
            </div>

            {/* General Product Photos Section */}
            <div className="field full admin-subcard">
              <div className="admin-subcard-head">
                <strong>Default Product Photos ({mediaItems.length})</strong>
                <label className="btn primary upload-trigger" style={{ padding: '8px 14px', fontSize: '12px' }}>
                  + Upload Photos
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleUploadPhotos}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              <div className="url-add-row">
                <input
                  value={photoUrlInput}
                  onChange={(e) => setPhotoUrlInput(e.target.value)}
                  placeholder="Or paste photo path/URL (e.g. /assets/Warm Botanical Cube Lamps.png)"
                />
                <button type="button" className="btn soft" style={{ padding: '10px 14px', fontSize: '12px' }} onClick={handleAddPhotoUrl}>
                  Add URL
                </button>
              </div>

              {errors.photos && <span className="field-error-text">{errors.photos}</span>}

              {mediaItems.length > 0 && (
                <div className="admin-photo-grid">
                  {mediaItems.map((m, idx) => (
                    <div key={m.id || idx} className={`admin-photo-item ${idx === 0 ? 'primary' : ''}`}>
                      <img src={m.previewUrl || m.src} alt={`Product ${idx + 1}`} />
                      {idx === 0 && <span className="cover-badge">Cover</span>}
                      <div className="admin-photo-actions">
                        {idx !== 0 && (
                          <button type="button" className="smallbtn" onClick={() => handleSetPrimaryPhoto(idx)}>
                            Make Cover
                          </button>
                        )}
                        <button
                          type="button"
                          className="smallbtn"
                          onClick={() => setCropTarget({ scope: 'general', photoIdx: idx })}
                        >
                          Crop
                        </button>
                        <button type="button" className="smallbtn" onClick={() => handleRemovePhoto(idx)}>
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {cropTarget?.scope === 'general' && activeCropSource && (
                <ImageCropEditor
                  source={{
                    blob: activeCropSource.blob,
                    url: !activeCropSource.blob ? (activeCropSource.previewUrl || activeCropSource.src) : '',
                    fileName: activeCropSource.fileName || 'product-photo',
                  }}
                  onApply={handleApplyCrop}
                  onCancel={() => setCropTarget(null)}
                />
              )}
            </div>

            {/* Color Options & Per-Color Photo Upload Section */}
            <div className="field full admin-subcard">
              <div className="admin-subcard-head">
                <strong>Color Options &amp; Color Photos ({colorOptions.length})</strong>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    className="smallbtn"
                    style={{ flex: 'none', padding: '5px 10px' }}
                    onClick={() => setColorOptions(buildInitialColorOptions({ colorOptions: DEFAULT_PRODUCT_COLORS }))}
                  >
                    Default Colors
                  </button>
                  <button
                    type="button"
                    className="smallbtn"
                    style={{ flex: 'none', padding: '5px 10px' }}
                    onClick={() => setColorOptions([])}
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <p style={{ margin: '0 0 10px', fontSize: '12px', color: 'var(--muted)' }}>
                Select or add colors below, then upload the exact product photo for each color. Clicking a color on the store switches to that color&apos;s uploaded image.
              </p>

              <div className="color-preset-grid">
                {PRESET_COLOR_PALETTE.map((preset) => {
                  const isSelected = colorOptions.some(
                    (c) => c.name.toLowerCase() === preset.name.toLowerCase()
                  )
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      className={`color-preset-chip ${isSelected ? 'active' : ''}`}
                      onClick={() => togglePresetColor(preset)}
                    >
                      <span className="color-dot" style={{ backgroundColor: preset.value }} />
                      <span>{preset.name}</span>
                    </button>
                  )
                })}
              </div>

              <div className="custom-color-adder">
                <input
                  type="color"
                  value={newColorHex}
                  onChange={(e) => setNewColorHex(e.target.value)}
                  aria-label="Pick custom color"
                  className="color-hex-picker"
                />
                <input
                  value={newColorName}
                  onChange={(e) => {
                    setNewColorName(e.target.value)
                    if (errors.color) setErrors((prev) => ({ ...prev, color: '' }))
                  }}
                  placeholder="Custom color name (e.g. Lavender Glow)"
                  style={{ flex: 1 }}
                />
                <button type="button" className="btn soft" style={{ padding: '10px 14px', fontSize: '12px' }} onClick={handleAddCustomColor}>
                  + Add Color
                </button>
              </div>
              {errors.color && <span className="field-error-text">{errors.color}</span>}

              {colorOptions.length > 0 ? (
                <div className="color-media-list">
                  {colorOptions.map((c, colorIdx) => {
                    const colorMedia = c._media || []
                    const isCroppingThisColor = cropTarget?.scope === 'color' && cropTarget.colorIdx === colorIdx
                    return (
                      <div key={c.name} className="color-media-row">
                        <div className="color-media-row-head">
                          <div className="color-media-title">
                            <span className="color-dot" style={{ backgroundColor: c.value }} />
                            <strong>{c.name}</strong>
                            <span className="color-photo-count">
                              {colorMedia.length > 0
                                ? `${colorMedia.length} photo${colorMedia.length > 1 ? 's' : ''}`
                                : 'Uses default photo'}
                            </span>
                          </div>
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            <label className="smallbtn primary upload-trigger" style={{ flex: 'none', padding: '6px 10px' }}>
                              + Upload Photo
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={(e) => handleUploadColorPhotos(colorIdx, e)}
                                style={{ display: 'none' }}
                              />
                            </label>
                            <button
                              type="button"
                              className="smallbtn"
                              style={{ flex: 'none', padding: '6px 10px' }}
                              onClick={() => handleRemoveColor(c.name)}
                              aria-label={`Remove ${c.name}`}
                            >
                              ×
                            </button>
                          </div>
                        </div>

                        <div className="url-add-row" style={{ marginTop: '8px' }}>
                          <input
                            value={colorUrlDrafts[colorIdx] || ''}
                            onChange={(e) => setColorUrlDrafts((prev) => ({ ...prev, [colorIdx]: e.target.value }))}
                            placeholder={`Paste image URL for ${c.name} (optional)`}
                            style={{ padding: '8px 10px', fontSize: '12px' }}
                          />
                          <button
                            type="button"
                            className="smallbtn"
                            style={{ flex: 'none', padding: '8px 12px' }}
                            onClick={() => handleAddColorPhotoUrl(colorIdx)}
                          >
                            Add URL
                          </button>
                        </div>

                        {colorMedia.length > 0 && (
                          <div className="color-thumb-strip">
                            {colorMedia.map((m, photoIdx) => (
                              <div key={m.id || photoIdx} className="color-thumb-item">
                                <img src={m.previewUrl || m.src} alt={`${c.name} ${photoIdx + 1}`} />
                                <div className="color-thumb-actions">
                                  <button
                                    type="button"
                                    className="smallbtn"
                                    onClick={() => setCropTarget({ scope: 'color', colorIdx, photoIdx })}
                                  >
                                    Crop
                                  </button>
                                  <button
                                    type="button"
                                    className="smallbtn"
                                    onClick={() => handleRemoveColorPhoto(colorIdx, photoIdx)}
                                  >
                                    ×
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {isCroppingThisColor && activeCropSource && (
                          <ImageCropEditor
                            source={{
                              blob: activeCropSource.blob,
                              url: !activeCropSource.blob ? (activeCropSource.previewUrl || activeCropSource.src) : '',
                              fileName: activeCropSource.fileName || `${c.name}-photo`,
                            }}
                            onApply={handleApplyCrop}
                            onCancel={() => setCropTarget(null)}
                          />
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p style={{ margin: '10px 0 0', fontSize: '12px', color: 'var(--muted)' }}>
                  No color variants selected (color selector will be hidden on product page).
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="prod-stock">Stock Status</label>
              <select id="prod-stock" value={stock} onChange={(e) => setStock(e.target.value)}>
                {STOCK_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div className="field" style={{ justifyContent: 'center' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '20px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={custom}
                  onChange={(e) => setCustom(e.target.checked)}
                />
                Customisable product
              </label>
            </div>

            <div className="field full">
              <label htmlFor="prod-desc">Description *</label>
              <textarea
                id="prod-desc"
                value={desc}
                className={errors.desc ? 'input-error' : ''}
                onChange={(e) => {
                  setDesc(e.target.value)
                  if (errors.desc) setErrors((prev) => ({ ...prev, desc: '' }))
                }}
                placeholder="Describe this product..."
              />
              {errors.desc && <span className="field-error-text">{errors.desc}</span>}
            </div>

            <div className="field full">
              <label htmlFor="prod-features">Highlights / Features (one per line, optional)</label>
              <textarea
                id="prod-features"
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                placeholder={'Warm LED lighting\nCustom photo engraving\nUSB rechargeable'}
                style={{ minHeight: '78px' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '18px' }}>
            <button type="button" className="btn soft" style={{ flex: 1 }} onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn primary" style={{ flex: 2 }}>
              {product ? 'Save Product Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  )
}

export default ProductForm
