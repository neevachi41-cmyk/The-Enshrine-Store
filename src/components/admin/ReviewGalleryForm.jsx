import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import ImageCropEditor from './ImageCropEditor'

const MAX_VIDEO_BYTES = 100 * 1024 * 1024 // 100 MB
const MAX_IMAGE_BYTES = 20 * 1024 * 1024 // 20 MB

function formatBytes(bytes) {
  if (!bytes) return ''
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function ReviewGalleryForm({ item, products, openCropInitially = false, onSave, onCancel }) {
  const tempUrlsRef = useRef([])

  const [mediaType, setMediaType] = useState(item?.mediaType || 'image')
  const [src, setSrc] = useState(item?.src || '')
  const [blob, setBlob] = useState(item?.blob || null)
  const [previewUrl, setPreviewUrl] = useState(item?.previewUrl || item?.src || '')
  const [fileName, setFileName] = useState(item?.fileName || '')
  const [description, setDescription] = useState(item?.description || '')
  const [customerName, setCustomerName] = useState(item?.customerName || '')
  const [productName, setProductName] = useState(item?.productName || '')
  const [rating, setRating] = useState(item?.rating || 5)
  const [showCropper, setShowCropper] = useState(Boolean(openCropInitially && (item?.mediaType || 'image') === 'image'))
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
      for (const url of tempUrlsRef.current) {
        if (url && url.startsWith('blob:') && url !== item?.previewUrl) {
          URL.revokeObjectURL(url)
        }
      }
    }
  }, [item?.previewUrl])

  const trackTempUrl = (url) => {
    if (url && url.startsWith('blob:')) {
      tempUrlsRef.current.push(url)
    }
    return url
  }

  const handleMediaTypeChange = (nextType) => {
    if (nextType === mediaType) return
    setMediaType(nextType)
    setShowCropper(false)
    if (item && nextType === item.mediaType) {
      setSrc(item.src || '')
      setBlob(item.blob || null)
      setPreviewUrl(item.previewUrl || item.src || '')
      setFileName(item.fileName || '')
    } else {
      setSrc('')
      setBlob(null)
      setPreviewUrl('')
      setFileName('')
    }
    setErrors((prev) => ({ ...prev, media: '' }))
  }

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, media: 'Please upload a valid image file (PNG, JPG, WebP, GIF).' }))
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setErrors((prev) => ({ ...prev, media: 'Image file must be 20 MB or smaller.' }))
      return
    }

    const url = trackTempUrl(URL.createObjectURL(file))
    setMediaType('image')
    setBlob(file)
    setSrc('')
    setPreviewUrl(url)
    setFileName(file.name)
    setErrors((prev) => ({ ...prev, media: '' }))
    setShowCropper(true)
  }

  const handleVideoFileChange = (file) => {
    if (!file) return
    if (!file.type.startsWith('video/')) {
      setErrors((prev) => ({ ...prev, media: 'Please upload a valid video file (MP4, WebM, MOV).' }))
      return
    }
    if (file.size > MAX_VIDEO_BYTES) {
      setErrors((prev) => ({ ...prev, media: 'Video file must be 100 MB or smaller.' }))
      return
    }

    const url = trackTempUrl(URL.createObjectURL(file))
    setMediaType('video')
    setBlob(file)
    setSrc('')
    setPreviewUrl(url)
    setFileName(file.name)
    setErrors((prev) => ({ ...prev, media: '' }))
  }

  const handleUrlInputChange = (value) => {
    setSrc(value)
    setBlob(null)
    setPreviewUrl(value)
    setFileName('')
    if (value.trim()) {
      setErrors((prev) => ({ ...prev, media: '' }))
    }
  }

  const handleApplyCrop = ({ blob: croppedBlob, previewUrl: croppedUrl, fileName: editedName }) => {
    trackTempUrl(croppedUrl)
    setBlob(croppedBlob)
    setSrc('')
    setPreviewUrl(croppedUrl)
    setFileName(editedName || fileName)
    setShowCropper(false)
    setErrors((prev) => ({ ...prev, media: '' }))
  }

  const validate = () => {
    const nextErrors = {}
    const hasMedia = mediaType === 'image'
      ? Boolean(blob || previewUrl.trim() || src.trim())
      : Boolean(blob || previewUrl.trim() || src.trim())

    if (!hasMedia) {
      nextErrors.media = mediaType === 'image'
        ? 'Please upload an image or enter an image URL.'
        : 'Please upload a video file or enter a video URL.'
    }

    if (!description.trim()) {
      nextErrors.description = 'Please enter a short description for this customer review.'
    } else if (description.trim().length > 220) {
      nextErrors.description = 'Short description must be 220 characters or fewer.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    onSave({
      id: item?.id || `rev-${Date.now()}`,
      mediaType,
      src: blob ? '' : src.trim() || previewUrl.trim(),
      blob: blob || undefined,
      mimeType: blob?.type || item?.mimeType,
      fileName: fileName || item?.fileName || '',
      previewUrl,
      description: description.trim(),
      customerName: customerName.trim(),
      productName: productName.trim(),
      rating: Number(rating) || 5,
      createdAt: item?.createdAt || Date.now(),
    })
  }

  const activePreview = previewUrl || src

  return createPortal(
    <div
      className="modal show admin-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-gallery-form-title"
      onClick={onCancel}
    >
      <div className="modal-box review-form-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2 id="review-gallery-form-title" style={{ fontFamily: '"Playfair Display", serif', fontWeight: 600, fontSize: '28px', margin: 0 }}>
            {item ? 'Edit Review Media' : 'Add Review Media'}
          </h2>
          <button type="button" className="close" onClick={onCancel} aria-label="Close">×</button>
        </div>

        <form onSubmit={handleSubmit} className="review-admin-form" noValidate>
          <div className="field full" style={{ marginTop: '14px' }}>
            <label>Media Type</label>
            <div className="media-type-switch">
              <button
                type="button"
                className={`media-type-btn ${mediaType === 'image' ? 'active' : ''}`}
                onClick={() => handleMediaTypeChange('image')}
              >
                Image
              </button>
              <button
                type="button"
                className={`media-type-btn ${mediaType === 'video' ? 'active' : ''}`}
                onClick={() => handleMediaTypeChange('video')}
              >
                Video
              </button>
            </div>
          </div>

          {mediaType === 'image' ? (
            <div className="field full">
              <label>Upload Image or Choose URL</label>
              <div className="upload-row">
                <label className="btn soft upload-trigger">
                  Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    style={{ display: 'none' }}
                  />
                </label>
                {activePreview && !showCropper && (
                  <button
                    type="button"
                    className="btn primary"
                    onClick={() => setShowCropper(true)}
                  >
                    Edit & Crop Image
                  </button>
                )}
              </div>

              <input
                type="text"
                value={blob ? '' : src}
                onChange={(e) => handleUrlInputChange(e.target.value)}
                placeholder={blob ? `Uploaded image: ${fileName || 'Edited image ready'}` : 'Or paste image path e.g. /assets/Engraved Couple Moon Lamp.png'}
                style={{ marginTop: '8px' }}
              />

              {errors.media && <span className="field-error-text">{errors.media}</span>}

              {showCropper && activePreview && (
                <ImageCropEditor
                  source={{ blob, url: !blob ? activePreview : '', fileName }}
                  onApply={handleApplyCrop}
                  onCancel={() => setShowCropper(false)}
                />
              )}

              {!showCropper && activePreview && (
                <div className="admin-media-preview">
                  <img src={activePreview} alt="Review preview" />
                  <div className="admin-media-meta">
                    <span>{fileName || activePreview}</span>
                    {blob instanceof Blob && <span>{formatBytes(blob.size)}</span>}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="field full">
              <label>Upload Video</label>
              <label
                className={`video-dropzone ${errors.media ? 'has-error' : ''}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  const dropped = e.dataTransfer.files?.[0]
                  if (dropped) handleVideoFileChange(dropped)
                }}
              >
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,video/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    e.target.value = ''
                    if (file) handleVideoFileChange(file)
                  }}
                  style={{ display: 'none' }}
                />
                <strong>Click or drag a video here to upload</strong>
                <span>Supports MP4, WebM, MOV (up to 100 MB)</span>
              </label>

              <input
                type="text"
                value={blob ? '' : src}
                onChange={(e) => handleUrlInputChange(e.target.value)}
                placeholder={blob ? `Uploaded video: ${fileName || 'video ready'}` : 'Or paste a direct video URL (.mp4 / .webm)'}
                style={{ marginTop: '8px' }}
              />

              {errors.media && <span className="field-error-text">{errors.media}</span>}

              {activePreview && (
                <div className="admin-media-preview">
                  <video src={activePreview} controls playsInline preload="metadata" />
                  <div className="admin-media-meta">
                    <span>{fileName || activePreview}</span>
                    {blob instanceof Blob && <span>{formatBytes(blob.size)}</span>}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="form-grid" style={{ marginTop: '6px' }}>
            <div className="field full">
              <label htmlFor="review-short-desc">
                Short Description * <span style={{ fontWeight: 400, color: 'var(--muted)' }}>({description.length}/220)</span>
              </label>
              <textarea
                id="review-short-desc"
                value={description}
                maxLength={220}
                className={errors.description ? 'input-error' : ''}
                onChange={(e) => {
                  setDescription(e.target.value)
                  if (e.target.value.trim()) {
                    setErrors((prev) => ({ ...prev, description: '' }))
                  }
                }}
                placeholder="Write a short customer review caption or highlight..."
                style={{ minHeight: '82px' }}
              />
              {errors.description && <span className="field-error-text">{errors.description}</span>}
            </div>

            <div className="field">
              <label htmlFor="review-customer-name">Customer Name</label>
              <input
                id="review-customer-name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Aarav & Meera"
              />
            </div>

            <div className="field">
              <label htmlFor="review-product-name">Product</label>
              <input
                id="review-product-name"
                list="enshrine-product-names"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g. Engraved Couple Moon Lamp"
              />
              <datalist id="enshrine-product-names">
                {products.map((p) => (
                  <option key={p.id} value={p.name} />
                ))}
              </datalist>
            </div>

            <div className="field full">
              <label>Rating</label>
              <div className="rating-picker">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`rating-star-btn ${star <= rating ? 'active' : ''}`}
                    onClick={() => setRating(star)}
                    aria-label={`${star} star${star > 1 ? 's' : ''}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '18px' }}>
            <button type="button" className="btn soft" style={{ flex: 1 }} onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn primary" style={{ flex: 2 }}>
              {item ? 'Save Changes' : 'Add to Gallery'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  )
}

export default ReviewGalleryForm
