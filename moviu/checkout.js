(function () {
  'use strict';

  var API_BASE = window.MOVIU_CHECKOUT_API_BASE || '/api';
  var busy = false;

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

  function setStatus(node, message, isError) {
    if (!node) return;
    node.hidden = false;
    node.textContent = message;
    node.classList.toggle('error', Boolean(isError));
  }

  document.addEventListener('DOMContentLoaded', function () {
    var statusNode = document.getElementById('checkout-status');
    var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-checkout-plan]'));
    if (!buttons.length) return;

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        if (busy) return;

        var planId = button.getAttribute('data-checkout-plan');
        var originalLabel = button.textContent;
        busy = true;
        buttons.forEach(function (item) {
          item.disabled = true;
        });
        button.textContent = 'Menyiapkan checkout…';
        setStatus(statusNode, 'Membuat pembayaran Sandbox Sumopod…', false);

        fetch(API_BASE + '/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ planId: planId })
        })
          .then(function (response) {
            return response.json().then(function (data) {
              return { status: response.status, data: data };
            });
          })
          .then(function (result) {
            if (!result.data || !result.data.ok) {
              throw new Error(result.data && result.data.message ? result.data.message : 'Checkout gagal dibuat.');
            }

            var user = getStored('moviu_auth_user', null);
            var transaction = {
              id: result.data.orderId,
              orderId: result.data.orderId,
              paymentId: result.data.paymentId,
              userEmail: user && user.email ? user.email : '',
              packageName: result.data.packageName,
              amount: result.data.amount,
              createdAt: Date.now(),
              status: 'pending',
              gateway: 'sumopod-sandbox',
              planId: result.data.planId,
              paymentLinkUrl: result.data.paymentLinkUrl
            };

            var transactions = getStored('moviu_transactions', []);
            if (!Array.isArray(transactions)) transactions = [];
            transactions.unshift(transaction);
            setStored('moviu_transactions', transactions);

            if (!result.data.paymentLinkUrl) {
              setStatus(statusNode, 'Checkout dibuat. Kode pembayaran: ' + (result.data.paymentCode || '-'), false);
              return;
            }

            setStatus(statusNode, 'Checkout dibuat. Mengarahkan ke halaman pembayaran Sumopod…', false);
            window.setTimeout(function () {
              window.location.assign(result.data.paymentLinkUrl);
            }, 700);
          })
          .catch(function (error) {
            setStatus(statusNode, error && error.message ? error.message : 'Checkout belum dapat diproses.', true);
          })
          .then(function () {
            busy = false;
            buttons.forEach(function (item) {
              item.disabled = false;
            });
            button.textContent = originalLabel;
          });
      });
    });
  });
})();
