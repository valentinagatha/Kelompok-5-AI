(function (global) {
  'use strict';

  var STORAGE_KEY = 'moviu_orders';
  var CONTACT_KEY = 'moviu_buyer_contact';
  var SCRIPT_SRC = document.currentScript ? document.currentScript.src : '';
  var ALLOWED = ['PENDING', 'PAID', 'FAILED'];

  function apiBases() {
    var list = [];
    if (global.MOVIU_CHECKOUT_API_BASE) list.push(String(global.MOVIU_CHECKOUT_API_BASE).replace(/\/+$/, ''));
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
        try { data = JSON.parse(text); } catch (error) { data = null; }
      }
      return { status: response.status, data: data };
    });
  }

  function request(apiPath, options) {
    var config = options || {};
    var lastStatus = 0;
    var chain = Promise.resolve(null);

    apiBases().forEach(function (base) {
      chain = chain.then(function (result) {
        if (result) return result;

        var headers = { 'Content-Type': 'application/json' };
        if (config.token) headers.Authorization = 'Bearer ' + config.token;

        var init = { method: config.method || 'GET', headers: headers };
        if (config.body !== undefined) init.body = JSON.stringify(config.body);

        return fetch(base + apiPath, init)
          .then(readResponse)
          .then(function (parsed) {
            lastStatus = parsed.status;
            if (parsed.status < 400 && parsed.data && parsed.data.ok !== false) return parsed.data;
            return null;
          })
          .catch(function () {
            return null;
          });
      });
    });

    return chain.then(function (result) {
      if (result) return result;
      var error = new Error('Endpoint Moviu tidak tersedia.');
      error.status = lastStatus;
      throw error;
    });
  }

  function makeOrderId() {
    return 'MOVIU-' + Date.now() + '-' + Math.random().toString(16).slice(2, 8).toUpperCase();
  }

  function normalizeStatus(value) {
    var status = String(value || '').toUpperCase();
    if (status === 'SUCCESS' || status === 'COMPLETED' || status === 'SUCCEEDED') return 'PAID';
    if (status === 'CANCELLED' || status === 'CANCELED' || status === 'EXPIRED') return 'FAILED';
    return ALLOWED.indexOf(status) !== -1 ? status : 'PENDING';
  }

  function normalize(raw) {
    var source = raw || {};
    return {
      id: source.id || source.orderId || source.order_id || makeOrderId(),
      orderId: source.orderId || source.order_id || source.id || makeOrderId(),
      createdAt: source.createdAt || source.created_at || Date.now(),
      buyerName: source.buyerName || source.buyer_name || source.name || '',
      buyerEmail: String(source.buyerEmail || source.buyer_email || source.email || '').toLowerCase(),
      buyerPhone: source.buyerPhone || source.buyer_phone || source.phone || source.whatsapp || '',
      planId: source.planId || source.plan_id || 'pro',
      packageName: source.packageName || source.package_name || 'Paket Moviu',
      amount: Number(source.amount) || 0,
      mode: String(source.mode || 'sandbox').toLowerCase() === 'live' ? 'live' : 'sandbox',
      status: normalizeStatus(source.status),
      paymentId: source.paymentId || source.payment_id || '',
      paymentLinkUrl: source.paymentLinkUrl || source.payment_link_url || '',
      paidAt: source.paidAt || source.paid_at || null,
      source: source.source || 'checkout'
    };
  }

  function getStored(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function setStored(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }

  function getLocal() {
    var orders = getStored(STORAGE_KEY, []);
    if (!Array.isArray(orders)) return [];
    return orders.map(normalize).sort(function (a, b) {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  function saveLocal(order) {
    var normalized = normalize(order);
    var orders = getLocal().filter(function (item) {
      return item.orderId !== normalized.orderId;
    });
    orders.unshift(normalized);
    setStored(STORAGE_KEY, orders.slice(0, 300));
    return normalized;
  }

  function updateLocal(orderId, patch) {
    var orders = getLocal();
    var index = -1;
    orders.forEach(function (item, position) {
      if (item.orderId === orderId) index = position;
    });
    if (index === -1) return null;
    orders[index] = normalize(Object.assign({}, orders[index], patch));
    setStored(STORAGE_KEY, orders);
    return orders[index];
  }

  function mergeLocal(serverOrders) {
    var byId = {};

    getLocal().forEach(function (order) {
      byId[order.orderId] = order;
    });

    (serverOrders || []).forEach(function (raw) {
      var order = normalize(raw);
      var local = byId[order.orderId];
      if (!local || order.status === 'PAID' || local.status !== 'PAID') {
        byId[order.orderId] = order;
      }
    });

    return Object.keys(byId).map(function (key) {
      return byId[key];
    }).sort(function (a, b) {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  function createOrder(payload) {
    return request('/orders', {
      method: 'POST',
      body: payload
    }).then(function (data) {
      return { order: saveLocal(data.order), persisted: true };
    }).catch(function () {
      var fallback = normalize(Object.assign({}, payload, {
        status: 'PENDING',
        createdAt: Date.now(),
        source: 'local-fallback'
      }));
      return { order: saveLocal(fallback), persisted: false };
    });
  }

  function notifyPaid(payload) {
    return request('/webhook', {
      method: 'POST',
      body: Object.assign({ status: 'paid' }, payload)
    }).catch(function () {
      return null;
    });
  }

  function syncLocal(orders, token) {
    return request('/orders', {
      method: 'POST',
      body: { orders: orders },
      token: token
    });
  }

  function getContact() {
    var contact = getStored(CONTACT_KEY, null);
    if (contact && typeof contact === 'object') return contact;
    var user = getStored('moviu_auth_user', null);
    if (user && typeof user === 'object') {
      return { name: user.name || '', email: user.email || '', phone: user.phone || '' };
    }
    return { name: '', email: '', phone: '' };
  }

  function saveContact(contact) {
    setStored(CONTACT_KEY, contact);
  }

  function formatRupiah(value) {
    return 'Rp' + Number(value || 0).toLocaleString('id-ID');
  }

  function formatDate(value) {
    if (!value) return '-';
    var date = new Date(value);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }

  global.MOVIU_ORDERS = {
    apiBases: apiBases,
    request: request,
    normalize: normalize,
    normalizeStatus: normalizeStatus,
    makeOrderId: makeOrderId,
    getLocal: getLocal,
    saveLocal: saveLocal,
    updateLocal: updateLocal,
    mergeLocal: mergeLocal,
    createOrder: createOrder,
    notifyPaid: notifyPaid,
    syncLocal: syncLocal,
    getContact: getContact,
    saveContact: saveContact,
    formatRupiah: formatRupiah,
    formatDate: formatDate
  };
})(window);
