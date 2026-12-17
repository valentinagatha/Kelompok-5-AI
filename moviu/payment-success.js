(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var box = document.getElementById('payment-status-box');
    if (!box) return;
    var isPro = false;
    try {
      isPro = localStorage.getItem('moviu_is_pro') === 'true';
    } catch (error) {
      isPro = false;
    }
    if (isPro) {
      box.textContent = 'Paket PRO AKTIF di browser ini. Anda dapat langsung menggunakan aplikasi tanpa batas kuota harian.';
    }
  });
})();
