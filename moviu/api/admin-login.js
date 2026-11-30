'use strict';

const { readBody, json } = require('../lib/http');
const orders = require('../lib/orders');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { ok: false, message: 'Metode tidak diizinkan.' });
  }

  const body = readBody(req);
  const password = String(body.password || '');
  if (!password || password !== orders.getAdminPassword()) {
    return json(res, 401, { ok: false, message: 'Kata sandi admin salah.' });
  }

  return json(res, 200, {
    ok: true,
    token: orders.createAdminToken(),
    expiresIn: 12 * 60 * 60,
    usingDefaultPassword: orders.usingDefaultPassword()
  });
};
