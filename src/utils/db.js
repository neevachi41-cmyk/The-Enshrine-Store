const DB_NAME = 'enshrine_store_db'
const DB_VERSION = 3

export const STORES = {
  REVIEW_GALLERY: 'review_gallery',
  PRODUCTS: 'products',
  USERS: 'users',
}

export function openEnshrineDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser.'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORES.REVIEW_GALLERY)) {
        db.createObjectStore(STORES.REVIEW_GALLERY, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(STORES.PRODUCTS)) {
        db.createObjectStore(STORES.PRODUCTS, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(STORES.USERS)) {
        const userStore = db.createObjectStore(STORES.USERS, { keyPath: 'id' })
        userStore.createIndex('email', 'email', { unique: true })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('Failed to open storage database.'))
  })
}
