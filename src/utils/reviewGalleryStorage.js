import { DEFAULT_REVIEW_GALLERY } from '../data'
import { openEnshrineDb, STORES } from './db'

const STORE_NAME = STORES.REVIEW_GALLERY
const INIT_FLAG_KEY = 'enshrineReviewGalleryInit'

function hydrateItem(record) {
  const previewUrl = record.blob instanceof Blob
    ? URL.createObjectURL(record.blob)
    : (record.src || '')

  return {
    ...record,
    previewUrl,
  }
}

export function revokeGalleryUrls(items = []) {
  for (const item of items) {
    if (item?.previewUrl && item.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(item.previewUrl)
    }
  }
}

export async function loadReviewGallery() {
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
      const seeded = DEFAULT_REVIEW_GALLERY.map((item, idx) => ({
        ...item,
        order: idx,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }))
      await saveReviewGallery(seeded)
      return seeded.map(hydrateItem)
    }

    return records
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(hydrateItem)
  } catch (err) {
    console.warn('Falling back to default review gallery:', err)
    return DEFAULT_REVIEW_GALLERY.map((item, idx) =>
      hydrateItem({ ...item, order: idx })
    )
  }
}

export async function saveReviewGallery(items) {
  const normalized = items.map((item, index) => {
    const hasBlob = item.blob instanceof Blob
    return {
      id: item.id,
      mediaType: item.mediaType === 'video' ? 'video' : 'image',
      src: hasBlob ? '' : (item.src || ''),
      blob: hasBlob ? item.blob : undefined,
      mimeType: item.mimeType || (hasBlob ? item.blob.type : undefined),
      fileName: item.fileName || '',
      description: item.description || '',
      customerName: item.customerName || '',
      productName: item.productName || '',
      rating: Number(item.rating) || 5,
      order: index,
      createdAt: item.createdAt || Date.now(),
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
      reject(tx.error || new Error('Failed to save review gallery.'))
    }
  })

  localStorage.setItem(INIT_FLAG_KEY, '1')
  return normalized.map(hydrateItem)
}

export async function resetReviewGallery() {
  localStorage.removeItem(INIT_FLAG_KEY)
  const seeded = DEFAULT_REVIEW_GALLERY.map((item, idx) => ({
    ...item,
    order: idx,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }))
  return saveReviewGallery(seeded)
}
