const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');

test('order logger creates, finds, and updates order status', async () => {
  const created = await orders.createOrder({
    planId: 'pro',
    buyerName: 'Uji Admin',
    buyerEmail: 'uji@example.com',
    buyerPhone: '081234567890',
    amount: 49000,
    mode: 'sandbox',
    status: 'PENDING'
  });

  assert.match(created.orderId, /^MOVIU-/);
  assert.equal(created.status, 'PENDING');
  assert.equal(created.buyerEmail, 'uji@example.com');
  assert.equal(created.amount, 49000);

  const found = await orders.findOrder(created.orderId);
  assert.equal(found.orderId, created.orderId);

  const paid = await orders.updateOrder(created.orderId, { status: 'PAID', paidAt: new Date().toISOString() });
  assert.equal(paid.status, 'PAID');
  assert.ok(paid.paidAt);

  const all = await orders.getAllOrders();
  assert.ok(all.some((order) => order.orderId === created.orderId && order.status === 'PAID'));
});

test('order status normalization accepts gateway and legacy values', () => {
  assert.equal(orders.normalizeStatus('success'), 'PAID');
  assert.equal(orders.normalizeStatus('COMPLETED'), 'PAID');
  assert.equal(orders.normalizeStatus('cancelled'), 'FAILED');
  assert.equal(orders.normalizeStatus('unknown-status'), 'PENDING');
});

test('admin token is issued and verified against admin password', () => {
  const token = orders.createAdminToken();
  assert.equal(orders.verifyAdminToken(token), true);
  assert.equal(orders.verifyAdminToken(token + 'x'), false);
  assert.equal(orders.verifyAdminToken('invalid.token'), false);
});

test('local order sync creates missing orders', async () => {
  const localOrder = {
    orderId: 'MOVIU-SYNC-TEST-001',
    createdAt: new Date().toISOString(),
    buyerName: 'Sinkron Lokal',
    buyerEmail: 'sinkron@example.com',
    packageName: 'Paket Lengkap (Pro)',
    amount: 49000,
    mode: 'sandbox',
    status: 'PAID'
  };

  const result = await orders.syncOrders([localOrder]);
  assert.equal(result.received, 1);
  const found = await orders.findOrder(localOrder.orderId);
  assert.equal(found.status, 'PAID');
});
