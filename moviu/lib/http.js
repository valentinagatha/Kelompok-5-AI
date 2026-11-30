'use strict';

const { verifyAdminToken } = require('./orders');

function readBody(req) {
  if (!req || !req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch (error) {
      return {};
    }
  }
  return req.body;
}

function getHeader(req, name) {
  if (!req || !req.headers) return '';
  const value = req.headers[name];
  if (Array.isArray(value)) return String(value[0] || '');
  return String(value || '');
}

function getAdminToken(req) {
  const authorization = getHeader(req, 'authorization');
  if (/^bearer\s+/i.test(authorization)) return authorization.replace(/^bearer\s+/i, '').trim();
  return getHeader(req, 'x-admin-token');
}

function isAdmin(req) {
  return verifyAdminToken(getAdminToken(req));
}

function json(res, status, payload) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(payload);
}

function unauthorized(res) {
  return json(res, 401, { ok: false, message: 'Sesi admin tidak valid. Silakan masuk lagi.' });
}

module.exports = { readBody, getHeader, getAdminToken, isAdmin, json, unauthorized };
