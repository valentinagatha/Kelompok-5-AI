(function () {
  'use strict';

  var API_BASE = window.MOVIU_CHECKOUT_API_BASE || '/api';
  var state = { orderId: '', paymentId: '', mode: '', transaction: null };

  function getStored(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function setStored(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      return;
    }
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function setText(id, value) {
    var node = byId(id);
    if (node) node.textContent = value || '-';
  }

  function show(node, visible) {
    if (node) node.hidden = !visible;
  }

  function setStatus(message, isError) {
    var node = byId('payment-status-box');
    if (!node) return;
    node.textContent = message;
    node.classList.toggle('error', Boolean(isError));
  }

  function formatRupiah(value) {
    return 'Rp' + Number(value || 0).toLocaleString('id-ID');
  }

  function findTransaction(transactions) {
    if (!Array.isArray(transactions)) return null;
    return transactions.find(function (item) {
      return item && ((state.orderId && item.orderId === state.orderId) || (state.paymentId && item.paymentId === state.paymentId));
    }) || null;
  }

  function grantAccess(paidAt) {
    var transaction = state.transaction;
    if (!transaction) return;

    var current = getStored('moviu_product_access', null);
    if (current && current.orderId === transaction.orderId) {
      fillDetail(current);
      setStatus('Pembayaran simulasi berhasil. Akses produk sudah aktif.', false);
      show(byId('payment-pending'), false);
      show(byId('payment-success-actions'), true);
      return;
    }

    var planId = transaction.planId || 'pro';
    var access = {
      orderId: transaction.orderId,
      paymentId: state.paymentId || transaction.paymentId || '',
      planId: planId,
      planName: transaction.packageName || 'Paket Moviu',
      amount: Number(transaction.amount) || 0,
      mode: 'sandbox',
      accessCode: 'MOVIU-' + String(planId).toUpperCase() + '-' + String(transaction.orderId).slice(-8),
      grantedAt: Date.now(),
      paidAt: paidAt || Date.now()
    };

    setStored('moviu_product_access', access);

    var history = getStored('moviu_product_access_history', []);
    if (!Array.isArray(history)) history = [];
    history.unshift(access);
    setStored('moviu_product_access_history', history.slice(0, 20));

    var transactions = getStored('moviu_transactions', []);
    if (Array.isArray(transactions)) {
      transactions.forEach(function (item) {
        if (item && item.orderId === transaction.orderId) {
          item.status = 'success';
          item.paidAt = access.paidAt;
          item.accessCode = access.accessCode;
        }
      });
      setStored('moviu_transactions', transactions);
    }

    fillDetail(access);
    setStatus('Pembayaran simulasi berhasil. Akses produk Moviu telah aktif.', false);
    show(byId('payment-pending'), false);
    show(byId('payment-success-actions'), true);
  }

  function fillDetail(access) {
    var transaction = state.transaction || {};
    setText('detail-plan', access.planName || transaction.packageName);
    setText('detail-amount', formatRupiah(access.amount || transaction.amount));
    setText('detail-order', access.orderId || transaction.orderId);
    setText('detail-payment', access.paymentId || transaction.paymentId);
    setText('detail-access-code', access.accessCode);
    show(byId('payment-detail'), true);
  }

  function checkStatus() {
    state.transaction = findTransaction(getStored('moviu_transactions', []));
    if (!state.orderId && !state.paymentId) {
      setStatus('Tautan konfirmasi tidak lengkap. Kembali ke halaman harga untuk memulai checkout.', true);
      return;
    }
    if (!state.transaction) {
      setStatus('Data transaksi tidak ditemukan di perangkat ini. Silakan ulangi checkout dari halaman harga.', true);
      return;
    }

    if (state.mode === 'local-sandbox' || state.mode === 'sandbox-direct') {
      fillDetail({
        planName: state.transaction.packageName,
        amount: state.transaction.amount,
        orderId: state.transaction.orderId,
        paymentId: state.transaction.paymentId
      });
      setStatus('Mode Sandbox simulasi aktif. Konfirmasi di bawah untuk mengaktifkan akses produk.', false);
      show(byId('payment-pending'), true);
      return;
    }

    setStatus('Memeriksa status pembayaran ke Sumopod…', false);

    var query = '?order_id=' + encodeURIComponent(state.orderId) + '&payment_id=' + encodeURIComponent(state.paymentId);
    fetch(API_BASE + '/payment-status' + query)
      .then(function (response) {
        return response.json();
      })
      .then(function (result) {
        if (result && result.paid === true) {
          grantAccess(result.paidAt);
          return;
        }

        setStatus('Status pembayaran belum terkonfirmasi otomatis. Mode Sandbox memerlukan konfirmasi simulasi.', false);
        show(byId('payment-pending'), true);
      })
      .catch(function () {
        setStatus('Status pembayaran belum dapat diverifikasi otomatis. Gunakan konfirmasi simulasi Sandbox di bawah.', false);
        show(byId('payment-pending'), true);
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var params = new URLSearchParams(window.location.search);
    state.orderId = params.get('order_id') || '';
    state.paymentId = params.get('payment_id') || '';
    state.mode = params.get('mode') || '';

    var recheck = byId('recheck-payment');
    if (recheck) recheck.addEventListener('click', checkStatus);

    var confirmSandbox = byId('confirm-sandbox');
    if (confirmSandbox) {
      confirmSandbox.addEventListener('click', function () {
        grantAccess(Date.now());
      });
    }

    checkStatus();
  });
})();
