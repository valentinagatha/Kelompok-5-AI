(function () {
  'use strict';

  const LYNK_PRO_CHECKOUT_URL = "https://lynk.id/valentinagatha/14e97ozj63qz";
  window.MOVIU_LYNK_PRO_CHECKOUT_URL = LYNK_PRO_CHECKOUT_URL;

  var PROMO_SLOTS_KEY = 'moviu_launch_promo_slots';
  var PROMO_TOTAL_SLOTS = 100;

  function getStored(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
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

  function syncCheckoutLinks() {
    var selector = '[data-pro-checkout], [data-checkout-plan], a[href*="lynk.id/valentinagatha/14e97ozj63qz"]';
    var nodes = document.querySelectorAll(selector);
    Array.prototype.forEach.call(nodes, function (node) {
      if (node.tagName === 'A') {
        node.href = LYNK_PRO_CHECKOUT_URL;
        node.target = '_blank';
        node.rel = 'noopener noreferrer';
      } else if (node.tagName === 'BUTTON' && !node.dataset.lynkidBound) {
        node.dataset.lynkidBound = '1';
        node.addEventListener('click', function (event) {
          event.preventDefault();
          window.open(LYNK_PRO_CHECKOUT_URL, '_blank', 'noopener,noreferrer');
        });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderPromoSlots();
    syncCheckoutLinks();
  });
})();
