import CategoryFilter from './sections/CategoryFilter'
import CustomBanner from './sections/CustomBanner'
import ProductSection from './sections/ProductSection'
import AboutSection from './sections/AboutSection'

function Shop({ products, reviewGallery, categories, selectedCategory, onCategoryChange, onCustomClick, onProductClick, onViewProduct }) {
  const cats = selectedCategory === 'all' ? categories : [selectedCategory]

  return (
    <section className="section compact" id="shop">
      <div className="section-head">
        <div>
          <span className="eyebrow">THE DROP</span>
          <h2>things you'll want.</h2>
        </div>
      </div>
      <CategoryFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={onCategoryChange}
      />
      <CustomBanner onCustomClick={onCustomClick} />
      <div id="productSections">
        {cats.map(cat => (
          <ProductSection
            key={cat}
            category={cat}
            products={products}
            onCustomClick={onCustomClick}
            onProductClick={onProductClick}
            onViewProduct={onViewProduct}
          />
        ))}
      </div>
      <AboutSection reviewGallery={reviewGallery} />
    </section>
  )
}

export default Shop
