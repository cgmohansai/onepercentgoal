import test from 'node:test'
import assert from 'node:assert/strict'
import { loadGoogleIdentityServices } from '../features/auth/authUtils.js'

test('Google sign-in can retry after the script fails to load', async () => {
  let script
  globalThis.window = {}
  globalThis.document = {
    querySelector: () => null,
    createElement: () => (script = { remove() { this.removed = true } }),
    head: { appendChild() {} },
  }
  try {
    const firstAttempt = loadGoogleIdentityServices()
    script.onerror()
    await assert.rejects(firstAttempt, /could not be loaded/)
    assert.equal(script.removed, true)

    const secondAttempt = loadGoogleIdentityServices()
    window.google = { accounts: { oauth2: {} } }
    script.onload()
    await secondAttempt
  } finally {
    delete globalThis.window
    delete globalThis.document
  }
})
