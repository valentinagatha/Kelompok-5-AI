'use strict';

const { readPaymentStatus } = require('../lib/sumopod');
const orders = require('../lib/orders');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, message: 'Metode tidak diizinkan.' });
  }

  const query = req.query || {};
  const orderId = query.order_id ? String(query.order_id) : '';
  const paymentId = query.payment_id ? String(query.payment_id) : '';

  if (!orderId && !paymentId) {
    return res.status(400).json({ ok: false, message: 'order_id atau payment_id diperlukan.' });
  }

  try {
    const result = await readPaymentStatus(orderId, paymentId);
    let orderSync = true;

    if (result.paid && orderId) {
      try {
        await orders.updateOrder(orderId, {
          status: 'PAID',
          paymentId: paymentId || '',
          paidAt: result.paidAt || new Date().toISOString(),
          source: 'payment-status'
        });
      } catch (error) {
        orderSync = false;
      }
    }

    return res.status(200).json(Object.assign({ ok: true, orderSync }, result));
  } catch (error) {
    return res.status(502).json({
      ok: false,
      status: 'unknown',
      paid: false,
      verified: false,
      message: 'Status pembayaran belum dapat diverifikasi.'
    });
  }
};
