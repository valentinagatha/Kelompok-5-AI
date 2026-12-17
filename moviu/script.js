(function () {
  'use strict';

  const core = window.MoviuTransfer;
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  const CATEGORY_ICONS = {
    photos: '▧',
    videos: '▣',
    contacts: '◉',
    calendar: '▦',
    documents: '▤',
    other: '⋯'
  };

  const USAGE_STORAGE_KEY = 'moviu_free_usage';
  const FREE_LIMITS = Object.freeze({
    runsPerDay: 3,
    maxFilesPerRun: 10,
    maxFileBytes: 25 * 1024 * 1024,
    maxTotalBytes: 100 * 1024 * 1024
  });

  const REFERRAL_BONUS_RUNS = 2;
  const VALID_PRO_CODES = ["MOVIU-PRO-2026"];
  const PRO_STATUS_STORAGE_KEY = 'moviu_is_pro';
  const REFERRAL_URL = 'https://moviu-app.vercel.app?ref=share';
  const REFERRAL_SHARE_TEXT = 'Pindah data ganti HP tanpa drama pakai Moviu. Diproses 100% di perangkat sendiri, tanpa upload ke server. Coba gratis 3 proses/hari di ' + REFERRAL_URL;
  const FREE_WATERMARK = 'Diproses dengan Moviu (moviu-app.vercel.app)';

  const SIMULATION_DATA = [
    { id: 'photos', name: 'Foto', icon: '▧', count: 1284, size: 3.2 * 1024 * 1024 * 1024, failed: 0, reason: '' },
    { id: 'videos', name: 'Video', icon: '▣', count: 86, size: 4.6 * 1024 * 1024 * 1024, failed: 3, reason: '3 video contoh (format lama) perlu konversi ke MP4 di HP baru.' },
    { id: 'contacts', name: 'Kontak', icon: '◉', count: 342, size: 22 * 1024 * 1024, failed: 0, reason: '' },
    { id: 'calendar', name: 'Kalender', icon: '▦', count: 18, size: 10 * 1024 * 1024, failed: 0, reason: '' },
    { id: 'documents', name: 'Dokumen', icon: '▤', count: 56, size: 1.1 * 1024 * 1024 * 1024, failed: 1, reason: '1 berkas teks berkarakter khusus dilewati.' }
  ];

  let currentMode = 'files'; // 'files' or 'sim'
  let selectedFiles = [];
  let selectedCategories = new Set();
  let packagedFiles = [];
  let transferZip = null;
  let packageBusy = false;
  let downloadUrl = null;
  let toastTimer = null;

  // Simulation mode states
  let simCloudConnected = false;
  let simSelectedCategories = new Set(SIMULATION_DATA.map((d) => d.id));
  let simTransferState = core ? core.createTransferState(0) : { progress: 0, connected: true, interrupted: false, resumed: false };
  let simTimer = null;

  function showToast(message) {
    const toast = $('#toast');
    const toastText = $('#toast-text');
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }

  function isValidProCode(rawCode) {
    const normalized = String(rawCode || '').trim().toUpperCase();
    if (!normalized) return false;
    return VALID_PRO_CODES.some((code) => String(code).trim().toUpperCase() === normalized);
  }

  function setProStatus(active) {
    try {
      if (active) {
        localStorage.setItem(PRO_STATUS_STORAGE_KEY, 'true');
      } else {
        localStorage.removeItem(PRO_STATUS_STORAGE_KEY);
      }
    } catch (error) {}
  }

  function renderProductAccess() {
    const badge = $('#plan-access-badge');
    if (!badge) return;

    if (!hasProAccess()) {
      badge.hidden = true;
      return;
    }

    const label = $('#plan-access-label');
    if (label) label.textContent = 'PRO AKTIF';
    badge.hidden = false;
  }

  function getProductAccess() {
    try {
      return JSON.parse(localStorage.getItem('moviu_product_access') || 'null');
    } catch (error) {
      return null;
    }
  }

  function hasProAccess() {
    try {
      if (localStorage.getItem(PRO_STATUS_STORAGE_KEY) === 'true') return true;
    } catch (error) {}
    const access = getProductAccess();
    return Boolean(access && access.orderId);
  }

  function todayKey() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
  }

  function readFreeUsage() {
    const date = todayKey();
    let stored = null;
    try {
      stored = JSON.parse(localStorage.getItem(USAGE_STORAGE_KEY) || 'null');
    } catch (error) {
      stored = null;
    }
    if (!stored || stored.date !== date) {
      return { date, runs: 0, bonusRuns: 0, referralClaimed: false };
    }
    const referralClaimed = Boolean(stored.referralClaimed);
    return {
      date,
      runs: Math.max(0, Number(stored.runs) || 0),
      bonusRuns: referralClaimed ? REFERRAL_BONUS_RUNS : 0,
      referralClaimed
    };
  }

  function dailyRunAllowance(usage) {
    return FREE_LIMITS.runsPerDay + (Number(usage && usage.bonusRuns) || 0);
  }

  function writeFreeUsage(usage) {
    try {
      localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify(usage));
    } catch (error) {
      showToast('Penyimpanan penuh. Kuota mungkin nggak tercatat setelah dimuat ulang.');
    }
  }

  function validateFreeSelection(files) {
    if (hasProAccess()) return null;
    const usage = readFreeUsage();
    const allowance = dailyRunAllowance(usage);
    if (usage.runs >= allowance) {
      return `Kuota gratis habis (${allowance} proses per hari). Paket Pro Rp49.000 dibayar sekali dan memberi proses tanpa batas.`;
    }
    if (files.length > FREE_LIMITS.maxFilesPerRun) {
      return `Paket gratis hanya mendukung ${FREE_LIMITS.maxFilesPerRun} berkas per proses. Paket Pro mendukung banyak berkas sekaligus.`;
    }
    for (const file of files) {
      if ((Number(file.size) || 0) > FREE_LIMITS.maxFileBytes) {
        return `Paket gratis hanya mendukung berkas hingga ${formatBytes(FREE_LIMITS.maxFileBytes)}. Paket Pro mendukung berkas berukuran besar.`;
      }
    }
    const totalBytes = files.reduce((sum, file) => sum + (Number(file.size) || 0), 0);
    if (totalBytes > FREE_LIMITS.maxTotalBytes) {
      return `Paket gratis hanya mendukung total ${formatBytes(FREE_LIMITS.maxTotalBytes)} per proses. Paket Pro mendukung ekspor lebih besar.`;
    }
    return null;
  }

  function consumeFreeRun() {
    if (hasProAccess()) return true;
    const usage = readFreeUsage();
    const allowance = dailyRunAllowance(usage);
    if (usage.runs >= allowance) {
      showUpgradeModal(`Kuota gratis habis (${allowance} proses/hari). Pro Rp49.000 dibayar sekali, lanjut tanpa tunggu.`);
      return false;
    }
    usage.runs += 1;
    writeFreeUsage(usage);
    renderUsageIndicator();
    return true;
  }

  function renderUsageIndicator() {
    const banner = $('#quota-banner');
    if (!banner) return;
    const text = $('#quota-text');
    const upgrade = $('#quota-upgrade');
    const isPro = hasProAccess();
    const usage = readFreeUsage();
    const allowance = dailyRunAllowance(usage);
    banner.classList.toggle('exhausted', !isPro && usage.runs >= allowance);
    if (upgrade) upgrade.hidden = isPro;
    if (upgrade) upgrade.hidden = isPro;
    $$('[data-share-referral]').forEach((button) => { button.hidden = isPro; });
    $$('[data-open-activation]').forEach((button) => { button.hidden = isPro; });
    const quotaNote = banner.querySelector('.lynk-payment-note');
    if (quotaNote) quotaNote.hidden = isPro;
    const quotaReferralNote = banner.querySelector('[data-referral-status]');
    if (quotaReferralNote) quotaReferralNote.hidden = isPro;
    $$('[data-referral-status]').forEach((node) => {
      node.textContent = usage.referralClaimed
        ? `✓ Bonus +${REFERRAL_BONUS_RUNS} kuota sudah masuk hari ini. Anda boleh bagikan lagi untuk membantu teman.`
        : `Bagikan sekali sehari untuk +${REFERRAL_BONUS_RUNS} kuota ekstra.`;
    });
    if (!text) return;
    if (isPro) {
      text.textContent = 'Paket Pro aktif · proses tanpa batas harian.';
      return;
    }
    const remaining = Math.max(0, allowance - usage.runs);
    text.textContent = `Kuota gratis Anda: ${remaining}/${allowance} proses · maksimal ${FREE_LIMITS.maxFilesPerRun} berkas · total ${formatBytes(FREE_LIMITS.maxTotalBytes)}`;
  }

  function buildReferralShareLinks() {
    const encoded = encodeURIComponent(REFERRAL_SHARE_TEXT);
    const whatsapp = $('#referral-wa');
    const twitter = $('#referral-x');
    if (whatsapp) whatsapp.href = `https://wa.me/?text=${encoded}`;
    if (twitter) twitter.href = `https://twitter.com/intent/tweet?text=${encoded}`;
  }

  function openReferralModal() {
    const modal = $('#referral-modal');
    if (!modal) return;
    buildReferralShareLinks();
    modal.hidden = false;
    document.body.classList.add('referral-modal-open');
  }

  function closeReferralModal() {
    const modal = $('#referral-modal');
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove('referral-modal-open');
  }

  function claimReferralBonus() {
    if (hasProAccess()) return;
    const usage = readFreeUsage();
    if (usage.referralClaimed) {
      showToast(`Bonus +${REFERRAL_BONUS_RUNS} kuota sudah masuk. Terima kasih telah membagikan Moviu!`);
      return;
    }
    usage.referralClaimed = true;
    usage.bonusRuns = REFERRAL_BONUS_RUNS;
    writeFreeUsage(usage);
    renderUsageIndicator();
    showToast(`+${REFERRAL_BONUS_RUNS} kuota gratis ditambahkan. Terima kasih telah membagikan Moviu!`);
  }

  function freeWatermarkOptions() {
    return hasProAccess() ? {} : { watermarkText: FREE_WATERMARK };
  }

  function showUpgradeModal(reason) {
    const modal = $('#upgrade-modal');
    if (!modal) return;
    const text = $('#upgrade-reason');
    if (text) text.textContent = reason || 'Fitur ini tersedia di Paket Pro. Ambil Pro Rp49.000 untuk melanjutkan.';
    modal.hidden = false;
    document.body.classList.add('upgrade-modal-open');
  }

  function closeUpgradeModal() {
    const modal = $('#upgrade-modal');
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove('upgrade-modal-open');
  }

  function openActivationModal() {
    const modal = $('#activation-modal');
    if (!modal) return;
    const input = $('#activation-code-input');
    const errorBox = $('#activation-error');
    if (errorBox) {
      errorBox.textContent = '';
      errorBox.hidden = true;
    }
    if (input) input.value = '';
    modal.hidden = false;
    document.body.classList.add('activation-modal-open');
    if (input) {
      setTimeout(() => input.focus(), 50);
    }
  }

  function closeActivationModal() {
    const modal = $('#activation-modal');
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove('activation-modal-open');
  }

  function setupActivationHandlers() {
    $$('[data-open-activation]').forEach((button) => {
      button.addEventListener('click', () => {
        closeUpgradeModal();
        openActivationModal();
      });
    });

    $$('[data-activation-close]').forEach((button) => {
      button.addEventListener('click', closeActivationModal);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        const modal = $('#activation-modal');
        if (modal && !modal.hidden) closeActivationModal();
      }
    });

    const form = $('#activation-form');
    if (form) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = $('#activation-code-input');
        const errorBox = $('#activation-error');
        const rawCode = input ? input.value : '';

        if (!isValidProCode(rawCode)) {
          if (errorBox) {
            errorBox.textContent = 'Kode tidak ditemukan, cek kembali pesan/email pembelian dari Lynk.id';
            errorBox.hidden = false;
          }
          if (input) input.focus();
          return;
        }

        setProStatus(true);
        if (errorBox) {
          errorBox.textContent = '';
          errorBox.hidden = true;
        }
        closeActivationModal();
        renderProductAccess();
        renderUsageIndicator();
        if ($('#picked-file-list')) {
          renderPickedFiles();
        }
        showToast('Kode aktivasi valid! PRO AKTIF tanpa batas kuota harian.');
      });
    }
  }

  function formatBytes(bytes) {
    const value = Number(bytes) || 0;
    if (value < 1024) return `${value} B`;
    if (value < 1024 * 1024) return `${(value / 1024).toLocaleString('id-ID', { maximumFractionDigits: 1 })} KB`;
    if (value < 1024 * 1024 * 1024) return `${(value / (1024 * 1024)).toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB`;
    return `${(value / (1024 * 1024 * 1024)).toLocaleString('id-ID', { maximumFractionDigits: 2 })} GB`;
  }

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function setMode(mode) {
    if (mode === 'sim' && !hasProAccess()) {
      showUpgradeModal('Simulasi banyak HP tersedia di Paket Pro. Ambil Pro Rp49.000 untuk mencoba.');
      return;
    }
    currentMode = mode;
    const isFiles = mode === 'files';
    $('#tab-mode-files').classList.toggle('active', isFiles);
    $('#tab-mode-files').setAttribute('aria-selected', isFiles ? 'true' : 'false');
    $('#tab-mode-sim').classList.toggle('active', !isFiles);
    $('#tab-mode-sim').setAttribute('aria-selected', !isFiles ? 'true' : 'false');

    $('#mode-files-content').hidden = !isFiles;
    $('#mode-sim-content').hidden = isFiles;

    if (isFiles) {
      $('#to-review').disabled = selectedFiles.length === 0;
    } else {
      $('#to-review').disabled = !simCloudConnected;
    }
  }

  function goToStep(step) {
    $$('[data-step]').forEach((section) => {
      section.hidden = Number(section.dataset.step) !== step;
    });

    $$('[data-step-indicator]').forEach((indicator) => {
      const number = Number(indicator.dataset.stepIndicator);
      indicator.classList.toggle('active', number === step);
      indicator.classList.toggle('done', number < step);
      indicator.querySelector('span').textContent = number < step ? '✓' : String(number);
    });

    const src = $('#source-device') ? $('#source-device').value : 'HP asal';
    const tgt = $('#target-device') ? $('#target-device').value : 'HP tujuan';
    const badge = $('#scan-device-badge');
    if (badge) badge.textContent = `${src} ➔ ${tgt}`;

    if (step === 2) renderReview();
    if (step === 3) renderSelection();
    if (step === 4) handleStep4Enter();
    if (step === 5) renderStep5Results();
  }

  function createFileRow(file, index, removable) {
    const row = makeElement('div', removable ? 'picked-file-row' : 'review-file-row');
    const category = core.classifyFile(file);
    row.append(makeElement('span', 'file-row-icon', CATEGORY_ICONS[category] || '⋯'));
    const copy = makeElement('span', 'file-row-copy');
    copy.append(makeElement('strong', '', file.name || 'Berkas tanpa nama'));
    copy.append(makeElement('small', '', `${core.CATEGORY_LABELS[category] || 'Lainnya'} · ${file.type || 'format berkas'}`));
    row.append(copy, makeElement('span', 'file-row-size', formatBytes(file.size)));

    if (removable) {
      const remove = makeElement('button', 'remove-file', '×');
      remove.type = 'button';
      remove.setAttribute('aria-label', `Hapus ${file.name || 'berkas'} dari pilihan`);
      remove.dataset.removeFile = String(index);
      row.append(remove);
    }
    return row;
  }

  function renderPickedFiles() {
    const list = $('#picked-file-list');
    list.replaceChildren();
    selectedFiles.forEach((file, index) => list.append(createFileRow(file, index, true)));
    $('#clear-files').hidden = selectedFiles.length === 0;
    if (currentMode === 'files') {
      $('#to-review').disabled = selectedFiles.length === 0 || Boolean(validateFreeSelection(selectedFiles));
    }
    const totalBytes = selectedFiles.reduce((total, file) => total + (Number(file.size) || 0), 0);
    $('#file-selection-status').textContent = selectedFiles.length
      ? `${selectedFiles.length.toLocaleString('id-ID')} berkas dipilih · ${formatBytes(totalBytes)}`
      : 'Belum ada berkas dipilih.';
  }

  function addFiles(fileList) {
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;
    const seen = new Set(selectedFiles.map((f) => `${f.name}\u0000${f.size}\u0000${f.lastModified || 0}`));
    const additions = [];
    for (const file of incoming) {
      const key = `${file.name}\u0000${file.size}\u0000${file.lastModified || 0}`;
      if (!seen.has(key)) {
        additions.push(file);
        seen.add(key);
      }
    }
    if (!additions.length) return;
    const nextFiles = selectedFiles.concat(additions);
    const restriction = validateFreeSelection(nextFiles);
    if (restriction) {
      showUpgradeModal(restriction);
      return;
    }
    selectedFiles = nextFiles;
    renderPickedFiles();
    $('#file-input').value = '';
    showToast(`${additions.length} berkas masuk daftar.`);
  }

  function loadSampleData() {
    if (!core || typeof core.createSampleFiles !== 'function') return;
    const samples = core.createSampleFiles();
    addFiles(samples);
    showToast('5 berkas contoh (kontak, kalender, CSV, catatan, foto) siap digunakan!');
  }

  function renderReview() {
    const grid = $('#scan-grid');
    grid.replaceChildren();
    const list = $('#review-file-list');
    list.replaceChildren();

    if (currentMode === 'files') {
      const summary = core.summarizeFiles(selectedFiles);
      for (const id of core.CATEGORY_ORDER) {
        const item = summary[id];
        const card = makeElement('div', 'scan-card');
        card.append(makeElement('span', 'scan-icon', CATEGORY_ICONS[id]));
        card.append(makeElement('strong', '', item.count.toLocaleString('id-ID')));
        card.append(makeElement('span', '', core.CATEGORY_LABELS[id]));
        card.append(makeElement('small', '', formatBytes(item.bytes)));
        grid.append(card);
      }
      selectedFiles.forEach((file, index) => list.append(createFileRow(file, index, false)));
    } else {
      // Simulation mode
      for (const item of SIMULATION_DATA) {
        const card = makeElement('div', 'scan-card');
        card.append(makeElement('span', 'scan-icon', item.icon));
        card.append(makeElement('strong', '', item.count.toLocaleString('id-ID')));
        card.append(makeElement('span', '', item.name));
        card.append(makeElement('small', '', formatBytes(item.size)));
        grid.append(card);
      }
      const simNotice = makeElement('div', 'review-file-row');
      simNotice.append(
        makeElement('span', 'file-row-icon', '✦'),
        makeElement('span', 'file-row-copy', makeElement('strong', '', 'Data contoh dari cloud Google/iCloud sudah terhubung.'))
      );
      list.append(simNotice);
    }
  }

  function selectedFileSet() {
    return selectedFiles.filter((file) => selectedCategories.has(core.classifyFile(file)));
  }

  function updateSelectionSummary() {
    if (currentMode === 'files') {
      const files = selectedFileSet();
      const total = files.reduce((sum, file) => sum + (Number(file.size) || 0), 0);
      $('#selected-size').textContent = `${formatBytes(total)} · ${files.length.toLocaleString('id-ID')} berkas dipilih`;
      $('#prepare-transfer').disabled = files.length === 0 || packageBusy;
    } else {
      const active = SIMULATION_DATA.filter((d) => simSelectedCategories.has(d.id));
      const total = active.reduce((sum, d) => sum + d.size, 0);
      const totalCount = active.reduce((sum, d) => sum + d.count, 0);
      $('#selected-size').textContent = `${formatBytes(total)} · ${totalCount.toLocaleString('id-ID')} item dipilih`;
      $('#prepare-transfer').disabled = active.length === 0;
    }
  }

  function renderSelection() {
    const list = $('#selection-list');
    list.replaceChildren();

    if (currentMode === 'files') {
      const summary = core.summarizeFiles(selectedFiles);
      selectedCategories = new Set(core.CATEGORY_ORDER.filter((id) => summary[id].count > 0));

      for (const id of core.CATEGORY_ORDER) {
        const item = summary[id];
        if (!item.count) continue;
        const label = makeElement('label', 'selection-row');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = id;
        checkbox.checked = true;
        checkbox.addEventListener('change', () => {
          if (checkbox.checked) selectedCategories.add(id);
          else selectedCategories.delete(id);
          updateSelectionSummary();
        });

        const icon = makeElement('span', 'selection-icon', CATEGORY_ICONS[id]);
        icon.setAttribute('aria-hidden', 'true');
        const copy = makeElement('span', 'selection-name');
        copy.append(
          makeElement('strong', '', core.CATEGORY_LABELS[id]),
          makeElement('small', '', `${item.count.toLocaleString('id-ID')} berkas · ${formatBytes(item.bytes)}`)
        );
        label.append(checkbox, icon, copy, makeElement('span', 'selection-count', formatBytes(item.bytes)));
        list.append(label);
      }
    } else {
      // Simulation mode
      simSelectedCategories = new Set(SIMULATION_DATA.map((d) => d.id));
      for (const item of SIMULATION_DATA) {
        const label = makeElement('label', 'selection-row');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = item.id;
        checkbox.checked = true;
        checkbox.addEventListener('change', () => {
          if (checkbox.checked) simSelectedCategories.add(item.id);
          else simSelectedCategories.delete(item.id);
          updateSelectionSummary();
        });

        const icon = makeElement('span', 'selection-icon', item.icon);
        icon.setAttribute('aria-hidden', 'true');
        const copy = makeElement('span', 'selection-name');
        copy.append(
          makeElement('strong', '', item.name),
          makeElement('small', '', `${item.count.toLocaleString('id-ID')} item · ${formatBytes(item.size)}`)
        );
        label.append(checkbox, icon, copy, makeElement('span', 'selection-count', formatBytes(item.size)));
        list.append(label);
      }
    }
    updateSelectionSummary();
  }

  function handleStep4Enter() {
    if (currentMode === 'sim' && !hasProAccess()) {
      showUpgradeModal('Simulasi banyak HP tersedia di Paket Pro. Ambil Pro Rp49.000 untuk mencoba.');
      goToStep(3);
      return;
    }
    if (currentMode === 'files') {
      const restriction = validateFreeSelection(selectedFiles);
      if (restriction) {
        showUpgradeModal(restriction);
        goToStep(3);
        return;
      }
      if (!consumeFreeRun()) {
        goToStep(3);
        return;
      }
    }
    $('#category-progress-wrap').hidden = currentMode !== 'sim';
    if (currentMode === 'files') {
      executeRealFilePackaging();
    } else {
      executeSimulatedTransfer();
    }
  }

  function showRealProgress(loaded, total, complete, currentName) {
    const percent = complete ? 100 : (total > 0 ? Math.min(99, Math.floor((loaded / total) * 100)) : 0);
    $('#progress-number').textContent = `${percent}%`;
    $('#overall-bar').style.width = `${percent}%`;
    $('#package-current').textContent = complete
      ? 'ZIP selesai disiapkan dan diperiksa.'
      : `Menyiapkan ${currentName || 'berkas…'} · ${formatBytes(loaded)} dari ${formatBytes(total)}`;
  }

  function packageFilename() {
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    return `Moviu-paket-${date}.zip`;
  }

  async function executeRealFilePackaging() {
    if (packageBusy) return;
    packagedFiles = selectedFileSet();
    if (!packagedFiles.length) return;

    packageBusy = true;
    transferZip = null;
    $('#to-download').disabled = true;
    $('#back-selection').disabled = true;
    $('#package-error').hidden = true;
    $('#package-error').textContent = '';
    $('#connection-lost').hidden = true;

    $('#transfer-heading').textContent = 'Menyiapkan ZIP';
    $('#transfer-caption').textContent = `${packagedFiles.length.toLocaleString('id-ID')} berkas diproses di perangkat Anda.`;
    $('#progress-number').textContent = '0%';
    $('#overall-bar').style.width = '0%';
    $('#package-current').textContent = 'Menyiapkan folder…';

    try {
      transferZip = await core.createTransferZip(packagedFiles, (progress) => {
        showRealProgress(progress.loaded, progress.total, progress.complete, progress.name);
      }, freeWatermarkOptions());
      $('#transfer-heading').textContent = 'ZIP siap!';
      $('#transfer-caption').textContent = `${packagedFiles.length.toLocaleString('id-ID')} berkas masuk ZIP standar Moviu.`;
      $('#to-download').disabled = false;
      $('#back-selection').disabled = false;
      showToast('✓ ZIP selesai dibuat!');
    } catch (error) {
      $('#transfer-heading').textContent = 'Gagal mengemas';
      $('#package-error').textContent = error && error.message ? error.message : 'Ada kendala saat memproses. Coba lagi.';
      $('#package-error').hidden = false;
      $('#back-selection').disabled = false;
    } finally {
      packageBusy = false;
    }
  }

  function updateSimUI() {
    const progress = Math.round(simTransferState.progress);
    $('#progress-number').textContent = `${progress}%`;
    $('#overall-bar').style.width = `${progress}%`;
    $('#package-current').textContent = simTransferState.resumed
      ? `Melanjutkan simulasi (${progress}%)…`
      : `Menyalin berkas (${progress}%)…`;

    const categoryBox = $('#category-progress');
    if (categoryBox) {
      const active = SIMULATION_DATA.filter((d) => simSelectedCategories.has(d.id));
      categoryBox.innerHTML = active.map((d) => `
        <div class="category-line">
          <span>${d.name}</span>
          <div class="category-track"><span style="width: ${progress}%;"></span></div>
          <em>${progress}%</em>
        </div>
      `).join('');
    }
  }

  function interruptSimTransfer() {
    clearInterval(simTimer);
    simTransferState = core.disconnectTransfer(simTransferState);
    $('#transfer-heading').textContent = 'Koneksi putus di 60% (simulasi)';
    $('#transfer-caption').textContent = 'Ini bagian dari simulasi. Progres Anda aman di 60%.';
    $('#connection-lost').hidden = false;
    $('#to-download').disabled = true;
    $('#back-selection').disabled = false;
    showToast('⚠ Koneksi putus di 60% (simulasi)');
  }

  function executeSimulatedTransfer() {
    clearInterval(simTimer);
    $('#connection-lost').hidden = true;
    $('#package-error').hidden = true;
    $('#to-download').disabled = true;
    $('#back-selection').disabled = true;

    $('#transfer-heading').textContent = 'Memindahkan data';
    $('#transfer-caption').textContent = 'Simulasi berjalan. Tunggu sebentar.';

    simTimer = setInterval(() => {
      const next = Math.min(100, simTransferState.progress + 5);
      simTransferState = core.advanceTransfer(simTransferState, next - simTransferState.progress);
      updateSimUI();

      // Trigger intentional 60% pause on first pass as per requirements
      if (simTransferState.progress >= 60 && !simTransferState.resumed) {
        interruptSimTransfer();
      } else if (simTransferState.progress >= 100) {
        clearInterval(simTimer);
        $('#transfer-heading').textContent = 'Simulasi selesai!';
        $('#transfer-caption').textContent = 'Berkas contoh berhasil disalin ke HP tujuan.';
        $('#to-download').disabled = false;
        $('#back-selection').disabled = false;
        showToast('✓ Simulasi selesai 100%!');
      }
    }, 120);
  }

  function renderStep5Results() {
    const summary = $('#package-summary');
    summary.replaceChildren();
    const watermark = $('#free-watermark');
    if (watermark) watermark.hidden = hasProAccess();

    const src = $('#source-device') ? $('#source-device').value : 'HP asal';
    const tgt = $('#target-device') ? $('#target-device').value : 'HP tujuan';

    if (currentMode === 'files') {
      const totalBytes = packagedFiles.reduce((sum, file) => sum + (Number(file.size) || 0), 0);
      const rows = [
        ['HP asal → tujuan', `${src} ➔ ${tgt}`],
        ['Jumlah berkas', `${packagedFiles.length.toLocaleString('id-ID')} berkas`],
        ['Ukuran data', formatBytes(totalBytes)],
        ['Ukuran ZIP', transferZip ? formatBytes(transferZip.size) : 'Dihitung saat unduh'],
        ['Nama berkas', packageFilename()]
      ];

      for (const [label, value] of rows) {
        const row = makeElement('div', 'package-summary-row');
        row.append(makeElement('span', '', label), makeElement('strong', '', value));
        summary.append(row);
      }

      // Render category audit rows
      const fileSummary = core.summarizeFiles(packagedFiles);
      const resultList = $('#result-summary');
      resultList.replaceChildren();

      const headerRow = makeElement('div', 'result-row');
      headerRow.append(
        makeElement('div', '', makeElement('strong', '', 'Periksa format berkas')),
        makeElement('span', 'result-status success', 'Semua siap')
      );
      resultList.append(headerRow);

      for (const id of core.CATEGORY_ORDER) {
        const item = fileSummary[id];
        if (!item.count) continue;
        const row = makeElement('div', 'result-row');
        const desc = makeElement('div');
        desc.append(
          makeElement('strong', '', `${core.CATEGORY_LABELS[id]} (${item.count.toLocaleString('id-ID')} berkas)`),
          makeElement('small', '', `Masuk folder Moviu/${core.CATEGORY_LABELS[id]}/`)
        );
        row.append(desc, makeElement('span', 'result-status success', `${item.count} masuk`));
        resultList.append(row);
      }
    } else {
      // Simulation mode results
      const active = SIMULATION_DATA.filter((d) => simSelectedCategories.has(d.id));
      const totalCount = active.reduce((sum, d) => sum + d.count, 0);
      const totalSize = active.reduce((sum, d) => sum + d.size, 0);
      const totalFailed = active.reduce((sum, d) => sum + d.failed, 0);

      const rows = [
        ['HP asal → tujuan', `${src} ➔ ${tgt}`],
        ['Jumlah item simulasi', `${totalCount.toLocaleString('id-ID')} item`],
        ['Estimasi ukuran', formatBytes(totalSize)],
        ['Status', totalFailed ? `${(totalCount - totalFailed).toLocaleString('id-ID')} berhasil, ${totalFailed} perlu konversi` : '100% berhasil'],
        ['Format paket', 'ZIP teratur + PETUNJUK.txt']
      ];

      for (const [label, value] of rows) {
        const row = makeElement('div', 'package-summary-row');
        row.append(makeElement('span', '', label), makeElement('strong', '', value));
        summary.append(row);
      }

      const resultList = $('#result-summary');
      resultList.replaceChildren();

      for (const item of active) {
        const row = makeElement('div', 'result-row');
        const desc = makeElement('div');
        const succeeded = item.count - item.failed;
        desc.append(
          makeElement('strong', '', item.name),
          makeElement('small', '', item.failed ? item.reason : 'Semua berkas serasi dan masuk ZIP.')
        );
        const statusBadge = makeElement(
          'span',
          item.failed ? 'result-status partial' : 'result-status success',
          item.failed ? `${succeeded.toLocaleString('id-ID')} berhasil · ${item.failed} dicatat` : `${succeeded.toLocaleString('id-ID')} berhasil`
        );
        row.append(desc, statusBadge);
        resultList.append(row);
      }
    }
  }

  async function startDownload() {
    let zipToDownload = transferZip;

    if (!zipToDownload) {
      // If in simulation mode or zip not yet compiled, build sample package zip on the fly
      $('#download-status').textContent = 'Menyiapkan ZIP contoh…';
      try {
        const samples = core.createSampleFiles();
        zipToDownload = await core.createTransferZip(samples, null, freeWatermarkOptions());
      } catch (err) {
        $('#download-status').textContent = 'Gagal menyiapkan berkas ZIP: ' + (err.message || err);
        return;
      }
    }

    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    downloadUrl = URL.createObjectURL(zipToDownload);

    const anchor = document.createElement('a');
    anchor.href = downloadUrl;
    anchor.download = packageFilename();
    anchor.hidden = true;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();

    $('#download-status').textContent = '✓ Unduhan dimulai! Periksa folder Unduhan/Berkas di perangkat Anda.';
    showToast('✓ ZIP Moviu terunduh!');

    window.setTimeout(() => {
      if (downloadUrl) {
        URL.revokeObjectURL(downloadUrl);
        downloadUrl = null;
      }
    }, 60_000);
  }

  function resetApplication() {
    clearInterval(simTimer);
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    downloadUrl = null;

    selectedFiles = [];
    selectedCategories = new Set();
    packagedFiles = [];
    transferZip = null;
    packageBusy = false;

    simCloudConnected = false;
    simTransferState = core.createTransferState(0);

    $('#file-input').value = '';
    $('#download-status').textContent = '';
    $('#package-error').hidden = true;
    $('#connection-lost').hidden = true;

    $('#connect-cloud').textContent = 'Hubungkan';
    $('#connect-cloud').disabled = false;
    $('#connection-status').textContent = 'Belum terhubung (simulasi).';
    $('#connection-status').classList.remove('connected');

    renderPickedFiles();
    setMode('files');
    renderUsageIndicator();
    goToStep(1);
    showToast('Formulir berhasil dikosongkan.');
  }

  function startFlow(demoMode) {
    if (demoMode && !hasProAccess()) {
      showUpgradeModal('Demo Pro sekali klik tersedia setelah mengambil Paket Pro Rp49.000.');
      return;
    }
    $('#flow').hidden = false;
    if (demoMode) {
      setMode('sim');
      // Simulate connecting cloud automatically for fast one-click demo
      simCloudConnected = true;
      $('#connect-cloud').textContent = 'Terhubung ✓';
      $('#connect-cloud').disabled = true;
      const src = $('#source-device') ? $('#source-device').value : 'Android';
      $('#connection-status').textContent = `Cloud simulasi terhubung · ${src}`;
      $('#to-review').disabled = false;
    } else {
      setMode('files');
    }
    goToStep(1);
    $('#flow').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const AUTH_STORAGE_KEY = 'moviu_auth_user';
  const USERS_STORAGE_KEY = 'moviu_registered_users';

  function getStoredUser() {
    try {
      const data = localStorage.getItem(AUTH_STORAGE_KEY);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  }

  function getRegisteredUsers() {
    try {
      const data = localStorage.getItem(USERS_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  function setStoredUser(user) {
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } catch (e) {}
  }

  function clearStoredUser() {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (e) {}
  }

  function checkAuthState() {
    const user = getStoredUser();
    const authGate = $('#auth-gate-section');
    const flowSection = $('#flow');
    const profileWidget = $('#user-profile-widget');
    const userAvatar = $('#user-avatar');
    const userDisplayName = $('#user-display-name');

    if (user && user.agreedToTerms) {
      if (authGate) authGate.hidden = true;
      if (flowSection) flowSection.hidden = false;
      if (profileWidget) {
        profileWidget.hidden = false;
        if (userAvatar) userAvatar.textContent = (user.name || 'U').charAt(0).toUpperCase();
        if (userDisplayName) userDisplayName.textContent = user.name || 'Pengguna';
      }
      return true;
    } else {
      if (authGate) authGate.hidden = false;
      if (flowSection) flowSection.hidden = true;
      if (profileWidget) profileWidget.hidden = true;
      return false;
    }
  }

  function setupAuthHandlers() {
    const tabRegister = $('#tab-auth-register');
    const tabLogin = $('#tab-auth-login');
    const formRegister = $('#form-register');
    const formLogin = $('#form-login');
    const errorBox = $('#auth-error');
    const successBox = $('#auth-success');
    const btnLogout = $('#btn-logout');

    function showError(msg) {
      if (!errorBox) return;
      errorBox.textContent = msg;
      errorBox.style.display = 'block';
      if (successBox) successBox.style.display = 'none';
    }

    function showSuccess(msg) {
      if (!successBox) return;
      successBox.textContent = msg;
      successBox.style.display = 'block';
      if (errorBox) errorBox.style.display = 'none';
    }

    function clearAlerts() {
      if (errorBox) errorBox.style.display = 'none';
      if (successBox) successBox.style.display = 'none';
    }

    if (tabRegister && tabLogin) {
      tabRegister.addEventListener('click', () => {
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        if (formRegister) formRegister.hidden = false;
        if (formLogin) formLogin.hidden = true;
        clearAlerts();
      });

      tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        if (formLogin) formLogin.hidden = false;
        if (formRegister) formRegister.hidden = true;
        clearAlerts();
      });
    }

    if (formRegister) {
      formRegister.addEventListener('submit', (e) => {
        e.preventDefault();
        clearAlerts();

        const nameInput = $('#auth-name');
        const emailInput = $('#auth-email');
        const passwordInput = $('#auth-password');
        const phoneInput = $('#auth-phone');
        const termsCheck = $('#auth-terms-agree');

        if (!termsCheck || !termsCheck.checked) {
          showError('Setujui Syarat & Ketentuan serta Kebijakan Privasi sesuai UU PDP No. 27/2022 terlebih dahulu.');
          return;
        }

        const name = nameInput ? nameInput.value.trim() : '';
        const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
        const password = passwordInput ? passwordInput.value : '';
        const phone = phoneInput ? phoneInput.value.trim() : '';

        if (!name || !email || !password) {
          showError('Isi nama, email, dan kata sandi.');
          return;
        }

        if (password.length < 6) {
          showError('Kata sandi minimal 6 karakter.');
          return;
        }

        const users = getRegisteredUsers();
        if (users.some((u) => u.email === email)) {
          showError('Email ini sudah terdaftar. Buka tab "Sudah punya akun? Masuk".');
          return;
        }

        const newUser = {
          name,
          email,
          password,
          phone,
          agreedToTerms: true,
          agreedAt: new Date().toISOString(),
          registeredAt: new Date().toISOString()
        };

        users.push(newUser);
        try {
          localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
        } catch (err) {}

        setStoredUser({
          name: newUser.name,
          email: newUser.email,
          phone: newUser.phone,
          agreedToTerms: true,
          agreedAt: newUser.agreedAt
        });

        showSuccess('Akun berhasil dibuat. Membuka aplikasi…');
        showToast('Pendaftaran berhasil!');

        setTimeout(() => {
          checkAuthState();
          showToast(`Selamat datang, ${newUser.name}!`);
        }, 500);
      });
    }

    if (formLogin) {
      formLogin.addEventListener('submit', (e) => {
        e.preventDefault();
        clearAlerts();

        const emailInput = $('#auth-login-email');
        const passwordInput = $('#auth-login-password');
        const termsCheck = $('#auth-login-terms-agree');

        if (!termsCheck || !termsCheck.checked) {
          showError('Centang Syarat dan Ketentuan serta Kebijakan Privasi terlebih dahulu.');
          return;
        }

        const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
        const password = passwordInput ? passwordInput.value : '';

        const users = getRegisteredUsers();
        const found = users.find((u) => u.email === email);

        if (!found || found.password !== password) {
          if (users.length === 0) {
            showError('Akun belum tersedia. Daftar terlebih dahulu di tab "Daftar".');
          } else {
            showError('Email atau kata sandi tidak cocok.');
          }
          return;
        }

        setStoredUser({
          name: found.name,
          email: found.email,
          phone: found.phone,
          agreedToTerms: true,
          agreedAt: new Date().toISOString()
        });

        showSuccess('Masuk berhasil. Membuka aplikasi…');
        showToast(`Selamat datang kembali, ${found.name}!`);

        setTimeout(() => {
          checkAuthState();
        }, 400);
      });
    }

    if (btnLogout) {
      btnLogout.addEventListener('click', () => {
        clearStoredUser();
        checkAuthState();
        showToast('Anda sudah keluar dari akun Moviu.');
      });
    }
  }

  function init() {
    setupAuthHandlers();
    checkAuthState();
    renderProductAccess();
    renderUsageIndicator();

    $$('[data-upgrade-close]').forEach((button) => button.addEventListener('click', closeUpgradeModal));
    $$('[data-referral-close]').forEach((button) => button.addEventListener('click', closeReferralModal));
    setupActivationHandlers();
    $$('[data-share-referral]').forEach((button) => button.addEventListener('click', () => {
      closeUpgradeModal();
      openReferralModal();
      claimReferralBonus();
    }));
    if (!core) {
      if ($('#file-selection-status')) {
        $('#file-selection-status').textContent = 'Modul transfer belum dimuat. Muat ulang halaman ini.';
      }
      return;
    }

    if ($('#picked-file-list')) {
      renderPickedFiles();
    }

    // Mode tabs
    if ($('#tab-mode-files')) {
      $('#tab-mode-files').addEventListener('click', () => setMode('files'));
    }
    if ($('#tab-mode-sim')) {
      $('#tab-mode-sim').addEventListener('click', () => setMode('sim'));
    }

    // CTAs for in-page flow triggers
    $$('[data-start]').forEach((link) => {
      link.addEventListener('click', (event) => {
        if ($('#flow') && $('#flow').hidden) {
          event.preventDefault();
          startFlow(false);
        }
      });
    });

    $$('[data-start-demo]').forEach((link) => {
      link.addEventListener('click', (event) => {
        if ($('#flow') && $('#flow').hidden) {
          event.preventDefault();
          startFlow(true);
        }
      });
    });

    // File input & Drag/Drop
    if ($('#pick-files') && $('#file-input')) {
      $('#pick-files').addEventListener('click', () => $('#file-input').click());
      $('#file-input').addEventListener('change', (event) => addFiles(event.target.files));
    }

    if ($('#drop-zone') && $('#file-input')) {
      $('#drop-zone').addEventListener('keydown', (event) => {
        if (event.target === $('#drop-zone') && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          $('#file-input').click();
        }
      });

      $('#drop-zone').addEventListener('dragover', (event) => {
        event.preventDefault();
        $('#drop-zone').classList.add('drag-over');
      });

      $('#drop-zone').addEventListener('dragleave', () => {
        $('#drop-zone').classList.remove('drag-over');
      });

      $('#drop-zone').addEventListener('drop', (event) => {
        event.preventDefault();
        $('#drop-zone').classList.remove('drag-over');
        addFiles(event.dataTransfer.files);
      });
    }

    // Quick sample loader button
    if ($('#load-sample-files')) {
      $('#load-sample-files').addEventListener('click', loadSampleData);
    }

    // Picked files list management
    if ($('#picked-file-list')) {
      $('#picked-file-list').addEventListener('click', (event) => {
        const button = event.target.closest('[data-remove-file]');
        if (!button) return;
        const index = Number(button.dataset.removeFile);
        selectedFiles.splice(index, 1);
        renderPickedFiles();
        showToast('Berkas dihapus dari daftar.');
      });
    }

    if ($('#clear-files')) {
      $('#clear-files').addEventListener('click', () => {
        selectedFiles = [];
        renderPickedFiles();
        showToast('Semua berkas dihapus.');
      });
    }

    // Cloud connect simulation
    if ($('#connect-cloud')) {
      $('#connect-cloud').addEventListener('click', () => {
        simCloudConnected = true;
        $('#connect-cloud').textContent = 'Terhubung ✓';
        $('#connect-cloud').disabled = true;
        const src = $('#source-device') ? $('#source-device').value : 'Android';
        if ($('#connection-status')) {
          $('#connection-status').textContent = `Cloud simulasi terhubung · ${src}`;
        }
        if ($('#to-review')) {
          $('#to-review').disabled = false;
        }
        showToast('Cloud simulasi berhasil terhubung!');
      });
    }

    // Wizard navigation
    if ($('#to-review')) {
      $('#to-review').addEventListener('click', () => goToStep(2));
    }
    $$('[data-next]').forEach((button) => {
      button.addEventListener('click', () => goToStep(Number(button.dataset.next)));
    });
    $$('[data-back]').forEach((button) => {
      button.addEventListener('click', () => goToStep(Number(button.dataset.back)));
    });

    if ($('#prepare-transfer')) {
      $('#prepare-transfer').addEventListener('click', () => goToStep(4));
    }
    if ($('#back-selection')) {
      $('#back-selection').addEventListener('click', () => {
        if (!packageBusy) goToStep(3);
      });
    }
    if ($('#to-download')) {
      $('#to-download').addEventListener('click', () => goToStep(5));
    }

    // Simulation resume button (at 60%)
    if ($('#resume-transfer')) {
      $('#resume-transfer').addEventListener('click', () => {
        simTransferState = core.resumeTransfer(simTransferState);
        showToast('Lanjut dari progres 60%.');
        executeSimulatedTransfer();
      });
    }

    // Step 5 Actions
    if ($('#download-package')) {
      $('#download-package').addEventListener('click', startDownload);
    }
    if ($('#start-over')) {
      $('#start-over').addEventListener('click', resetApplication);
    }
    if ($('#back-home')) {
      $('#back-home').addEventListener('click', () => {
        window.location.href = './index.html';
      });
    }

    // Check URL parameters for direct mode launch (e.g., app.html?mode=demo)
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const modeParam = urlParams.get('mode');
      if (modeParam === 'demo') {
        if (!hasProAccess()) {
          showUpgradeModal('Demo Pro sekali klik tersedia setelah mengambil Paket Pro Rp49.000.');
        } else {
          setTimeout(() => loadSampleData(), 200);
        }
      } else if (modeParam === 'sim') {
        setTimeout(() => setMode('sim'), 200);
      }
    } catch (e) {
      // Ignore URL parsing errors on older environments
    }
  }

  document.addEventListener('DOMContentLoaded', init, { once: true });
})();
