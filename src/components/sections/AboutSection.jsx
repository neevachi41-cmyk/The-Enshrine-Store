import { useState } from 'react'

function AboutSection({ reviewGallery = [] }) {
  const [mediaFilter, setMediaFilter] = useState('all')
  const [lightboxItem, setLightboxItem] = useState(null)

  const imageCount = reviewGallery.filter((item) => item.mediaType !== 'video').length
  const videoCount = reviewGallery.filter((item) => item.mediaType === 'video').length

  const visibleItems = mediaFilter === 'all'
    ? reviewGallery
    : reviewGallery.filter((item) =>
        mediaFilter === 'videos' ? item.mediaType === 'video' : item.mediaType !== 'video'
      )

  const currentIndex = lightboxItem
    ? visibleItems.findIndex((item) => item.id === lightboxItem.id)
    : -1

  const showSibling = (delta) => {
    if (visibleItems.length === 0 || currentIndex === -1) return
    const nextIdx = (currentIndex + delta + visibleItems.length) % visibleItems.length
    setLightboxItem(visibleItems[nextIdx])
  }

  return (
    <section className="review-gallery-section" id="about">
      <div className="review-gallery-head">
        <div>
          <span className="eyebrow">CUSTOMER REVIEWS</span>
          <h3>real spaces. real glow.</h3>
          <p>
            Photos and videos shared by people brightening their desks, bedrooms, and special moments with Enshrine.
          </p>
        </div>

        <div className="review-gallery-tabs" role="tablist" aria-label="Filter customer review media">
          <button
            type="button"
            role="tab"
            aria-selected={mediaFilter === 'all'}
            className={`review-tab-btn ${mediaFilter === 'all' ? 'active' : ''}`}
            onClick={() => setMediaFilter('all')}
          >
            All ({reviewGallery.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mediaFilter === 'images'}
            className={`review-tab-btn ${mediaFilter === 'images' ? 'active' : ''}`}
            onClick={() => setMediaFilter('images')}
          >
            Images ({imageCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mediaFilter === 'videos'}
            className={`review-tab-btn ${mediaFilter === 'videos' ? 'active' : ''}`}
            onClick={() => setMediaFilter('videos')}
          >
            Videos ({videoCount})
          </button>
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="review-gallery-empty">
          {mediaFilter === 'videos'
            ? 'No customer review videos uploaded yet. Admins can upload videos anytime from the Admin panel.'
            : mediaFilter === 'images'
              ? 'No customer review photos available yet.'
              : 'No customer reviews in the gallery yet.'}
        </div>
      ) : (
        <div className="review-gallery-grid">
          {visibleItems.map((item) => {
            const mediaSrc = item.previewUrl || item.src
            const isVideo = item.mediaType === 'video'
            return (
              <article key={item.id} className="review-gallery-card">
                <div className="review-gallery-media">
                  <span className={`review-media-pill ${isVideo ? 'video' : 'image'}`}>
                    {isVideo ? '▶ Video' : 'Photo'}
                  </span>

                  {isVideo ? (
                    <>
                      <video
                        src={mediaSrc}
                        controls
                        playsInline
                        preload="metadata"
                      />
                      <button
                        type="button"
                        className="review-expand-btn"
                        onClick={() => setLightboxItem(item)}
                        aria-label="Expand video review"
                        title="Expand"
                      >
                        ⤢
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="review-image-trigger"
                      onClick={() => setLightboxItem(item)}
                      aria-label={`View customer review photo: ${item.description || item.productName || 'Review'}`}
                    >
                      <img
                        src={mediaSrc}
                        alt={item.description || item.productName || 'Customer review'}
                        loading="lazy"
                      />
                    </button>
                  )}
                </div>

                <div className="review-gallery-body">
                  {item.rating ? (
                    <div className="review-gallery-stars" aria-label={`${item.rating} out of 5 stars`}>
                      {'★'.repeat(item.rating)}{'☆'.repeat(Math.max(0, 5 - item.rating))}
                    </div>
                  ) : null}
                  <p className="review-gallery-desc">{item.description}</p>
                  {(item.customerName || item.productName) && (
                    <div className="review-gallery-meta">
                      {item.customerName && <strong>{item.customerName}</strong>}
                      {item.productName && <span>{item.productName}</span>}
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      {lightboxItem && (
        <div
          className="modal show"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
        >
          <div className="modal-box review-lightbox-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head" style={{ marginBottom: '14px' }}>
              <div>
                <span className="eyebrow">{lightboxItem.mediaType === 'video' ? 'CUSTOMER VIDEO' : 'CUSTOMER PHOTO'}</span>
                {lightboxItem.productName && (
                  <h3 style={{ margin: '4px 0 0', fontFamily: '"Playfair Display", serif', fontSize: '22px' }}>
                    {lightboxItem.productName}
                  </h3>
                )}
              </div>
              <button type="button" className="close" onClick={() => setLightboxItem(null)} aria-label="Close">×</button>
            </div>

            <div className="review-lightbox-media">
              {lightboxItem.mediaType === 'video' ? (
                <video
                  src={lightboxItem.previewUrl || lightboxItem.src}
                  controls
                  autoPlay
                  playsInline
                />
              ) : (
                <img
                  src={lightboxItem.previewUrl || lightboxItem.src}
                  alt={lightboxItem.description || 'Customer review'}
                />
              )}
            </div>

            <p className="review-lightbox-desc">{lightboxItem.description}</p>

            <div className="review-lightbox-foot">
              <div className="review-gallery-meta">
                {lightboxItem.customerName && <strong>— {lightboxItem.customerName}</strong>}
                {lightboxItem.rating ? (
                  <span className="review-gallery-stars">{'★'.repeat(lightboxItem.rating)}</span>
                ) : null}
              </div>

              {visibleItems.length > 1 && (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" className="smallbtn" onClick={() => showSibling(-1)}>‹ Prev</button>
                  <button type="button" className="smallbtn" onClick={() => showSibling(1)}>Next ›</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default AboutSection
