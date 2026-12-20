import test from 'node:test'
import assert from 'node:assert/strict'
import { hasSeenOnboarding, markOnboardingSeen } from './onboarding.js'

test('the new tour appears once per account even if the old guide was completed', () => {
  const values = new Map([['opg.onboarded.311', '1']])
  globalThis.localStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
  try {
    assert.equal(hasSeenOnboarding(311), false)
    markOnboardingSeen(311)
    assert.equal(hasSeenOnboarding(311), true)
    assert.equal(hasSeenOnboarding(312), false)
  } finally {
    delete globalThis.localStorage
  }
})
