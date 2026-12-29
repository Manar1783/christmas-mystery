#!/usr/bin/env node
/**
 * Turns a password into the hash the server expects.
 *
 *   npm run hash -- "my secret password"
 *
 * Then set SITE_PASSWORD_HASH to the printed value on your host.
 */
import crypto from 'node:crypto'

const password = process.argv.slice(2).join(' ').trim()

if (!password) {
  console.error('\nUsage:  npm run hash -- "your password"\n')
  process.exit(1)
}

const hash = crypto.createHash('sha256').update(password, 'utf8').digest('hex')

console.log('\nPassword : ' + password)
console.log('Hash     : ' + hash)
console.log('\nSet this on your host:')
console.log('  SITE_PASSWORD_HASH=' + hash + '\n')
