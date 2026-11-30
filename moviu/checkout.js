(function () {
  'use strict';

  var SCRIPT_SRC = document.currentScript ? document.currentScript.src : '';
  var statusNode = null;
  var buttons = [];
  var busy = false;
  var modal = null;
  var buyerModal = null;
  var buyerSubmit = null;
  var redirectTimer = null;
  var currentOrder = null;
  var currentBuyer = null;

  var PLANS = {
    pro: { name: 'Paket Lengkap (Pro)', amount: 49000 },
    shop: { name: 'Paket Toko / Konter HP', amount: 199000 }
  };

  var PROMO_SLOTS_KEY = 'moviu_launch_promo_slots';
  var PROMO_TOTAL_SLOTS = 100;

  function ordersApi() {
    return window.MOVIU_ORDERS || null;
  }

  function formatRupiah(value) {
    return 'Rp' + Number(value || 0).toLocaleString('id-ID');
  }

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

  function todayStamp() {
    var now = new Date();
    return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  }

  function readPromoSlots() {
    var state = getStored(PROMO_SLOTS_KEY, null);
    if (!state || state.date !== todayStamp()) return { date: todayStamp(), remaining: PROMO_TOTAL_SLOTS };
    return {
      date: state.date,
      remaining: Math.min(PROMO_TOTAL_SLOTS, Math.max(1, Number(state.remaining) || 1))
    };
  }

  function renderPromoSlots() {
    var remaining = readPromoSlots().remaining;
    var nodes = document.querySelectorAll('[data-promo-slots]');
    Array.prototype.forEach.call(nodes, function (node) {
      node.textContent = 'Sisa ' + remaining + ' dari ' + PROMO_TOTAL_SLOTS + ' slot promo hari ini';
    });
  }

  function claimPromoSlot(planId) {
    if (planId !== 'pro') return;
    var state = readPromoSlots();
    state.remaining = Math.max(1, state.remaining - 1);
    setStored(PROMO_SLOTS_KEY, state);
    renderPromoSlots();
  }

  function makeId(prefix) {
    return prefix + '-' + Date.now() + '-' + Math.random().toString(16).slice(2, 8).toUpperCase();
  }

  function setStatus(message, isError) {
    if (!statusNode) return;
    statusNode.hidden = false;
    statusNode.textContent = message;
    statusNode.classList.toggle('error', Boolean(isError));
  }

  function apiBases() {
    var list = [];
    if (window.MOVIU_CHECKOUT_API_BASE) {
      list.push(String(window.MOVIU_CHECKOUT_API_BASE).replace(/\/+$/, ''));
    }
    list.push('/api');
    if (SCRIPT_SRC) {
      try {
        list.push(new URL('api/', SCRIPT_SRC).toString().replace(/\/+$/, ''));
      } catch (error) {
        return list;
      }
    }
    return list.filter(function (item, index) {
      return item && list.indexOf(item) === index;
    });
  }

  function readResponse(response) {
    return response.text().then(function (text) {
      var data = null;
      if (text) {
        try {
          data = JSON.parse(text);
        } catch (error) {
          data = null;
        }
      }
      return { status: response.status, data: data };
    });
  }

  function requestCheckout(planId, orderId, buyer) {
    var lastMessage = 'Endpoint checkout belum bisa dihubungi.';
    var lastCode = 'ENDPOINT_UNAVAILABLE';
    var chain = Promise.resolve(null);
    var body = { planId: planId, orderId: orderId, buyer: buyer };

    apiBases().forEach(function (base) {
      chain = chain.then(function (result) {
        if (result) return result;

        return fetch(base + '/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        })
          .then(readResponse)
          .then(function (parsed) {
            if (parsed.data && parsed.data.ok) return parsed.data;

            var message = parsed.data && parsed.data.message ? parsed.data.message : '';
            if (/api key|sumopod_api_key|belum tersedia/i.test(message) || parsed.status === 503) {
              lastCode = 'CONFIG_MISSING';
              lastMessage = message || 'API Key Sandbox Sumopod belum diisi.';
            } else if (parsed.status === 404 || parsed.status === 405) {
              lastCode = 'ENDPOINT_UNAVAILABLE';
              lastMessage = 'Endpoint API checkout belum aktif di host ini.';
            } else {
              lastCode = 'UNKNOWN';
              lastMessage = message || 'Server pembayaran mengirim respons yang belum dikenal (HTTP ' + parsed.status + ').';
            }
            return null;
          })
          .catch(function () {
            lastCode = 'NETWORK_ERROR';
            lastMessage = 'Gagal terhubung ke server pembayaran.';
            return null;
          });
      });
    });

    return chain.then(function (result) {
      if (result) return result;
      var error = new Error(lastMessage);
      error.code = lastCode;
      throw error;
    });
  }

  function storeTransaction(result, mode, buyer, orderId) {
    var user = getStored('moviu_auth_user', null);
    var transaction = {
      id: orderId || result.orderId,
      orderId: orderId || result.orderId,
      paymentId: result.paymentId || '',
      userEmail: (buyer && buyer.email) || (user && user.email) || '',
      buyerName: (buyer && buyer.name) || (user && user.name) || '',
      buyerEmail: (buyer && buyer.email) || (user && user.email) || '',
      buyerPhone: (buyer && buyer.phone) || (user && user.phone) || '',
      packageName: result.packageName,
      amount: result.amount,
      createdAt: Date.now(),
      status: 'PENDING',
      gateway: mode === 'local' ? 'sumopod-sandbox-local' : 'sumopod-sandbox',
      mode: mode === 'local' ? 'sandbox' : 'sandbox',
      planId: result.planId,
      paymentLinkUrl: result.paymentLinkUrl || ''
    };

    var transactions = getStored('moviu_transactions', []);
    if (!Array.isArray(transactions)) transactions = [];
    transactions.unshift(transaction);
    setStored('moviu_transactions', transactions.slice(0, 300));

    var api = ordersApi();
    if (api) {
      api.saveLocal(Object.assign({}, transaction, {
        createdAt: new Date(transaction.createdAt).toISOString(),
        source: mode === 'local' ? 'local-sandbox' : 'checkout'
      }));
    }
  }

  function successUrl(result) {
    return './payment-success.html?order_id=' + encodeURIComponent(result.orderId) + '&payment_id=' + encodeURIComponent(result.paymentId || '') + '&mode=' + (result.paymentLinkUrl ? 'sandbox' : 'sandbox-direct');
  }

  function localCheckout(planId, order, buyer) {
    var plan = PLANS[planId] || PLANS.pro;
    var result = {
      orderId: (order && order.orderId) || makeId('MOVIU-SANDBOX'),
      paymentId: makeId('SANDBOXPAY'),
      packageName: plan.name,
      amount: plan.amount,
      planId: planId,
      paymentLinkUrl: '',
      status: 'PENDING'
    };

    storeTransaction(result, 'local', buyer, result.orderId);
    window.location.assign('./payment-success.html?order_id=' + encodeURIComponent(result.orderId) + '&payment_id=' + encodeURIComponent(result.paymentId) + '&mode=local-sandbox');
  }

  function ensureModal() {
    if (modal) return modal;

    var wrap = document.createElement('div');
    wrap.className = 'checkout-modal';
    wrap.hidden = true;
    wrap.innerHTML =
      '<div class="checkout-modal-backdrop" data-checkout-close></div>' +
      '<div class="checkout-modal-card" role="dialog" aria-modal="true" aria-labelledby="checkout-modal-title">' +
      '<button type="button" class="checkout-modal-close" data-checkout-close aria-label="Tutup">×</button>' +
      '<div class="checkout-modal-icon" id="checkout-modal-icon">✓</div>' +
      '<h3 id="checkout-modal-title">Menyiapkan checkout</h3>' +
      '<p id="checkout-modal-message">Sedang menghubungi Sandbox. Jangan tutup halaman ini, ya.</p>' +
      '<div class="checkout-modal-detail" id="checkout-modal-detail" hidden></div>' +
      '<div class="checkout-modal-actions" id="checkout-modal-actions"></div>' +
      '</div>';

    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (event) {
      if (event.target && event.target.hasAttribute && event.target.hasAttribute('data-checkout-close')) {
        closeModal();
      }
    });

    modal = wrap;
    return wrap;
  }

  function ensureBuyerModal() {
    if (buyerModal) return buyerModal;

    var api = ordersApi();
    var contact = api ? api.getContact() : { name: '', email: '', phone: '' };
    var wrap = document.createElement('div');
    wrap.className = 'checkout-modal';
    wrap.hidden = true;
    wrap.innerHTML =
      '<div class="checkout-modal-backdrop" data-buyer-close></div>' +
      '<div class="checkout-modal-card" role="dialog" aria-modal="true" aria-labelledby="buyer-modal-title">' +
      '<button type="button" class="checkout-modal-close" data-buyer-close aria-label="Tutup">×</button>' +
      '<div class="checkout-modal-icon" id="buyer-modal-icon">✉</div>' +
      '<h3 id="buyer-modal-title">Data pembeli</h3>' +
      '<p id="buyer-modal-message">Isi data singkat ini agar order dan bukti pembayaran bisa dilacak.</p>' +
      '<div class="checkout-modal-detail" id="buyer-modal-detail"></div>' +
      '<form class="buyer-form" id="buyer-form">' +
      '<label class="buyer-field"><span>Nama lengkap</span><input type="text" id="buyer-name" name="name" autocomplete="name" required maxlength="120" placeholder="Nama kamu"></label>' +
      '<label class="buyer-field"><span>Email</span><input type="email" id="buyer-email" name="email" autocomplete="email" required maxlength="160" placeholder="nama@email.com"></label>' +
      '<label class="buyer-field"><span>WhatsApp (opsional)</span><input type="tel" id="buyer-phone" name="phone" autocomplete="tel" maxlength="40" placeholder="08xxxxxxxxxx"></label>' +
      '<div class="buyer-form-error" id="buyer-form-error" hidden></div>' +
      '<button type="submit" class="button button-primary" id="buyer-submit">Lanjut ke Pembayaran →</button>' +
      '</form>' +
      '</div>';

    document.body.appendChild(wrap);

    var nameInput = wrap.querySelector('#buyer-name');
    var emailInput = wrap.querySelector('#buyer-email');
    var phoneInput = wrap.querySelector('#buyer-phone');
    var errorNode = wrap.querySelector('#buyer-form-error');

    if (nameInput) nameInput.value = contact.name || '';
    if (emailInput) emailInput.value = contact.email || '';
    if (phoneInput) phoneInput.value = contact.phone || '';

    wrap.addEventListener('click', function (event) {
      if (event.target && event.target.hasAttribute && event.target.hasAttribute('data-buyer-close')) {
        closeBuyerModal();
      }
    });

    wrap.querySelector('#buyer-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var name = String(nameInput.value || '').trim();
      var email = String(emailInput.value || '').trim();
      var phone = String(phoneInput.value || '').trim();

      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errorNode.hidden = false;
        errorNode.textContent = 'Nama dan email yang valid diperlukan untuk mencatat order.';
        return;
      }

      var buyer = { name: name, email: email.toLowerCase(), phone: phone };
      if (api) api.saveContact(buyer);
      errorNode.hidden = true;
      closeBuyerModal();
      if (typeof buyerSubmit === 'function') buyerSubmit(buyer);
    });

    buyerModal = wrap;
    return wrap;
  }

  function showBuyerForm(planId, onSubmit) {
    var node = ensureBuyerModal();
    var plan = PLANS[planId] || PLANS.pro;
    var detail = node.querySelector('#buyer-modal-detail');
    var errorNode = node.querySelector('#buyer-form-error');

    if (detail) detail.textContent = 'Paket: ' + plan.name + '\nNominal: ' + formatRupiah(plan.amount);
    if (errorNode) errorNode.hidden = true;
    buyerSubmit = onSubmit;
    node.hidden = false;
    document.body.classList.add('checkout-modal-open');
  }

  function closeBuyerModal() {
    if (buyerModal) buyerModal.hidden = true;
    document.body.classList.remove('checkout-modal-open');
    buyerSubmit = null;
  }

  function clearActions(node) {
    var actions = node.querySelector('#checkout-modal-actions');
    while (actions && actions.firstChild) {
      actions.removeChild(actions.firstChild);
    }
  }

  function addAction(node, label, className, onClick, href) {
    var actions = node.querySelector('#checkout-modal-actions');
    if (!actions) return;

    var action = document.createElement(href ? 'a' : 'button');
    action.className = 'button ' + className;
    action.textContent = label;

    if (href) {
      action.href = href;
      action.target = '_blank';
      action.rel = 'noopener';
    } else {
      action.type = 'button';
      action.addEventListener('click', onClick);
    }

    actions.appendChild(action);
  }

  function openModal(title, message, detail, isError) {
    var node = ensureModal();
    var titleNode = node.querySelector('#checkout-modal-title');
    var messageNode = node.querySelector('#checkout-modal-message');
    var detailNode = node.querySelector('#checkout-modal-detail');
    var iconNode = node.querySelector('#checkout-modal-icon');

    if (titleNode) titleNode.textContent = title;
    if (messageNode) messageNode.textContent = message;
    if (iconNode) iconNode.textContent = isError ? '!' : '✓';

    if (detailNode) {
      detailNode.hidden = !detail;
      detailNode.textContent = detail || '';
    }

    document.body.classList.remove('checkout-modal-open');
    clearActions(node);
    node.hidden = false;
    document.body.classList.add('checkout-modal-open');
    return node;
  }

  function closeModal() {
    if (redirectTimer) {
      window.clearTimeout(redirectTimer);
      redirectTimer = null;
    }
    if (modal) modal.hidden = true;
    if (buyerModal) buyerModal.hidden = true;
    document.body.classList.remove('checkout-modal-open');
  }

  function showLoading() {
    var node = openModal('Menyiapkan pembayaran…', 'Sedang mencatat order dan menghubungi Sandbox. Jangan tutup halaman ini, ya.', null, false);
    addAction(node, 'Tutup', 'button-quiet', closeModal);
    return node;
  }

  function showSuccess(node, result) {
    var detail = 'Paket: ' + result.packageName +
      '\nJumlah: ' + formatRupiah(result.amount) +
      '\nNo. pesanan: ' + result.orderId +
      '\nStatus: ' + (result.status || 'PENDING') +
      (result.paymentCode ? '\nKode bayar: ' + result.paymentCode : '');

    if (result.paymentLinkUrl) {
      openModal('Halaman pembayaran siap', 'Kamu akan diarahkan ke halaman pembayaran Sumopod Sandbox.', detail, false);
      addAction(node, 'Buka Halaman Bayar', 'button-primary', null, result.paymentLinkUrl);
      addAction(node, 'Tutup', 'button-quiet', closeModal);
      setStatus('Checkout dibuat. Sedang membuka halaman pembayaran Sumopod…', false);
      redirectTimer = window.setTimeout(function () {
        window.location.assign(result.paymentLinkUrl);
      }, 900);
      return;
    }

    openModal('Konfirmasi Sandbox', 'Sandbox tidak mengirim tautan pembayaran. Lanjut ke halaman konfirmasi untuk mengaktifkan akses.', detail, false);
    addAction(node, 'Lihat Konfirmasi', 'button-primary', function () {
      window.location.assign(successUrl(result));
    });
    addAction(node, 'Tutup', 'button-quiet', closeModal);
    setStatus('Checkout Sandbox dibuat. Kode bayar: ' + (result.paymentCode || '-'), false);
  }

  function showError(node, error, planId) {
    var message = error && error.message ? error.message : 'Checkout belum bisa diproses.';
    var code = error && error.code ? error.code : 'UNKNOWN';

    if (code === 'CONFIG_MISSING' || code === 'ENDPOINT_UNAVAILABLE' || code === 'NETWORK_ERROR') {
      openModal('Simulasi Sandbox aktif', 'Backend pembayaran belum siap. Order tetap tercatat dan kamu akan diarahkan ke konfirmasi Sandbox lokal.', message + '\nUntuk pembayaran sungguhan, set SUMOPOD_API_KEY di environment Vercel.', false);
      addAction(node, 'Lanjut ke Simulasi', 'button-primary', function () {
        localCheckout(planId, currentOrder, currentBuyer);
      });
      addAction(node, 'Batal', 'button-quiet', closeModal);
      setStatus('Backend belum siap. Sedang membuka simulasi Sandbox lokal…', false);
      redirectTimer = window.setTimeout(function () {
        localCheckout(planId, currentOrder, currentBuyer);
      }, 1500);
      return;
    }

    var api = ordersApi();
    if (api && currentOrder) api.updateLocal(currentOrder.orderId, { status: 'FAILED' });

    openModal('Checkout belum tersambung', message, 'Pastikan endpoint /api/checkout aktif dan SUMOPOD_API_KEY tersedia di environment server.', true);
    addAction(node, 'Gunakan Simulasi Sandbox', 'button-primary', function () {
      localCheckout(planId, currentOrder, currentBuyer);
    });
    addAction(node, 'Tutup', 'button-quiet', closeModal);
    setStatus(message, true);
  }

  function startCheckout(planId, button) {
    if (busy) return;

    showBuyerForm(planId, function (buyer) {
      currentBuyer = buyer;
      currentOrder = null;
      claimPromoSlot(planId);
      busy = true;
      buttons.forEach(function (item) {
        item.disabled = true;
      });

      var originalLabel = button && button.tagName === 'BUTTON' ? button.textContent : '';
      if (button && button.tagName === 'BUTTON') {
        button.textContent = 'Mencatat order…';
      }

      setStatus('Order sedang dicatat. Menyiapkan checkout Sandbox Sumopod…', false);
      var modalNode = showLoading();
      var api = ordersApi();
      var plan = PLANS[planId] || PLANS.pro;
      var orderPromise = api
        ? api.createOrder({
          planId: planId,
          packageName: plan.name,
          amount: plan.amount,
          buyer: buyer,
          mode: 'sandbox',
          source: 'checkout'
        })
        : Promise.resolve({
          order: {
            orderId: makeId('MOVIU-SANDBOX'),
            createdAt: new Date().toISOString(),
            buyerName: buyer.name,
            buyerEmail: buyer.email,
            buyerPhone: buyer.phone,
            packageName: plan.name,
            planId: planId,
            amount: plan.amount,
            mode: 'sandbox',
            status: 'PENDING'
          },
          persisted: false
        });

      orderPromise
        .then(function (logged) {
          currentOrder = logged.order;
          return requestCheckout(planId, currentOrder.orderId, buyer).then(function (result) {
            return { result: result, persisted: logged.persisted };
          });
        })
        .then(function (payload) {
          var result = payload.result;
          storeTransaction(result, payload.persisted ? 'api' : 'local', buyer, currentOrder.orderId);
          var apiClient = ordersApi();
          if (apiClient) {
            apiClient.saveLocal(Object.assign({}, currentOrder, {
              status: 'PENDING',
              paymentId: result.paymentId || currentOrder.paymentId || '',
              paymentLinkUrl: result.paymentLinkUrl || '',
              packageName: result.packageName,
              amount: result.amount
            }));
          }
          showSuccess(modalNode, result);
        })
        .catch(function (error) {
          showError(modalNode, error, planId);
        })
        .then(function () {
          busy = false;
          buttons.forEach(function (item) {
            item.disabled = false;
          });
          if (button && button.tagName === 'BUTTON') {
            button.textContent = originalLabel;
          }
        });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    statusNode = document.getElementById('checkout-status');
    buttons = Array.prototype.slice.call(document.querySelectorAll('[data-checkout-plan]'));
    renderPromoSlots();

    buttons.forEach(function (node) {
      var eventName = node.tagName === 'FORM' ? 'submit' : 'click';
      node.addEventListener(eventName, function (event) {
        event.preventDefault();
        startCheckout(node.getAttribute('data-checkout-plan'), node);
      });
    });
  });
})();
