import { useState } from 'react'
import ReviewGalleryForm from './ReviewGalleryForm'

function ReviewGalleryManager({ items, products, onSaveItems, onResetItems }) {
  const [filterType, setFilterType] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [openCropInitially, setOpenCropInitially] = useState(false)

  const filteredItems = filterType === 'all'
    ? items
    : items.filter((item) => item.mediaType === filterType)

  const handleAddClick = () => {
    setEditingItem(null)
    setOpenCropInitially(false)
    setShowForm(true)
  }

  const handleEditClick = (item, openCrop = false) => {
    setEditingItem(item)
    setOpenCropInitially(openCrop)
    setShowForm(true)
  }

  const handleSaveForm = async (savedItem) => {
    const exists = items.some((it) => it.id === savedItem.id)
    const updated = exists
      ? items.map((it) => (it.id === savedItem.id ? savedItem : it))
      : [savedItem, ...items]

    await onSaveItems(updated, exists ? 'Review media updated' : 'Review media added')
    setShowForm(false)
    setEditingItem(null)
    setOpenCropInitially(false)
  }

  const handleDelete = async (id) => {
    if (!confirm('Remove this customer review item from the gallery?')) return
    await onSaveItems(
      items.filter((it) => it.id !== id),
      'Review item removed'
    )
  }

  const handleMove = async (index, direction) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= items.length) return
    const next = [...items]
    const [moved] = next.splice(index, 1)
    next.splice(targetIndex, 0, moved)
    await onSaveItems(next, 'Gallery order updated')
  }

  return (
    <div>
      <div className="gallery-admin-toolbar">
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button className="btn primary" onClick={handleAddClick}>
            + Add Image / Video
          </button>
          <button
            className="btn soft"
            onClick={() => {
              if (confirm('Reset the customer review gallery to default sample items?')) {
                onResetItems()
              }
            }}
          >
            Reset demo gallery
          </button>
        </div>

        <div className="gallery-filter-pills">
          <button
            type="button"
            className={`crop-pill ${filterType === 'all' ? 'active' : ''}`}
            onClick={() => setFilterType('all')}
          >
            All ({items.length})
          </button>
          <button
            type="button"
            className={`crop-pill ${filterType === 'image' ? 'active' : ''}`}
            onClick={() => setFilterType('image')}
          >
            Images ({items.filter((i) => i.mediaType === 'image').length})
          </button>
          <button
            type="button"
            className={`crop-pill ${filterType === 'video' ? 'active' : ''}`}
            onClick={() => setFilterType('video')}
          >
            Videos ({items.filter((i) => i.mediaType === 'video').length})
          </button>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="empty glass-empty">
          No {filterType === 'all' ? 'review items' : `${filterType}s`} in the gallery yet. Click &ldquo;+ Add Image / Video&rdquo; to upload one.
        </div>
      ) : (
        <div className="glass-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Preview</th>
                <th>Type</th>
                <th>Short Description & Details</th>
                <th>Order</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => {
                const realIndex = items.findIndex((x) => x.id === item.id)
                const mediaSrc = item.previewUrl || item.src
                return (
                  <tr key={item.id}>
                    <td>
                      {item.mediaType === 'video' ? (
                        <video
                          src={mediaSrc}
                          muted
                          preload="metadata"
                          style={{ width: '76px', height: '56px', objectFit: 'cover', borderRadius: '10px', background: '#1e162b' }}
                        />
                      ) : (
                        <img
                          src={mediaSrc}
                          alt={item.description || 'Customer review'}
                          style={{ width: '76px', height: '56px', objectFit: 'cover', borderRadius: '10px' }}
                        />
                      )}
                    </td>
                    <td>
                      <span className={`media-badge ${item.mediaType}`}>
                        {item.mediaType === 'video' ? 'Video' : 'Image'}
                      </span>
                    </td>
                    <td style={{ maxWidth: '380px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--ink)', marginBottom: '4px' }}>
                        {item.description}
                      </div>
                      <div style={{ color: 'var(--muted)', fontSize: '11px' }}>
                        {[item.customerName, item.productName, item.rating ? `${'★'.repeat(item.rating)}` : '']
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button
                          type="button"
                          className="smallbtn"
                          onClick={() => handleMove(realIndex, -1)}
                          disabled={realIndex === 0}
                          title="Move up"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="smallbtn"
                          onClick={() => handleMove(realIndex, 1)}
                          disabled={realIndex === items.length - 1}
                          title="Move down"
                        >
                          ↓
                        </button>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button type="button" className="smallbtn" onClick={() => handleEditClick(item, false)}>
                          Edit
                        </button>
                        {item.mediaType === 'image' && (
                          <button type="button" className="smallbtn primary" onClick={() => handleEditClick(item, true)}>
                            Crop / Edit
                          </button>
                        )}
                        <button type="button" className="smallbtn" onClick={() => handleDelete(item.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <ReviewGalleryForm
          item={editingItem}
          products={products}
          openCropInitially={openCropInitially}
          onSave={handleSaveForm}
          onCancel={() => {
            setShowForm(false)
            setEditingItem(null)
            setOpenCropInitially(false)
          }}
        />
      )}
    </div>
  )
}

export default ReviewGalleryManager
