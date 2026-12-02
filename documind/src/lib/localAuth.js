import { getUserByEmail, saveUser } from './storage'

const PBKDF2_ITERATIONS = 120000
const encoder = new TextEncoder()

function getCrypto() {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Secure browser cryptography is unavailable. Use localhost or HTTPS.')
  }
  return globalThis.crypto
}

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function fromHex(value) {
  return new Uint8Array(value.match(/.{2}/g).map((part) => Number.parseInt(part, 16)))
}

async function derivePasswordHash(password, salt) {
  const cryptoApi = getCrypto()
  const key = await cryptoApi.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const result = await cryptoApi.subtle.deriveBits({
    name: 'PBKDF2',
    salt,
    iterations: PBKDF2_ITERATIONS,
    hash: 'SHA-256',
  }, key, 256)
  return toHex(new Uint8Array(result))
}

function safeUser(user) {
  return { id: user.id, email: user.email, name: user.name, planId: 'free' }
}

export async function registerLocalAccount({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase()
  const normalizedName = name.trim()

  if (normalizedName.length < 2) throw new Error('Enter a name with at least 2 characters.')
  if (!normalizedEmail) throw new Error('Enter a valid email address.')
  if (password.length < 8) throw new Error('Use a password with at least 8 characters.')
  if (await getUserByEmail(normalizedEmail)) throw new Error('An account with this email already exists. Please log in.')

  const cryptoApi = getCrypto()
  const salt = cryptoApi.getRandomValues(new Uint8Array(16))
  const user = {
    id: cryptoApi.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    email: normalizedEmail,
    name: normalizedName,
    passwordSalt: toHex(salt),
    passwordHash: await derivePasswordHash(password, salt),
    planId: 'free',
    createdAt: new Date().toISOString(),
  }

  try {
    await saveUser(user)
  } catch (error) {
    if (error?.name === 'ConstraintError') throw new Error('An account with this email already exists. Please log in.', { cause: error })
    throw error
  }

  return safeUser(user)
}

export async function loginLocalAccount(email, password) {
  const normalizedEmail = email.trim().toLowerCase()
  const user = await getUserByEmail(normalizedEmail)

  if (!user) throw new Error('No local account was found for this email.')
  const candidateHash = await derivePasswordHash(password, fromHex(user.passwordSalt))
  if (candidateHash !== user.passwordHash) throw new Error('The password is incorrect.')

  return safeUser(user)
}
