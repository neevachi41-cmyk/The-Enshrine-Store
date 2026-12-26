import { useState, useMemo } from 'react'
import { CATS } from '../data'
import AdminLogin from './admin/AdminLogin'
import AdminTable from './admin/AdminTable'
import ProductForm from './admin/ProductForm'
import ReviewGalleryManager from './admin/ReviewGalleryManager'

function AdminPanel({
  products,
  reviewGallery,
  isAdmin,
  onLogin,
  onLogout,
  onBack,
  onSaveProducts,
  onResetProducts,
  onSaveReviewGallery,
  onResetReviewGallery,
}) {
  const [activeTab, setActiveTab] = useState('products')
  const [editingProduct, setEditingProduct] = useState(null)
  const [showProductForm, setShowProductForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const discountedCount = useMemo(
    () => products.filter((p) => Boolean(p.discount)).length,
    [products]
  )
  const customCount = useMemo(
    () => products.filter((p) => Boolean(p.custom)).length,
    [products]
  )
  const reviewImageCount = useMemo(
    () => reviewGallery.filter((item) => item.mediaType !== 'video').length,
    [reviewGallery]
  )
  const reviewVideoCount = useMemo(
    () => reviewGallery.filter((item) => item.mediaType === 'video').length,
    [reviewGallery]
  )

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return products.filter((p) => {
      const matchesCat = categoryFilter === 'all' || p.cat === categoryFilter
      const matchesSearch = !q || `${p.name} ${p.sub} ${p.cat} ${p.price}`.toLowerCase().includes(q)
      return matchesCat && matchesSearch
    })
  }, [products, searchQuery, categoryFilter])

  const handleEdit = (product) => {
    setEditingProduct(product)
    setShowProductForm(true)
  }

  const handleSave = (formData) => {
    const updatedProducts = editingProduct
      ? products.map((p) => (p.id === editingProduct.id ? formData : p))
      : [formData, ...products]

    onSaveProducts(updatedProducts, editingProduct ? 'Product updated' : 'New product added')
    setEditingProduct(null)
    setShowProductForm(false)
  }

  const handleDelete = (id) => {
    if (confirm('Remove this product?')) {
      onSaveProducts(
        products.filter((p) => p.id !== id),
        'Product removed'
      )
    }
  }

  const handleNewProduct = () => {
    setEditingProduct(null)
    setShowProductForm(true)
  }

  if (!isAdmin) {
    return (
      <section className="admin-panel show admin-glass-bg">
        <div className="admin-orb orb-1" aria-hidden="true" />
        <div className="admin-orb orb-2" aria-hidden="true" />
        <div className="admin-orb orb-3" aria-hidden="true" />
        <div className="admin-wrap">
          <AdminLogin onLogin={onLogin} />
        </div>
      </section>
    )
  }

  return (
    <section className="admin-panel show admin-glass-bg">
      <div className="admin-orb orb-1" aria-hidden="true" />
      <div className="admin-orb orb-2" aria-hidden="true" />
      <div className="admin-orb orb-3" aria-hidden="true" />

      <div className="admin-wrap">
        {/* Frosted Glass Header */}
        <div className="admin-top glass-card">
          <div>
            <span className="admin-badge-pill">CONTROL ROOM</span>
            <h2 className="admin-hero-title">
              {activeTab === 'gallery' ? 'Customer Review Gallery' : 'Enshrine Studio'}
            </h2>
            <p className="admin-hero-sub">
              {activeTab === 'gallery'
                ? 'Upload customer review videos, edit & crop photos, and manage captions.'
                : 'Manage products, selling prices, OFF discounts, multiple photos, and color variants.'}
            </p>
          </div>
          <div className="admin-header-actions">
            <button className="btn glass-btn" onClick={onBack}>&larr; Storefront</button>
            <button className="btn glass-dark-btn" onClick={onLogout}>Logout</button>
          </div>
        </div>

        {/* Glass KPI Stat Cards */}
        <div className="admin-stats-grid">
          <div className="admin-stat-card glass-card">
            <span className="stat-label">Catalog Products</span>
            <strong className="stat-value">{products.length}</strong>
            <span className="stat-meta">{CATS.length} active categories</span>
          </div>
          <div className="admin-stat-card glass-card">
            <span className="stat-label">Active OFF Offers</span>
            <strong className="stat-value">{discountedCount}</strong>
            <span className="stat-meta">Products with sale badges</span>
          </div>
          <div className="admin-stat-card glass-card">
            <span className="stat-label">Review Media</span>
            <strong className="stat-value">{reviewGallery.length}</strong>
            <span className="stat-meta">{reviewImageCount} photos · {reviewVideoCount} videos</span>
          </div>
          <div className="admin-stat-card glass-card">
            <span className="stat-label">Customisable</span>
            <strong className="stat-value">{customCount}</strong>
            <span className="stat-meta">Personalised items</span>
          </div>
        </div>

        {/* Main Glass Workspace */}
        <div className="admin-workspace glass-card">
          <div className="admin-tabs" role="tablist" aria-label="Admin sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'products'}
              className={`admin-tab-btn ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => setActiveTab('products')}
            >
              Products ({products.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'gallery'}
              className={`admin-tab-btn ${activeTab === 'gallery' ? 'active' : ''}`}
              onClick={() => setActiveTab('gallery')}
            >
              Customer Review Gallery ({reviewGallery.length})
            </button>
          </div>

          {activeTab === 'gallery' ? (
            <ReviewGalleryManager
              items={reviewGallery}
              products={products}
              onSaveItems={onSaveReviewGallery}
              onResetItems={onResetReviewGallery}
            />
          ) : (
            <>
              <div className="admin-products-toolbar">
                <div className="admin-toolbar-filters">
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products, prices, sub-category..."
                    className="glass-input admin-search-input"
                  />
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="glass-input admin-cat-select"
                    aria-label="Filter by category"
                  >
                    <option value="all">All Categories</option>
                    {CATS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="admin-toolbar-actions">
                  <button className="btn primary glass-primary-btn" onClick={handleNewProduct}>
                    + Add Product
                  </button>
                  <button
                    className="btn glass-btn"
                    onClick={() => {
                      if (confirm('Reset products to the default demo catalog?')) {
                        onResetProducts()
                      }
                    }}
                  >
                    Reset Demo
                  </button>
                </div>
              </div>

              <AdminTable
                products={filteredProducts}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />

              {showProductForm && (
                <ProductForm
                  product={editingProduct}
                  categories={CATS}
                  onSave={handleSave}
                  onCancel={() => {
                    setShowProductForm(false)
                    setEditingProduct(null)
                  }}
                />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}

export default AdminPanel
