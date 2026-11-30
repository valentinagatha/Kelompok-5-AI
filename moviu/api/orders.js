'use strict';

const { readBody, isAdmin, json, unauthorized } = require('../lib/http');
const orders = require('../lib/orders');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    if (!isAdmin(req)) return unauthorized(res);
    try {
      const list = await orders.getAllOrders();
      return json(res, 200, { ok: true, orders: list, storage: orders.storageName() });
    } catch (error) {
      return json(res, 502, { ok: false, message: 'Order belum dapat diambil dari penyimpanan server.' });
    }
  }

  if (req.method === 'POST') {
    const body = readBody(req);

    if (Array.isArray(body.orders)) {
      if (!isAdmin(req)) return unauthorized(res);
      try {
        const result = await orders.syncOrders(body.orders);
        return json(res, 200, Object.assign({ ok: true }, result));
      } catch (error) {
        return json(res, 502, { ok: false, message: 'Sinkronisasi order lokal gagal.' });
      }
    }

    try {
      const buyer = body.buyer && typeof body.buyer === 'object' ? body.buyer : {};
      const order = await orders.createOrder({
        planId: body.planId,
        buyerName: buyer.name,
        buyerEmail: buyer.email,
        buyerPhone: buyer.phone || buyer.whatsapp,
        packageName: body.packageName,
        amount: body.amount,
        mode: body.mode || orders.getMode(),
        status: 'PENDING',
        source: body.source || 'checkout'
      });
      return json(res, 201, { ok: true, order });
    } catch (error) {
      return json(res, 502, { ok: false, message: 'Order belum dapat dicatat di server.' });
    }
  }

  if (req.method === 'PATCH') {
    if (!isAdmin(req)) return unauthorized(res);
    const body = readBody(req);
    const orderId = String(body.orderId || body.order_id || '').trim();
    const status = orders.normalizeStatus(body.status || 'PAID');

    if (!orderId || !orders.ALLOWED_STATUSES.includes(status)) {
      return json(res, 400, { ok: false, message: 'orderId dan status yang valid diperlukan.' });
    }

    try {
      const updated = await orders.updateOrder(orderId, {
        status,
        paidAt: status === 'PAID' ? new Date().toISOString() : null,
        source: status === 'PAID' ? 'manual-approve' : 'admin'
      });
      if (!updated) return json(res, 404, { ok: false, message: 'Order tidak ditemukan.' });
      return json(res, 200, { ok: true, order: updated });
    } catch (error) {
      return json(res, 502, { ok: false, message: 'Status order gagal diperbarui.' });
    }
  }

  res.setHeader('Allow', 'GET, POST, PATCH');
  return json(res, 405, { ok: false, message: 'Metode tidak diizinkan.' });
};
