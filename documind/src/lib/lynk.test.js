import assert from 'node:assert/strict'
import test from 'node:test'
import { getLynkCheckoutUrl } from './lynk.js'

test('resolves Lynk.id URLs for each paid plan', () => {
  const env = {
    VITE_LYNK_STARTER_URL: ' https://lynk.id/documind-starter ',
    VITE_LYNK_PLUS_URL: 'https://lynk.id/documind-plus',
    VITE_LYNK_PRO_URL: 'https://lynk.id/documind-pro',
  }

  assert.equal(getLynkCheckoutUrl('starter', env), 'https://lynk.id/documind-starter')
  assert.equal(getLynkCheckoutUrl('plus', env), 'https://lynk.id/documind-plus')
  assert.equal(getLynkCheckoutUrl('pro', env), 'https://lynk.id/documind-pro')
})

test('does not expose missing, unsupported, or unsafe checkout URLs', () => {
  assert.equal(getLynkCheckoutUrl('free', { VITE_LYNK_PRO_URL: 'https://lynk.id/pro' }), '')
  assert.equal(getLynkCheckoutUrl('pro', {}), '')
  assert.equal(getLynkCheckoutUrl('pro', { VITE_LYNK_PRO_URL: 'javascript:alert(1)' }), '')
  assert.equal(getLynkCheckoutUrl('pro', { VITE_LYNK_PRO_URL: 'http://lynk.id/pro' }), '')
})
