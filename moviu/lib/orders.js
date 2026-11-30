'use strict';

const crypto = require('crypto');
const { loadEnv, getMode, getPlan } = require('./sumopod');

const DEFAULT_ADMIN_PASSWORD = 'moviu-admin-2026';
const ALLOWED_STATUSES = ['PENDING', 'PAID', 'FAILED'];
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

function buildOrderId() {
  return 'MOVIU-' + Date.now() + '-' + crypto.randomBytes(4).toString('hex').toUpperCase();
}

function cleanString(value, maxLength) {
  if (value === undefined || value === null) return '';
  return String(value).trim().slice(0, maxLength || 200);
}

function normalizeStatus(value) {
  const status = cleanString(value, 20).toUpperCase();
  if (status === 'SUCCESS' || status === 'COMPLETED' || status === 'SUCCEEDED') return 'PAID';
  if (status === 'CANCELLED' || status === 'CANCELED' || status === 'EXPIRED') return 'FAILED';
  return ALLOWED_STATUSES.indexOf(status) !== -1 ? status : 'PENDING';
}

function normalizeOrder(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const orderId = cleanString(source.orderId || source.order_id, 80) || buildOrderId();
  const createdAt = source.createdAt || source.created_at || Date.now();
  const amount = Number(source.amount) || 0;
  const planId = cleanString(source.planId || source.plan_id, 40) || 'pro';
  const plan = getPlan(planId);

  return {
    id: cleanString(source.id, 80) || orderId,
    orderId: orderId,
    createdAt: createdAt,
    buyerName: cleanString(source.buyerName || source.buyer_name || source.name, 120),
    buyerEmail: cleanString(source.buyerEmail || source.buyer_email || source.email, 160).toLowerCase(),
    buyerPhone: cleanString(source.buyerPhone || source.buyer_phone || source.phone || source.whatsapp, 40),
    planId: planId,
    packageName: cleanString(source.packageName || source.package_name, 120) || (plan && plan.name) || 'Paket Moviu',
    amount: amount,
    mode: cleanString(source.mode, 20).toLowerCase() === 'live' ? 'live' : 'sandbox',
    status: normalizeStatus(source.status),
    paymentId: cleanString(source.paymentId || source.payment_id, 120),
    paymentLinkUrl: cleanString(source.paymentLinkUrl || source.payment_link_url, 500),
    paidAt: source.paidAt || source.paid_at || null,
    source: cleanString(source.source, 40) || 'checkout',
    updatedAt: source.updatedAt || source.updated_at || null
  };
}

function memoryStore() {
  if (!globalThis.__moviuOrderStore) globalThis.__moviuOrderStore = [];
  return globalThis.__moviuOrderStore;
}

function getSupabaseConfig() {
  loadEnv();
  const url = cleanString(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL, 300).replace(/\/+$/, '');
  const key = cleanString(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY, 1000);
  if (!url || !key) return null;
  if (!url.startsWith('https://')) return null;
  return { url, key, table: cleanString(process.env.SUPABASE_ORDERS_TABLE, 80) || 'orders' };
}

function storageName() {
  return getSupabaseConfig() ? 'supabase' : 'memory';
}

function supabaseRequest(config, apiPath, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  return fetch(config.url + '/rest/v1/' + config.table + apiPath, {
    method: options.method || 'GET',
    headers: {
      'apikey': config.key,
      'Authorization': 'Bearer ' + config.key,
      'Content-Type': 'application/json',
      'Prefer': options.prefer || 'return=representation'
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    signal: controller.signal
  }).then(async (response) => {
    const text = await response.text();
    let payload = null;
    if (text) {
      try { payload = JSON.parse(text); } catch (error) { payload = null; }
    }
    if (!response.ok) {
      throw new Error('Supabase menolak permintaan order (HTTP ' + response.status + ').');
    }
    return payload;
  }).finally(() => clearTimeout(timer));
}

function toRow(order) {
  return {
    order_id: order.orderId,
    created_at: order.createdAt,
    buyer_name: order.buyerName,
    buyer_email: order.buyerEmail,
    buyer_phone: order.buyerPhone,
    plan_id: order.planId,
    package_name: order.packageName,
    amount: order.amount,
    mode: order.mode,
    status: order.status,
    payment_id: order.paymentId,
    payment_link_url: order.paymentLinkUrl,
    paid_at: order.paidAt,
    source: order.source,
    updated_at: order.updatedAt || new Date().toISOString()
  };
}

function sortOrders(orders) {
  return orders.slice().sort((a, b) => {
    const left = new Date(a.createdAt).getTime() || 0;
    const right = new Date(b.createdAt).getTime() || 0;
    return right - left;
  });
}

async function getAllOrders() {
  const config = getSupabaseConfig();
  if (!config) {
    return sortOrders(memoryStore().map((order) => normalizeOrder(order)));
  }

  const rows = await supabaseRequest(config, '?select=*&order=created_at.desc&limit=1000', { method: 'GET' });
  if (!Array.isArray(rows)) return [];
  return sortOrders(rows.map((row) => normalizeOrder(row)));
}

async function findOrder(orderId) {
  const orders = await getAllOrders();
  return orders.find((order) => order.orderId === orderId) || null;
}

async function createOrder(input) {
  const order = normalizeOrder(input);
  const config = getSupabaseConfig();

  if (!config) {
    memoryStore().push(order);
    return order;
  }

  const rows = await supabaseRequest(config, '', { method: 'POST', body: toRow(order) });
  return normalizeOrder(Array.isArray(rows) && rows[0] ? rows[0] : order);
}

async function updateOrder(orderId, patch) {
  const existing = await findOrder(orderId);
  if (!existing) return null;

  const updated = normalizeOrder(Object.assign({}, existing, patch, {
    orderId: existing.orderId,
    updatedAt: new Date().toISOString()
  }));
  const config = getSupabaseConfig();

  if (!config) {
    const store = memoryStore();
    const index = store.findIndex((item) => item.orderId === orderId);
    if (index !== -1) store[index] = updated;
    return updated;
  }

  const rows = await supabaseRequest(config, '?order_id=eq.' + encodeURIComponent(orderId), {
    method: 'PATCH',
    body: toRow(updated)
  });
  return normalizeOrder(Array.isArray(rows) && rows[0] ? rows[0] : updated);
}

async function syncOrders(orders) {
  if (!Array.isArray(orders)) return { received: 0, created: 0, updated: 0 };

  const incoming = orders.slice(0, 200).map((order) => normalizeOrder(order));
  const existing = await getAllOrders();
  let created = 0;
  let updated = 0;

  for (const order of incoming) {
    const match = existing.find((item) => item.orderId === order.orderId);
    if (!match) {
      await createOrder(order);
      created += 1;
    } else if (order.status === 'PAID' && match.status !== 'PAID') {
      await updateOrder(order.orderId, { status: 'PAID', paidAt: order.paidAt || new Date().toISOString(), paymentId: order.paymentId });
      updated += 1;
    }
  }

  return { received: incoming.length, created, updated };
}

function getAdminPassword() {
  loadEnv();
  return process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;
}

function safeEqual(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function createAdminToken() {
  const payload = Buffer.from(JSON.stringify({ v: 1, exp: Date.now() + TOKEN_TTL_MS })).toString('base64url');
  const signature = crypto.createHmac('sha256', getAdminPassword()).update(payload).digest('base64url');
  return payload + '.' + signature;
}

function verifyAdminToken(token) {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const expected = crypto.createHmac('sha256', getAdminPassword()).update(parts[0]).digest('base64url');
  if (!safeEqual(parts[1], expected)) return false;

  try {
    const payload = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    return payload.v === 1 && Number(payload.exp) > Date.now();
  } catch (error) {
    return false;
  }
}

function usingDefaultPassword() {
  loadEnv();
  return !process.env.ADMIN_PASSWORD;
}

module.exports = {
  DEFAULT_ADMIN_PASSWORD,
  ALLOWED_STATUSES,
  buildOrderId,
  normalizeOrder,
  normalizeStatus,
  getMode,
  storageName,
  getAllOrders,
  findOrder,
  createOrder,
  updateOrder,
  syncOrders,
  getAdminPassword,
  createAdminToken,
  verifyAdminToken,
  usingDefaultPassword
};
