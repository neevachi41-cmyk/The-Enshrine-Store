import { DEMO_PRODUCTS } from '../data'
import { openEnshrineDb, STORES } from './db'

const STORE_NAME = STORES.PRODUCTS
const INIT_FLAG_KEY = 'enshrineProductsInit'
const LEGACY_LS_KEY = 'fizzProducts'

export const DEFAULT_PRODUCT_COLORS = [
  { name: 'White', value: '#FFFFFF' },
  { name: 'Red', value: '#FF0000' },
  { name: 'Blue', value: '#0000FF' },
  { name: 'Green', value: '#008000' },
  { name: 'Yellow', value: '#FFFF00' },
  { name: 'Orange', value: '#FFA500' },
  { name: 'Purple', value: '#800080' },
  { name: 'Gray', value: '#808080' },
  { name: 'Silver', value: '#C0C0C0' },
]

export function parsePriceNumber(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  const numeric = Number(String(value || '').replace(/[^0-9.]/g, ''))
  return Number.isFinite(numeric) ? numeric : 0
}

export function formatRupeePrice(value) {
  const num = parsePriceNumber(value)
  if (!num && String(value || '').trim() === '') return ''
  if (!num) return String(value || '')
  return `₹${Math.round(num).toLocaleString('en-IN')}`
}

export function getProductColors(product) {
  if (Array.isArray(product?.colorOptions)) {
    return product.colorOptions
  }
  return DEFAULT_PRODUCT_COLORS
}

export function getProductImages(product) {
  if (Array.isArray(product?.images) && product.images.length > 0) {
    return product.images.filter(Boolean)
  }
  if (product?.img) return [product.img]
  const firstColorWithImg = getProductColors(product).find(
    (c) => (Array.isArray(c?.images) && c.images.length > 0) || c?.img
  )
  if (firstColorWithImg) {
    return Array.isArray(firstColorWithImg.images) && firstColorWithImg.images.length > 0
      ? firstColorWithImg.images.filter(Boolean)
      : [firstColorWithImg.img]
  }
  return []
}

export function getColorImages(colorOption, fallbackImages = []) {
  if (Array.isArray(colorOption?.images) && colorOption.images.length > 0) {
    return colorOption.images.filter(Boolean)
  }
  if (colorOption?.img) {
    return [colorOption.img]
  }
  return fallbackImages
}

function normalizeMediaEntries(mediaList, fallbackUrls = [], idPrefix = 'pm') {
  if (Array.isArray(mediaList) && mediaList.length > 0) {
    return mediaList
      .filter((entry) => entry && (entry.blob instanceof Blob || (typeof entry.src === 'string' && entry.src.trim())))
      .map((entry, idx) => {
        const hasBlob = entry.blob instanceof Blob
        return {
          id: entry.id || `${idPrefix}-${idx}-${Date.now()}`,
          src: hasBlob ? '' : entry.src.trim(),
          blob: hasBlob ? entry.blob : undefined,
          mimeType: entry.mimeType || (hasBlob ? entry.blob.type : undefined),
          fileName: entry.fileName || '',
        }
      })
  }

  return fallbackUrls
    .filter((u) => typeof u === 'string' && u.trim() && !u.startsWith('blob:'))
    .map((u, idx) => ({
      id: `${idPrefix}-${idx}`,
      src: u.trim(),
    }))
}

function hydrateMediaList(mediaList) {
  return mediaList.map((entry) => {
    const previewUrl = entry.blob instanceof Blob
      ? URL.createObjectURL(entry.blob)
      : (entry.src || '')
    return {
      ...entry,
      previewUrl,
    }
  })
}

function normalizeColorOptions(colorOptions) {
  if (!Array.isArray(colorOptions)) return undefined
  return colorOptions.map((c, idx) => {
    const fallbackUrls = Array.isArray(c?.images) && c.images.length > 0
      ? c.images
      : (c?.img ? [c.img] : [])
    const media = normalizeMediaEntries(c?._media, fallbackUrls, `cm-${idx}`)
    const firstStatic = media.find((m) => m.src)?.src || ''
    return {
      name: String(c?.name || '').trim() || `Color ${idx + 1}`,
      value: c?.value || '#FFFFFF',
      img: firstStatic || (c?.img && !c.img.startsWith('blob:') ? c.img : ''),
      images: media.filter((m) => m.src).map((m) => m.src),
      _media: media,
    }
  })
}

function hydrateColorOptions(colorOptions) {
  if (!Array.isArray(colorOptions)) return undefined
  return colorOptions.map((c, idx) => {
    const fallbackUrls = Array.isArray(c?.images) && c.images.length > 0
      ? c.images
      : (c?.img ? [c.img] : [])
    const media = normalizeMediaEntries(c?._media, fallbackUrls, `cm-${idx}`)
    const hydratedMedia = hydrateMediaList(media)
    const imageUrls = hydratedMedia.map((m) => m.previewUrl).filter(Boolean)
    return {
      ...c,
      _media: hydratedMedia,
      images: imageUrls,
      img: imageUrls[0] || '',
    }
  })
}

function hydrateProduct(record) {
  const fallbackUrls = Array.isArray(record.images) && record.images.length > 0
    ? record.images
    : (record.img ? [record.img] : [])
  const mediaList = normalizeMediaEntries(record._media, fallbackUrls, 'pm')
  const hydratedMedia = hydrateMediaList(mediaList)
  const hydratedColors = hydrateColorOptions(record.colorOptions)

  const imageUrls = hydratedMedia.map((m) => m.previewUrl).filter(Boolean)
  const firstColorImage = hydratedColors?.find((c) => c.img)?.img || ''
  const primaryImg = imageUrls[0]
    || firstColorImage
    || (record.img && !record.img.startsWith('blob:') ? record.img : '/assets/Cozy Glow Figure Lamp.png')

  return {
    ...record,
    _media: hydratedMedia,
    images: imageUrls.length > 0 ? imageUrls : [primaryImg],
    img: primaryImg,
    colorOptions: hydratedColors,
    stock: record.stock || 'In Stock - Ready to Ship',
  }
}

function revokeUrlList(urls = []) {
  for (const url of urls) {
    if (typeof url === 'string' && url.startsWith('blob:')) {
      URL.revokeObjectURL(url)
    }
  }
}

export function revokeProductUrls(products = []) {
  for (const product of products) {
    if (!product) continue
    if (Array.isArray(product._media)) {
      revokeUrlList(product._media.map((m) => m?.previewUrl))
    }
    revokeUrlList(product.images)
    revokeUrlList([product.img])

    if (Array.isArray(product.colorOptions)) {
      for (const c of product.colorOptions) {
        if (!c) continue
        if (Array.isArray(c._media)) {
          revokeUrlList(c._media.map((m) => m?.previewUrl))
        }
        revokeUrlList(c.images)
        revokeUrlList([c.img])
      }
    }
  }
}

export async function loadProducts() {
  try {
    const db = await openEnshrineDb()
    const records = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const store = tx.objectStore(STORE_NAME)
      const req = store.getAll()
      req.onsuccess = () => resolve(req.result || [])
      req.onerror = () => reject(req.error)
      tx.oncomplete = () => db.close()
    })

    const hasInitialized = localStorage.getItem(INIT_FLAG_KEY) === '1'
    if (records.length === 0 && !hasInitialized) {
      let initial = DEMO_PRODUCTS
      try {
        const legacy = localStorage.getItem(LEGACY_LS_KEY)
        if (legacy) {
          const parsed = JSON.parse(legacy)
          if (Array.isArray(parsed) && parsed.length > 0) {
            initial = parsed
          }
        }
      } catch {
        // ignore invalid legacy JSON
      }
      return saveProductsToDb(initial)
    }

    return records
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(hydrateProduct)
  } catch (err) {
    console.warn('Falling back to default products:', err)
    return DEMO_PRODUCTS.map((p, idx) => hydrateProduct({ ...p, order: idx }))
  }
}

export async function saveProductsToDb(products) {
  const normalized = products.map((product, index) => {
    const fallbackUrls = Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : (product.img ? [product.img] : [])
    const media = normalizeMediaEntries(product._media, fallbackUrls, 'pm')
    const firstStatic = media.find((m) => m.src)?.src || ''
    const normalizedColors = normalizeColorOptions(product.colorOptions)

    return {
      id: product.id || `p-${Date.now()}-${index}`,
      cat: product.cat || 'Lamps',
      sub: product.sub || 'Custom',
      name: product.name || 'Untitled Product',
      desc: product.desc || '',
      price: product.price || '₹0',
      originalPrice: product.originalPrice || '',
      discount: product.discount || '',
      img: firstStatic || (product.img && !product.img.startsWith('blob:') ? product.img : ''),
      images: media.filter((m) => m.src).map((m) => m.src),
      _media: media,
      colorOptions: normalizedColors,
      stock: product.stock || 'In Stock - Ready to Ship',
      features: Array.isArray(product.features) ? product.features : undefined,
      custom: Boolean(product.custom),
      order: index,
      updatedAt: Date.now(),
    }
  })

  const db = await openEnshrineDb()
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    store.clear()
    for (const record of normalized) {
      store.put(record)
    }
    tx.oncomplete = () => {
      db.close()
      resolve()
    }
    tx.onerror = () => {
      db.close()
      reject(tx.error || new Error('Failed to save products.'))
    }
  })

  localStorage.setItem(INIT_FLAG_KEY, '1')
  return normalized.map(hydrateProduct)
}

export async function resetProductsToDemo() {
  localStorage.removeItem(INIT_FLAG_KEY)
  localStorage.removeItem(LEGACY_LS_KEY)
  return saveProductsToDb(DEMO_PRODUCTS)
}
