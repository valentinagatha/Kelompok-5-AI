'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ENV_PATHS = [
  path.resolve(__dirname, '..', '.env'),
  path.resolve(__dirname, '..', '.env.local'),
  path.resolve(process.cwd(), '.env')
];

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
  ENV_PATHS.forEach((envPath) => {
    if (!fs.existsSync(envPath)) return;

    const content = fs.readFileSync(envPath, 'utf8');
    content.split(/\r?\n/).forEach((line) => {
      let trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;
      if (trimmed.startsWith('export ')) trimmed = trimmed.slice(7).trim();

      const separator = trimmed.indexOf('=');
      if (separator === -1) return;

      const key = trimmed.slice(0, separator).trim();
      let value = trimmed.slice(separator + 1).trim();
      const quoted = (value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"));
      if (quoted) value = value.slice(1, -1);

      if (!process.env[key]) process.env[key] = value;
    });
  });
}

function getConfig() {
  loadEnv();

  const apiKey = process.env.SUMOPOD_API_KEY;
  if (!apiKey) throw new PublicError(503, 'API Key Sandbox Sumopod belum tersedia. Tambahkan SUMOPOD_API_KEY di environment server atau Vercel.');

  const baseUrl = (process.env.SUMOPOD_BASE_URL || 'https://api-pay-sandbox.sumopod.com/api/v1').replace(/\/+$/, '');
  if (!baseUrl.startsWith('https://')) throw new PublicError(500, 'Konfigurasi base URL pembayaran tidak aman.');

  return { apiKey, baseUrl };
}

function getOrigin(req) {
  if (process.env.SITE_URL) {
    try {
      const parsed = new URL(process.env.SITE_URL);
      return parsed.origin + parsed.pathname.replace(/\/+$/, '');
    } catch (error) {
      throw new PublicError(500, 'Konfigurasi SITE_URL tidak valid.');
    }
  }

  const headers = (req && req.headers) || {};
  const hostHeader = headers['x-forwarded-host'] || headers.host;
  if (!hostHeader) throw new PublicError(400, 'Host permintaan tidak ditemukan.');

  const host = String(hostHeader).split(',')[0].trim();
  const protoHeader = headers['x-forwarded-proto'] || 'https';
  let proto = String(protoHeader).split(',')[0].trim();

  const isLocal = host === 'localhost' || host.startsWith('127.0.0.1') || host.startsWith('[::1]');
  if (!isLocal && proto === 'http') proto = 'https';

  return proto + '://' + host;
}

function buildOrderId() {
  return 'MOVIU-' + Date.now() + '-' + crypto.randomBytes(4).toString('hex').toUpperCase();
}

function getMode() {
  loadEnv();
  return String(process.env.SUMOPOD_MODE || 'sandbox').toLowerCase() === 'live' ? 'live' : 'sandbox';
}

function getPlan(planId) {
  return PLANS[planId] || null;
}

function normalizeOrderId(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  return /^[A-Za-z0-9_-]{6,80}$/.test(trimmed) ? trimmed : '';
}

async function sumopodRequest(apiPath, options) {
  const { apiKey, baseUrl } = getConfig();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(baseUrl + apiPath, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': apiKey
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal
    });

    const text = await response.text();
    let payload = {};
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch (error) {
        payload = {};
      }
    }

    if (!response.ok) {
      throw new PublicError(response.status >= 500 ? 502 : 400, 'Sumopod menolak permintaan pembayaran (HTTP ' + response.status + '). Periksa API Key dan mode Sandbox.');
    }

    return payload;
  } catch (error) {
    if (error instanceof PublicError) throw error;
    throw new PublicError(502, 'Gagal menghubungi layanan pembayaran Sumopod.');
  } finally {
    clearTimeout(timer);
  }
}

async function createCheckout(planId, req, options) {
  loadEnv();

  const plan = PLANS[planId];
  if (!plan) throw new PublicError(400, 'Paket pembayaran tidak ditemukan.');

  const orderId = normalizeOrderId(options && options.orderId) || buildOrderId();
  const origin = getOrigin(req);
  const successUrl = origin + '/payment-success.html?order_id=' + encodeURIComponent(orderId);
  const cancelUrl = origin + '/layanan.html#harga';

  const payload = await sumopodRequest('/payments', {
    method: 'POST',
    body: {
      order_id: orderId,
      amount: plan.amount,
      currency: 'IDR',
      payment_method_type_code: 'QRIS',
      expires_in_hours: 24,
      success_return_url: successUrl,
      cancel_return_url: cancelUrl
    }
  });

  const paymentLinkUrl = payload.payment_link_url || payload.payment_link || payload.checkout_url || payload.url;
  if (paymentLinkUrl && !String(paymentLinkUrl).startsWith('https://')) {
    throw new PublicError(502, 'Tautan pembayaran yang diterima tidak valid.');
  }

  return {
    orderId,
    paymentId: payload.payment_id || null,
    planId: plan.id,
    packageName: plan.name,
    amount: plan.amount,
    currency: 'IDR',
    status: payload.status || 'pending',
    paymentLinkUrl: paymentLinkUrl || null,
    paymentCode: payload.payment_code || payload.qr_code || null,
    expiresAt: payload.expires_at || null
  };
}

function unwrapPayment(payload, orderId) {
  let record = payload;
  if (record && typeof record === 'object' && record.data) record = record.data;

  if (Array.isArray(record)) {
    return record.find((item) => item && (!orderId || item.order_id === orderId)) || {};
  }

  if (record && typeof record === 'object' && record.payment && typeof record.payment === 'object') {
    return record.payment;
  }

  return record && typeof record === 'object' ? record : {};
}

function pickStatus(record) {
  if (!record || typeof record !== 'object') return '';
  const candidates = [record.status, record.payment_status, record.state, record.data && record.data.status];
  for (let i = 0; i < candidates.length; i += 1) {
    if (typeof candidates[i] === 'string' && candidates[i].trim()) return candidates[i].trim();
  }
  return '';
}

function isPaidStatus(status) {
  const value = String(status || '').toLowerCase();
  return ['paid', 'completed', 'success', 'succeeded', 'settled'].indexOf(value) !== -1;
}

function pickPaidAt(record) {
  if (!record || typeof record !== 'object') return null;
  return record.paid_at || record.paidAt || record.completed_at || record.completedAt || null;
}

async function readPaymentStatus(orderId, paymentId) {
  const attempts = [];
  if (paymentId) attempts.push('/payments/' + encodeURIComponent(paymentId));
  if (orderId) attempts.push('/payments?order_id=' + encodeURIComponent(orderId));

  for (let i = 0; i < attempts.length; i += 1) {
    try {
      const payload = await sumopodRequest(attempts[i], { method: 'GET' });
      const record = unwrapPayment(payload, orderId);
      const status = pickStatus(record) || pickStatus(payload);

      return {
        status: status || 'unknown',
        paid: isPaidStatus(status),
        verified: Boolean(status),
        paidAt: pickPaidAt(record) || pickPaidAt(payload),
        amount: record.amount || payload.amount || null
      };
    } catch (error) {
      if (error instanceof PublicError && error.statusCode === 400) continue;
    }
  }

  return { status: 'unknown', paid: false, verified: false, paidAt: null, amount: null };
}

function isConfigured() {
  try {
    getConfig();
    return true;
  } catch (error) {
    return false;
  }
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
