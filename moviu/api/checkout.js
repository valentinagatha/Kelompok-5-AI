'use strict';

const { createCheckout, PublicError } = require('../lib/sumopod');

function readBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch (error) {
      return {};
    }
  }
  return req.body;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, message: 'Metode tidak diizinkan.' });
  }

  try {
    const body = readBody(req);
    const result = await createCheckout(body.planId, req);
    return res.status(200).json(Object.assign({ ok: true, mode: 'sandbox' }, result));
  } catch (error) {
    const status = error instanceof PublicError ? error.statusCode : 500;
    const message = error instanceof PublicError ? error.publicMessage : 'Checkout belum dapat diproses.';
    return res.status(status).json({ ok: false, message });
  }
};
