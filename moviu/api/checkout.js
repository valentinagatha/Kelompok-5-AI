'use strict';

const { json } = require('../lib/http');

const LYNK_PRO_CHECKOUT_URL = 'https://lynk.id/valentinagatha/14e97ozj63qz';

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    return json(res, 200, {
      ok: true,
      configured: true,
      provider: 'lynkid',
      checkoutUrl: LYNK_PRO_CHECKOUT_URL
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return json(res, 405, { ok: false, message: 'Metode tidak diizinkan.' });
  }

  return json(res, 410, {
    ok: false,
    disabled: true,
    provider: 'lynkid',
    checkoutUrl: LYNK_PRO_CHECKOUT_URL,
    message: 'Checkout API lama telah dinonaktifkan. Pembayaran diproses langsung melalui Lynk.id.'
  });
};
