import { getProductColors, getProductImages } from '../../utils/productStorage'

function AdminTable({ products, onEdit, onDelete }) {
  if (products.length === 0) {
    return (
      <div className="empty glass-empty">
        No matching products found. Try clearing the search filter or click &ldquo;+ Add Product&rdquo;.
      </div>
    )
  }

  return (
    <div className="glass-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Photos</th>
            <th>Product</th>
            <th>Category</th>
            <th>Price &amp; OFF</th>
            <th>Colors</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => {
            const images = getProductImages(p)
            const colors = getProductColors(p)
            return (
              <tr key={p.id}>
                <td>
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    <img src={images[0] || p.img} alt={p.name} />
                    {images.length > 1 && (
                      <span className="table-count-pill">{images.length}</span>
                    )}
                  </div>
                </td>
                <td>
                  <b>{p.name}</b>
                  <br />
                  <span style={{ color: 'var(--muted)' }}>{p.sub}</span>
                </td>
                <td>{p.cat}</td>
                <td>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <b>{p.price}</b>
                    {p.originalPrice && (
                      <span style={{ textDecoration: 'line-through', color: 'var(--muted)', fontSize: '11px' }}>
                        {p.originalPrice}
                      </span>
                    )}
                    {p.discount && (
                      <span className="table-off-pill">-{p.discount} OFF</span>
                    )}
                  </div>
                </td>
                <td>
                  {colors.length > 0 ? (
                    <div
                      className="table-color-dots"
                      title={colors
                        .map((c) => `${c.name}${c.images?.length ? ` (${c.images.length} photo${c.images.length > 1 ? 's' : ''})` : ''}`)
                        .join(', ')}
                    >
                      {colors.slice(0, 6).map((c) => (
                        <span
                          key={c.name}
                          className={`color-dot ${c.images?.length ? 'has-photo' : ''}`}
                          style={{ backgroundColor: c.value }}
                        />
                      ))}
                      {colors.length > 6 && (
                        <span style={{ fontSize: '11px', color: 'var(--muted)' }}>+{colors.length - 6}</span>
                      )}
                    </div>
                  ) : (
                    <span style={{ color: 'var(--muted)' }}>None</span>
                  )}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button className="smallbtn" onClick={() => onEdit(p)}>Edit</button>
                    <button className="smallbtn" onClick={() => onDelete(p.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default AdminTable
