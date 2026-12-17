'use strict';

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, message: 'Metode tidak diizinkan.' });
  }

  return res.status(410).json({
    ok: false,
    disabled: true,
    status: 'disabled',
    paid: false,
    verified: false,
    provider: 'lynkid',
    message: 'Verifikasi status pembayaran API lama telah dinonaktifkan. Gunakan kode aktivasi Pro dari Lynk.id di aplikasi.'
  });
};
