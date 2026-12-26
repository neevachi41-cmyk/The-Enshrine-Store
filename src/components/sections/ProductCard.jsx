import { getProductColors, getProductImages } from '../../utils/productStorage'

function ProductCard({ product, onCustomClick, onViewProduct, onProductClick }) {
  const images = getProductImages(product)
  const colors = getProductColors(product)
  const coverImage = images[0] || product.img

  return (
    <article className="product" onClick={() => onProductClick(product.id)} style={{ cursor: 'pointer' }}>
      <div className="pimg">
        {product.discount && (
          <span className="card-off-badge">-{product.discount} OFF</span>
        )}
        <img src={coverImage} alt={product.name} loading="lazy" />
      </div>
      <div className="pbody">
        <div className="tag">{product.sub}</div>
        <h3>{product.name}</h3>
        <p>{product.desc}</p>
        <div className="card-price-row">
          <span className="price">{product.price}</span>
          {product.originalPrice && (
            <span className="card-original-price">{product.originalPrice}</span>
          )}
        </div>
        {colors.length > 0 && (
          <div className="card-color-dots" aria-label="Available colors">
            {colors.slice(0, 5).map((color) => (
              <span
                key={color.name}
                className="color-dot"
                style={{ backgroundColor: color.value }}
                title={color.name}
              />
            ))}
            {colors.length > 5 && (
              <span className="card-color-more">+{colors.length - 5}</span>
            )}
          </div>
        )}
        <div className="card-actions">
          <button className="smallbtn" onClick={(e) => { e.stopPropagation(); onViewProduct(product.id) }}>View</button>
          <button
            className="smallbtn primary"
            onClick={(e) => { e.stopPropagation(); onCustomClick(product.name) }}
          >
            Order Now
          </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
