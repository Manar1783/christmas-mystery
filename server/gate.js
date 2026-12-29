import crypto from 'node:crypto'

export function sha256(value) {
  return crypto.createHash('sha256').update(String(value), 'utf8').digest('hex')
}

/** The password itself is never stored in the site. It comes from an env var:
 *  SITE_PASSWORD_HASH (preferred) or SITE_PASSWORD (plain, hashed on boot). */
export function resolvePasswordHash() {
  const hash = (process.env.SITE_PASSWORD_HASH || '').trim().toLowerCase()
  if (hash) return hash
  const plain = process.env.SITE_PASSWORD
  if (plain) return sha256(plain)
  return null
}

export function verifyPassword(candidate, expectedHash) {
  if (!expectedHash) return false
  const actual = Buffer.from(sha256(candidate), 'hex')
  const expected = Buffer.from(expectedHash, 'hex')
  if (actual.length !== expected.length || expected.length === 0) return false
  return crypto.timingSafeEqual(actual, expected)
}

const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex')
export const SESSION_COOKIE = 'cm_session'
const SESSION_MS = 30 * 24 * 60 * 60 * 1000

function sign(payload) {
  return crypto.createHmac('sha256', SECRET).update(payload).digest('hex')
}

export function createSessionToken() {
  const payload = String(Date.now() + SESSION_MS)
  return `${payload}.${sign(payload)}`
}

export function isValidSession(token) {
  if (!token) return false
  const parts = String(token).split('.')
  if (parts.length !== 2) return false
  const [payload, signature] = parts
  const expected = sign(payload)
  if (signature.length !== expected.length) return false
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return false
  const expiresAt = Number(payload)
  return Number.isFinite(expiresAt) && expiresAt > Date.now()
}

export function sessionCookie(token, secure) {
  const flags = ['Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${Math.floor(SESSION_MS / 1000)}`]
  if (secure) flags.push('Secure')
  return `${SESSION_COOKIE}=${token}; ${flags.join('; ')}`
}

export function readCookie(header, name) {
  if (!header) return null
  const parts = header.split(';')
  for (const part of parts) {
    const index = part.indexOf('=')
    if (index === -1) continue
    const key = part.slice(0, index).trim()
    if (key === name) return decodeURIComponent(part.slice(index + 1).trim())
  }
  return null
}
