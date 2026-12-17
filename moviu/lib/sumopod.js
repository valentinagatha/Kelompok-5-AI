'use strict';

// Legacy payment integration disabled after migrating checkout to Lynk.id.

const PLANS = {
  pro: { id: 'pro', name: 'Paket Lengkap (Pro)', amount: 49000 },
  shop: { id: 'shop', name: 'Paket Toko / Konter HP', amount: 199000 }
};

class PublicError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.publicMessage = message;
  }
}

function loadEnv() {
  return;
}

function getMode() {
  return 'lynkid';
}

function getPlan(planId) {
  return PLANS[planId] || null;
}

function normalizeOrderId(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  return /^[A-Za-z0-9_-]{6,80}$/.test(trimmed) ? trimmed : '';
}

async function createCheckout() {
  throw new PublicError(410, 'Checkout API lama telah dinonaktifkan. Pembayaran diproses langsung melalui Lynk.id.');
}

async function readPaymentStatus() {
  return { status: 'disabled', paid: false, verified: false, paidAt: null, amount: null };
}

function isPaidStatus(status) {
  const value = String(status || '').toLowerCase();
  return ['paid', 'completed', 'success', 'succeeded', 'settled'].indexOf(value) !== -1;
}

function isConfigured() {
  return false;
}

module.exports = {
  PLANS,
  PublicError,
  loadEnv,
  getMode,
  getPlan,
  normalizeOrderId,
  createCheckout,
  readPaymentStatus,
  isPaidStatus,
  isConfigured
};
