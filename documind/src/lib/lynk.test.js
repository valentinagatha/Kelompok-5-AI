import assert from 'node:assert/strict'
import test from 'node:test'
import { getLynkCheckoutUrl } from './lynk.js'

test('resolves Lynk.id URLs for each paid plan', () => {
  const env = {
    VITE_LYNK_STARTER_URL: ' https://lynk.id/documind-starter ',
    VITE_LYNK_PLUS_URL: 'https://lynk.id/documind-plus',
    VITE_LYNK_PRO_URL: 'https://lynk.id/documind-pro',
  }

  assert.equal(getLynkCheckoutUrl('starter', env), 'https://lynk.id/documind-starter/checkout')
  assert.equal(getLynkCheckoutUrl('plus', env), 'https://lynk.id/documind-plus/checkout')
  assert.equal(getLynkCheckoutUrl('pro', env), 'https://lynk.id/documind-pro/checkout')
})

test('uses the package checkout URLs by default and avoids duplicating the checkout suffix', () => {
  assert.equal(getLynkCheckoutUrl('starter', {}), 'https://lynk.id/salsabilaivo1/v7xeq29mo39z/checkout')
  assert.equal(getLynkCheckoutUrl('plus', {}), 'https://lynk.id/salsabilaivo1/51e9lwwpdj94/checkout')
  assert.equal(getLynkCheckoutUrl('pro', {}), 'https://lynk.id/salsabilaivo1/olxq1gw41180/checkout')
  assert.equal(getLynkCheckoutUrl('pro', {
    VITE_LYNK_PRO_URL: 'https://lynk.id/custom/checkout/',
  }), 'https://lynk.id/custom/checkout')
})

test('uses defaults for missing plan URLs and rejects unsupported or unsafe URLs', () => {
  assert.equal(getLynkCheckoutUrl('free', { VITE_LYNK_PRO_URL: 'https://lynk.id/pro' }), '')
  assert.equal(getLynkCheckoutUrl('pro', {}), 'https://lynk.id/salsabilaivo1/olxq1gw41180/checkout')
  assert.equal(getLynkCheckoutUrl('pro', { VITE_LYNK_PRO_URL: 'javascript:alert(1)' }), '')
  assert.equal(getLynkCheckoutUrl('pro', { VITE_LYNK_PRO_URL: 'http://lynk.id/pro' }), '')
})
