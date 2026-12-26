import { openEnshrineDb, STORES } from './db'

const SESSION_KEY = 'enshrineCustomerSession'

function generateSalt() {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(16)
    crypto.getRandomValues(bytes)
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  }
  return String(Date.now())
}

async function hashPassword(password, salt) {
  const input = `${salt}:${password}`
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input)
    const digest = await crypto.subtle.digest('SHA-256', encoded)
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
  }
  // Minimal fallback for non-secure contexts where crypto.subtle is unavailable
  let hash = 0
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i)
    hash |= 0
  }
  return `fallback-${Math.abs(hash)}`
}

function sanitizeUser(record) {
  if (!record) return null
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    phone: record.phone,
    address: record.address || '',
    createdAt: record.createdAt,
  }
}

export function getCurrentCustomer() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && parsed.id && parsed.email ? parsed : null
  } catch {
    return null
  }
}

function persistSession(user) {
  const safe = sanitizeUser(user)
  localStorage.setItem(SESSION_KEY, JSON.stringify(safe))
  return safe
}

export function logoutCustomer() {
  localStorage.removeItem(SESSION_KEY)
}

async function findUserByEmail(email) {
  const normalized = email.trim().toLowerCase()
  const db = await openEnshrineDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.USERS, 'readonly')
    const store = tx.objectStore(STORES.USERS)
    const idx = store.index('email')
    const req = idx.get(normalized)
    req.onsuccess = () => resolve(req.result || null)
    req.onerror = () => reject(req.error)
    tx.oncomplete = () => db.close()
  })
}

export async function registerCustomer({ name, email, phone, address, password }) {
  const normalizedEmail = email.trim().toLowerCase()
  const existing = await findUserByEmail(normalizedEmail)
  if (existing) {
    throw new Error('An account with this email already exists. Please sign in instead.')
  }

  const salt = generateSalt()
  const passwordHash = await hashPassword(password, salt)
  const record = {
    id: `u-${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    address: (address || '').trim(),
    salt,
    passwordHash,
    createdAt: Date.now(),
  }

  const db = await openEnshrineDb()
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.USERS, 'readwrite')
    const store = tx.objectStore(STORES.USERS)
    store.put(record)
    tx.oncomplete = () => {
      db.close()
      resolve()
    }
    tx.onerror = () => {
      db.close()
      reject(tx.error || new Error('Could not create your account.'))
    }
  })

  return persistSession(record)
}

export async function loginCustomer({ email, password }) {
  const user = await findUserByEmail(email)
  if (!user) {
    throw new Error('No account found with that email. Please register first.')
  }

  const attemptHash = await hashPassword(password, user.salt)
  if (attemptHash !== user.passwordHash) {
    throw new Error('Incorrect password. Please try again.')
  }

  return persistSession(user)
}
