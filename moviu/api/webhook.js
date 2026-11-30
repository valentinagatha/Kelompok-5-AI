'use strict';

const { readBody, getHeader, json } = require('../lib/http');
const sumopod = require('../lib/sumopod');
const orders = require('../lib/orders');

function pick(data, keys) {
  if (!data || typeof data !== 'object') return '';
  for (const key of keys) {
    const value = data[key];
    if (value !== undefined && value !== null && String(value).trim()) return String(value).trim();
  }
  return '';
}

function payloadScopes(body) {
  return [body, body && body.data, body && body.payment, body && body.metadata,
    body && body.event && body.event.data && body.event.data.object].filter((item) => item && typeof item === 'object');
}

function extractId(body, keys) {
  for (const scope of payloadScopes(body)) {
    const value = pick(scope, keys);
    if (value) return orders.normalizeOrder({ orderId: value }).orderId;
  }
  return '';
}

function toStatus(raw) {
  const value = String(raw || '').toLowerCase();
  if (!value) return '';
  if (/^(paid|completed|success|succeeded|settled)$/.test(value)) return 'PAID';
  if (/(^|[._-])(paid|success|succeeded|completed|settled)($|[._-])/.test(value)) return 'PAID';
  if (/^(failed|failure|expired|cancelled|canceled|refunded)$/.test(value)) return 'FAILED';
  if (/(^|[._-])(failed|failure|expired|cancelled|canceled|refunded)($|[._-])/.test(value)) return 'FAILED';
  return '';
}

function extractStatus(body) {
  const keys = ['status', 'payment_status', 'paymentStatus', 'state', 'result', 'event', 'type', 'action'];
  for (const scope of payloadScopes(body)) {
    const status = toStatus(pick(scope, keys));
    if (status) return status;
  }
  return '';
}

function isAuthorized(req, body) {
  const secret = String(process.env.WEBHOOK_SECRET || '').trim();
  if (!secret) return orders.getMode() !== 'live';

  const supplied = getHeader(req, 'x-webhook-secret') || String((req.query && req.query.secret) || '') || String(body.secret || '');
  if (!supplied) return false;

  const a = Buffer.from(supplied);
  const b = Buffer.from(secret);
  return a.length === b.length && require('crypto').timingSafeEqual(a, b);
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  sumopod.loadEnv();

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { ok: false, message: 'Metode tidak diizinkan.' });
  }

  const body = readBody(req);
  if (!isAuthorized(req, body)) {
    return json(res, 401, { ok: false, message: 'Webhook tidak memiliki izin.' });
  }

  const orderId = extractId(body, ['order_id', 'orderId', 'orderID', 'merchant_order_id']);
  const paymentId = extractId(body, ['payment_id', 'paymentId', 'transaction_id', 'id']);
  if (!orderId) {
    return json(res, 400, { ok: false, message: 'order_id diperlukan oleh webhook.' });
  }

  let status = extractStatus(body);
  if (!status) {
    try {
      const verified = await sumopod.readPaymentStatus(orderId, paymentId);
      status = verified.paid ? 'PAID' : (toStatus(verified.status) || 'PENDING');
    } catch (error) {
      status = 'PENDING';
    }
  }

  try {
    const current = await orders.findOrder(orderId);
    if (!current && status === 'PENDING') {
      return json(res, 404, { ok: false, message: 'Order tidak ditemukan.' });
    }

    const buyer = body.buyer && typeof body.buyer === 'object' ? body.buyer : {};
    const planId = pick(body, ['plan_id', 'planId']) || (current && current.planId) || 'pro';
    const plan = sumopod.getPlan(planId);

    const base = current || orders.normalizeOrder({
      orderId,
      planId,
      packageName: pick(body, ['package_name', 'packageName']) || (plan && plan.name),
      amount: pick(body, ['amount', 'nominal']) || (plan && plan.amount) || 0,
      buyerName: pick(buyer, ['name', 'buyerName']),
      buyerEmail: pick(buyer, ['email', 'buyerEmail']),
      buyerPhone: pick(buyer, ['phone', 'whatsapp']),
      mode: pick(body, ['mode']) || orders.getMode(),
      source: 'webhook'
    });

    if (!current) await orders.createOrder(base);

    const updated = await orders.updateOrder(orderId, {
      status,
      paymentId: paymentId || base.paymentId,
      paidAt: status === 'PAID' ? (pick(body, ['paid_at', 'paidAt']) || new Date().toISOString()) : null,
      source: status === 'PAID' ? 'webhook' : base.source
    });

    return json(res, 200, { ok: true, status, order: updated });
  } catch (error) {
    return json(res, 502, { ok: false, message: 'Status pembayaran gagal dicatat.' });
  }
};
