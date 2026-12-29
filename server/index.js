/**
 * A tiny zero-dependency server.
 *
 *  - serves the built site from ./dist
 *  - shows the password screen until the right password is entered
 *  - the password lives in an environment variable, never in the browser
 *
 * Run it with:   npm run build && npm start
 */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { siteConfig } from '../config/site.config.js'
import {
  createSessionToken,
  isValidSession,
  readCookie,
  resolvePasswordHash,
  sessionCookie,
  sha256,
  SESSION_COOKIE,
  verifyPassword,
} from './gate.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(here, '..')
const DIST = path.join(ROOT, 'dist')
const PORT = Number(process.env.PORT || 4173)
const HOST = process.env.HOST || '0.0.0.0'

let passwordHash = resolvePasswordHash()
if (!passwordHash) {
  if (process.env.NODE_ENV === 'production') {
    console.error('\n[christmas-mystery] No password configured.')
    console.error('Set SITE_PASSWORD_HASH (npm run hash -- "your password") or SITE_PASSWORD, then start again.\n')
    process.exit(1)
  }
  passwordHash = sha256('christmas2026')
  console.warn('\n[christmas-mystery] No SITE_PASSWORD set — using the local preview password: christmas2026')
  console.warn('[christmas-mystery] Set SITE_PASSWORD_HASH before you put this online.\n')
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
}

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const lockTemplate = fs.readFileSync(path.join(here, 'lock.html'), 'utf8')

function renderLockPage() {
  const entrance = siteConfig.entrance
  return lockTemplate
    .replaceAll('{{EYEBROW}}', escapeHtml(entrance.eyebrow))
    .replaceAll('{{TITLE}}', escapeHtml(entrance.title))
    .replaceAll('{{SUBTITLE}}', escapeHtml(entrance.subtitle))
    .replaceAll('{{SEAL}}', escapeHtml(entrance.sealLabel))
    .replaceAll('{{FIELD_LABEL}}', escapeHtml(entrance.fieldLabel))
    .replaceAll('{{PLACEHOLDER}}', escapeHtml(entrance.fieldPlaceholder))
    .replaceAll('{{BUTTON}}', escapeHtml(entrance.button))
    .replaceAll('{{LOADING}}', escapeHtml(entrance.loadingButton))
    .replaceAll('{{HINT}}', escapeHtml(entrance.hint))
    .replaceAll('{{SUCCESS}}', escapeHtml(entrance.successMessage))
    .replaceAll('{{YEAR}}', String(siteConfig.meta.year))
}

/* ---- simple brute-force guard: 10 tries per IP per 10 minutes ---- */
const attempts = new Map()
const WINDOW_MS = 10 * 60 * 1000
const MAX_ATTEMPTS = 10

function tooManyAttempts(ip) {
  const now = Date.now()
  const entry = attempts.get(ip)
  if (!entry || now - entry.startedAt > WINDOW_MS) {
    attempts.set(ip, { count: 1, startedAt: now })
    return false
  }
  entry.count += 1
  return entry.count > MAX_ATTEMPTS
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  })
  res.end(body)
}

function securityHeaders(extra = {}) {
  return {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    ...extra,
  }
}

function serveFile(res, filePath, status = 200) {
  const ext = path.extname(filePath).toLowerCase()
  const type = MIME[ext] || 'application/octet-stream'
  const isHtml = ext === '.html'
  const cache = isHtml ? 'no-store' : ext === '.js' || ext === '.css' ? 'public, max-age=31536000, immutable' : 'public, max-age=86400'
  try {
    const stat = fs.statSync(filePath)
    if (!stat.isFile()) throw new Error('not a file')
    res.writeHead(status, securityHeaders({ 'Content-Type': type, 'Cache-Control': cache, 'Content-Length': stat.size }))
    fs.createReadStream(filePath).pipe(res)
    return true
  } catch {
    return false
  }
}

function readBody(req, limit = 8192) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) {
        reject(new Error('too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
  const pathname = decodeURIComponent(url.pathname)
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || 'unknown'
  const secure = (req.headers['x-forwarded-proto'] || '').includes('https') || Boolean(req.socket.encrypted)

  if (req.method === 'POST' && pathname === '/api/unlock') {
    if (tooManyAttempts(ip)) {
      sendJson(res, 429, { ok: false, message: 'استنى شوية، جرّب تاني بعد عشر دقايق.' })
      return
    }
    try {
      const raw = await readBody(req)
      const body = raw ? JSON.parse(raw) : {}
      const candidate = typeof body.password === 'string' ? body.password : ''
      if (verifyPassword(candidate, passwordHash)) {
        attempts.delete(ip)
        res.setHeader('Set-Cookie', sessionCookie(createSessionToken(), secure))
        sendJson(res, 200, { ok: true })
        return
      }
      const messages = siteConfig.entrance.wrongMessages
      const message = messages[Math.floor(Math.random() * messages.length)]
      sendJson(res, 401, { ok: false, message })
      return
    } catch {
      sendJson(res, 400, { ok: false, message: 'حصلت مشكلة صغيرة. جرّب تاني.' })
      return
    }
  }

  if (req.method === 'GET' && pathname === '/api/health') {
    sendJson(res, 200, { ok: true })
    return
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, securityHeaders({ Allow: 'GET, POST' }))
    res.end('Method not allowed')
    return
  }

  const token = readCookie(req.headers.cookie, SESSION_COOKIE)
  const unlocked = isValidSession(token)

  // the favicon and the lock screen itself are public
  if (pathname === '/favicon.svg') {
    if (serveFile(res, path.join(DIST, 'favicon.svg'))) return
  }

  if (!unlocked) {
    if (pathname === '/' || pathname === '/index.html') {
      const html = renderLockPage()
      res.writeHead(200, securityHeaders({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }))
      res.end(html)
      return
    }
    res.writeHead(302, securityHeaders({ Location: '/', 'Cache-Control': 'no-store' }))
    res.end()
    return
  }

  // unlocked: serve the built site
  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '')
  const candidate = path.join(DIST, safePath)
  if (!candidate.startsWith(DIST)) {
    res.writeHead(403, securityHeaders())
    res.end('Forbidden')
    return
  }

  if (pathname === '/' || pathname === '/index.html') {
    if (serveFile(res, path.join(DIST, 'index.html'))) return
    res.writeHead(500, securityHeaders({ 'Content-Type': 'text/plain; charset=utf-8' }))
    res.end('Build missing. Run: npm run build')
    return
  }

  if (serveFile(res, candidate)) return

  // anything else is a client-side route: hand back the app
  if (!path.extname(candidate)) {
    if (serveFile(res, path.join(DIST, 'index.html'))) return
  }

  res.writeHead(404, securityHeaders({ 'Content-Type': 'text/plain; charset=utf-8' }))
  res.end('Not found')
})

server.listen(PORT, HOST, () => {
  console.log(`\n  A Christmas Mystery is running on http://localhost:${PORT}`)
  console.log(`  Password protection: ${passwordHash ? 'on' : 'OFF'}`)
  if (!fs.existsSync(path.join(DIST, 'index.html'))) {
    console.log('  ⚠  No build found yet — run "npm run build" first.\n')
  } else {
    console.log('')
  }
})
