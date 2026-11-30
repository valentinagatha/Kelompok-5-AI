'use strict';

const { createCheckout, PublicError, isConfigured, getMode } = require('../lib/sumopod');
const { readBody, json } = require('../lib/http');
const orders = require('../lib/orders');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    return json(res, 200, {
      ok: true,
      configured: isConfigured(),
      mode: getMode(),
      baseUrl: process.env.SUMOPOD_BASE_URL || 'https://api-pay-sandbox.sumopod.com/api/v1'
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return json(res, 405, { ok: false, message: 'Metode tidak diizinkan.' });
  }

  try {
    const body = readBody(req);
    const buyer = body.buyer && typeof body.buyer === 'object' ? body.buyer : {};
    const orderId = String(body.orderId || '').trim();
    const orderInput = {
      orderId: orderId || undefined,
      planId: body.planId,
      buyerName: buyer.name,
      buyerEmail: buyer.email,
      buyerPhone: buyer.phone || buyer.whatsapp,
      packageName: body.packageName,
      amount: body.amount,
      mode: body.mode || getMode(),
      status: 'PENDING',
      source: 'checkout'
    };

    let order = orders.normalizeOrder(orderInput);
    try {
      const existing = orderId ? await orders.findOrder(orderId) : null;
      order = existing || await orders.createOrder(orderInput);
    } catch (error) {
      order = orders.normalizeOrder(orderInput);
    }

    const result = await createCheckout(body.planId, req, { orderId: order.orderId });
    try {
      await orders.updateOrder(order.orderId, {
        status: 'PENDING',
        paymentId: result.paymentId || '',
        paymentLinkUrl: result.paymentLinkUrl || '',
        packageName: result.packageName,
        amount: result.amount,
        mode: getMode()
      });
    } catch (error) {
      return json(res, 200, Object.assign({ ok: true, mode: getMode(), orderId: order.orderId, orderSync: false }, result));
    }

    return json(res, 200, Object.assign({ ok: true, mode: getMode(), orderId: order.orderId }, result));
  } catch (error) {
    const status = error instanceof PublicError ? error.statusCode : 500;
    const message = error instanceof PublicError ? error.publicMessage : 'Checkout belum dapat diproses.';
    return json(res, status, { ok: false, message });
  }
};
