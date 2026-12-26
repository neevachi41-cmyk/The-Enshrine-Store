import { useState, useEffect } from 'react'
import { getProductColors, getProductImages, getColorImages, parsePriceNumber } from '../utils/productStorage'

function ProductDetailPage({ product, onClose, onAddToCart, onBuyNow }) {
  const colorOptions = getProductColors(product)
  const productImages = getProductImages(product)

  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedColor, setSelectedColor] = useState(colorOptions[0]?.name || 'Standard')

  useEffect(() => {
    const nextColors = getProductColors(product)
    setQuantity(1)
    setSelectedImage(0)
    setSelectedColor(nextColors[0]?.name || 'Standard')
  }, [product?.id])

  if (!product) return null

  const activeColorOption = colorOptions.find((c) => c.name === selectedColor)
  const displayedImages = getColorImages(activeColorOption, productImages)
  const activeImageSrc = displayedImages[selectedImage] || displayedImages[0] || product.img

  const handleSelectColor = (colorName) => {
    setSelectedColor(colorName)
    setSelectedImage(0)
  }

  const increaseQuantity = () => setQuantity((prev) => prev + 1)
  const decreaseQuantity = () => setQuantity((prev) => Math.max(1, prev - 1))

  const origNum = parsePriceNumber(product.originalPrice)
  const currNum = parsePriceNumber(product.price)
  const savings = origNum > currNum && currNum > 0 ? origNum - currNum : 0
  const stockText = product.stock || 'In Stock - Ready to Ship'

  return (
    <div className="product-detail-page">
      <button className="back-button" onClick={onClose}>
        &larr; Back to Products
      </button>

      <div className="product-detail-container">
        {/* Left Side - Image Gallery */}
        <div className="product-gallery">
          <div className="main-image-wrapper">
            {product.discount && (
              <div className="discount-badge">-{product.discount} OFF</div>
            )}
            <img
              src={activeImageSrc}
              alt={`${product.name}${selectedColor && colorOptions.length > 0 ? ` (${selectedColor})` : ''}`}
              className="main-image"
              loading="eager"
            />
          </div>

          {displayedImages.length > 1 && (
            <div className="thumbnail-gallery">
              {displayedImages.map((img, index) => (
                <img
                  key={`${selectedColor}-${index}`}
                  src={img}
                  alt={`${product.name} ${index + 1}`}
                  className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                  onClick={() => setSelectedImage(index)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right Side - Product Info */}
        <div className="product-info">
          <div className="product-category">{product.cat} &amp; {product.sub}</div>
          <h1 className="product-title">{product.name}</h1>

          <div className="price-section">
            <span className="current-price">{product.price}</span>
            {product.originalPrice && (
              <>
                <span className="original-price">{product.originalPrice}</span>
                {savings > 0 && (
                  <span className="savings">Save ₹{savings.toLocaleString('en-IN')}</span>
                )}
              </>
            )}
          </div>

          <p className="product-description">{product.desc}</p>

          {product.features && product.features.length > 0 && (
            <div className="features-section">
              <h3>Why You&apos;ll Love It</h3>
              <ul className="features-list">
                {product.features.map((feature, index) => (
                  <li key={index}>{feature}</li>
                ))}
              </ul>
            </div>
          )}

          {colorOptions.length > 0 && (
            <div className="color-section">
              <label>Color: <span style={{ color: 'var(--p)', fontWeight: 700 }}>{selectedColor}</span></label>
              <div className="color-selector">
                {colorOptions.map((color) => (
                  <button
                    key={color.name}
                    className={`color-option ${selectedColor === color.name ? 'selected' : ''}`}
                    onClick={() => handleSelectColor(color.name)}
                    title={color.name}
                  >
                    <span className="color-swatch" style={{ backgroundColor: color.value }}></span>
                    <span className="color-name">{color.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="quantity-section">
            <label>Quantity</label>
            <div className="quantity-selector">
              <button onClick={decreaseQuantity} className="quantity-btn">-</button>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="quantity-input"
              />
              <button onClick={increaseQuantity} className="quantity-btn">+</button>
            </div>
          </div>

          <div className={`stock-status ${stockText.includes('Ready') ? 'in-stock' : 'made-to-order'}`}>
            {stockText}
          </div>

          <div className="action-buttons">
            <button
              className="btn add-to-cart"
              onClick={() => onAddToCart(product, quantity, selectedColor)}
            >
              Add to Cart
            </button>
            <button
              className="btn buy-now"
              onClick={() => onBuyNow(product, quantity, selectedColor)}
            >
              <img src="/assets/whatsapp-brands-solid-full.svg" alt="" className="btn-whatsapp-icon" />
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetailPage
