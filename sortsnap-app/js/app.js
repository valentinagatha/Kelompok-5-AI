import { scanFiles } from './fileScanner.js';
import { parseExif } from './exifParser.js';
import { recognizeText, terminateOcr } from './ocrEngine.js';
import { classify } from './classifier.js';
import { state, resetState, setClassification } from './state.js';
import { renderGallery, openPreview, updateStats } from './previewer.js';
import { exportZip } from './zipExporter.js';
import { showToast, setProgress, setDownloadEnabled, setTabsVisible } from './uiUtils.js';
import {
  CATEGORIES,
  CATEGORY_ORDER,
  FREE_QUOTA,
  PRO_PRICE_IDR,
  PAYMENT_CHECKOUT_URL,
  LS_PRO
} from './config.js';
import { isPro, activatePro, validateLicenseKey } from './license.js';
import { ruleManager } from './customRules.js';

// ---------- Elemen DOM ----------
const fileInput = document.getElementById('fileInput');
const folderInput = document.getElementById('folderInput');
const dropZone = document.getElementById('dropZone');
const downloadZipBtn = document.getElementById('downloadZipBtn');
const categoryTabs = document.getElementById('categoryTabs');
const upgradeBtn = document.getElementById('upgradeBtn');
const tierBadge = document.getElementById('tierBadge');
const quotaText = document.getElementById('quotaText');

// Modal kuota tercapai (Free)
const quotaModal = document.getElementById('quotaModal');
const quotaModalFileCount = document.getElementById('quotaModalFileCount');
const btnQuotaUpgrade = document.getElementById('btnQuotaUpgrade');
const btnQuotaContinue = document.getElementById('btnQuotaContinue');
const btnCloseQuota = document.getElementById('closeQuotaModal');

// Modal checkout / aktivasi Pro
const checkoutModal = document.getElementById('checkoutModal');
const checkoutPrice = document.getElementById('checkoutPrice');
const btnPayCheckout = document.getElementById('btnPayCheckout');
const licenseInput = document.getElementById('licenseInput');
const btnActivateLicense = document.getElementById('btnActivateLicense');
const licenseResult = document.getElementById('licenseResult');
const btnCloseCheckout = document.getElementById('closeCheckoutModal');

// Pending file list saat kuota gratis tercapai
let pendingFiles = null;

function init() {
  fileInput.addEventListener('change', (e) => handleFiles(e.target.files));
  folderInput.addEventListener('change', (e) => handleFiles(e.target.files));

  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
  });
  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
  });
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    handleFiles(e.dataTransfer.files);
  });

  downloadZipBtn.addEventListener('click', handleDownload);

  categoryTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    state.activeTab = btn.dataset.tab;
    updateTabStyles();
    renderGallery();
  });

  // Tombol upgrade di header
  upgradeBtn.addEventListener('click', () => {
    if (isPro()) {
      showToast('Akun Anda sudah Pro (Lifetime).', 'info');
      return;
    }
    openCheckoutModal();
  });

  // Tombol upgrade di landing section
  const landingUpgradeBtn = document.getElementById('landingUpgradeBtn');
  if (landingUpgradeBtn) {
    landingUpgradeBtn.addEventListener('click', () => {
      if (isPro()) {
        showToast('Akun Anda sudah Pro (Lifetime).', 'info');
        return;
      }
      openCheckoutModal();
    });
  }

  // Tombol CTA gratis di landing section -> pindah fokus ke area upload
  const landingCtaFree = document.getElementById('landingCtaFree');
  if (landingCtaFree) {
    landingCtaFree.addEventListener('click', () => {
      fileInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      showToast('Pilih file atau folder untuk mulai gratis.', 'info');
    });
  }

  // Checkout: pembayaran eksternal
  btnPayCheckout.addEventListener('click', () => {
    window.open(PAYMENT_CHECKOUT_URL, '_blank');
    showToast('Link pembayaran dibuka di tab baru. Aktifkan dengan kode lisensi setelah pembayaran.', 'info');
  });

  // Checkout: aktivasi kode lisensi
  btnActivateLicense.addEventListener('click', async () => {
    const code = licenseInput.value.trim();
    if (!code) {
      licenseResult.textContent = 'Masukkan kode lisensi terlebih dahulu.';
      licenseResult.className = 'text-sm text-red-600 mt-2';
      return;
    }
    btnActivateLicense.disabled = true;
    btnActivateLicense.textContent = 'Memverifikasi...';
    try {
      const valid = await validateLicenseKey(code);
      if (valid) {
        activatePro();
        licenseResult.textContent = 'Lisensi aktif! Tier Pro sekarang berlaku.';
        licenseResult.className = 'text-sm text-emerald-600 mt-2 font-medium';
        updateTierUI(true);
        ruleManager.load();
        renderCustomRulesPanel();
        setTimeout(() => closeCheckoutModal(), 1200);
        showToast('Pro Tier diaktifkan. Selamat menggunakan SortSnap Pro.', 'success');
      } else {
        licenseResult.textContent = 'Kode lisensi tidak valid. Coba lagi.';
        licenseResult.className = 'text-sm text-red-600 mt-2';
      }
    } catch (err) {
      licenseResult.textContent = 'Gagal memverifikasi kode lisensi.';
      licenseResult.className = 'text-sm text-red-600 mt-2';
      console.error(err);
    } finally {
      btnActivateLicense.disabled = false;
      btnActivateLicense.textContent = 'Aktifkan Lisensi';
    }
  });

  // Modal kuota: pilih upgrade
  btnQuotaUpgrade.addEventListener('click', () => {
    closeQuotaModal();
    openCheckoutModal();
  });

  // Modal kuota: lanjutkan dengan batas 25 file
  btnQuotaContinue.addEventListener('click', () => {
    closeQuotaModal();
    const files = pendingFiles;
    pendingFiles = null;
    if (files) processFiles(files.slice(0, FREE_QUOTA));
  });

  btnCloseQuota.addEventListener('click', closeQuotaModal);
  quotaModal.addEventListener('click', (e) => {
    if (e.target === quotaModal) closeQuotaModal();
  });

  // Modal checkout: tutup
  btnCloseCheckout.addEventListener('click', closeCheckoutModal);
  checkoutModal.addEventListener('click', (e) => {
    if (e.target === checkoutModal) closeCheckoutModal();
  });

  window.addEventListener('sortsnap:pro-changed', () => {
    updateTierUI(isPro());
  });

  window.addEventListener('beforeunload', () => {
    terminateOcr();
  });

  // Muat status Pro saat mulai
  const pro = isPro();
  updateTierUI(pro);
  if (pro) ruleManager.load();
}

function updateTierUI(pro) {
  if (pro) {
    upgradeBtn.classList.add('hidden');
    tierBadge.classList.remove('hidden');
    tierBadge.textContent = 'Pro • Lifetime';
    tierBadge.className = 'px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200';
    quotaText.classList.add('hidden');
  } else {
    upgradeBtn.classList.remove('hidden');
    tierBadge.classList.add('hidden');
    quotaText.classList.remove('hidden');
    quotaText.textContent = `Gratis: maksimal ${FREE_QUOTA} file per sesi`;
  }
}

async function processFiles(fileList) {
  if (!fileList || fileList.length === 0) return;

  resetState();
  setDownloadEnabled(false);
  setTabsVisible(false);
  showToast('Memindai file...', 'info');

  state.files = await scanFiles(fileList);
  if (state.files.length === 0) {
    showToast('Tidak ada file gambar yang ditemukan.', 'error');
    return;
  }

  state.isProcessing = true;

  // Aturan kustom hanya untuk Pro
  const customRules = isPro() ? ruleManager.rules : [];

  // Phase 1: EXIF + dimensi
  setProgress(true, 'Membaca metadata & dimensi...', 0, state.files.length);
  for (let i = 0; i < state.files.length; i++) {
    const fileObj = state.files[i];
    try {
      const meta = await parseExif(fileObj.file);
      state.metadata[fileObj.id] = meta;
    } catch (err) {
      console.warn('EXIF error', fileObj.name, err);
      state.metadata[fileObj.id] = { exif: null, width: null, height: null, ratio: null, hasCameraMeta: false, dateTaken: null };
    }
    setProgress(true, 'Membaca metadata & dimensi...', i + 1, state.files.length);
  }

  // Phase 2: OCR (sequential)
  setProgress(true, 'Mendeteksi teks (OCR)...', 0, state.files.length);
  for (let i = 0; i < state.files.length; i++) {
    const fileObj = state.files[i];
    try {
      const ocr = await recognizeText(fileObj.file);
      state.ocr[fileObj.id] = ocr;
    } catch (err) {
      console.warn('OCR error', fileObj.name, err);
      state.ocr[fileObj.id] = { text: '', confidence: 0 };
    }
    setProgress(true, 'Mendeteksi teks (OCR)...', i + 1, state.files.length);
  }

  // Phase 3: klasifikasi (aturan kustom dulu untuk Pro, lalu bawaan)
  for (const fileObj of state.files) {
    const meta = state.metadata[fileObj.id];
    const ocr = state.ocr[fileObj.id];
    const category = classify(fileObj, meta, ocr, customRules);
    setClassification(fileObj.id, category);
  }

  state.isProcessing = false;
  setProgress(false);
  setDownloadEnabled(true);
  setTabsVisible(true);

  // Tampilkan tab sesuai kategori yang terdeteksi (termasuk aturan kustom)
  renderTabs();
  updateTabStyles();
  updateStats();
  renderGallery();

  // Panel aturan kustom hanya untuk Pro
  if (isPro()) {
    renderCustomRulesPanel();
  }

  // Perbarui indikator kuota di header untuk Free
  if (!isPro()) {
    quotaText.textContent = `Gratis: ${state.files.length} / ${FREE_QUOTA} file questa sesi`;
  }

  showToast(`Berhasil mengklasifikasikan ${state.files.length} file.`, 'success');
}

async function handleFiles(fileList) {
  if (!fileList || fileList.length === 0) return;

  if (!isPro() && fileList.length > FREE_QUOTA) {
    pendingFiles = Array.from(fileList);
    quotaModalFileCount.textContent = fileList.length;
    quotaModal.classList.remove('hidden');
    quotaModal.classList.add('flex');
    return;
  }

  processFiles(fileList);
}

function closeQuotaModal() {
  quotaModal.classList.add('hidden');
  quotaModal.classList.remove('flex');
  pendingFiles = null;
}

function openCheckoutModal() {
  checkoutPrice.textContent = `Rp ${PRO_PRICE_IDR.toLocaleString('id-ID')}`;
  licenseInput.value = '';
  licenseResult.textContent = '';
  checkoutModal.classList.remove('hidden');
  checkoutModal.classList.add('flex');
}

function closeCheckoutModal() {
  checkoutModal.classList.add('hidden');
  checkoutModal.classList.remove('flex');
  licenseResult.textContent = '';
}

async function handleDownload() {
  if (state.files.length === 0) return;
  setDownloadEnabled(false);
  setProgress(true, 'Membuat ZIP...', 0, state.files.length * 2);
  try {
    await exportZip((current, total) => {
      setProgress(true, 'Membuat ZIP...', Math.min(current, total), total);
    }, isPro());
    showToast('ZIP berhasil diunduh.', 'success');
  } catch (err) {
    console.error('Export ZIP error', err);
    showToast('Gagal membuat ZIP.', 'error');
  } finally {
    setProgress(false);
    setDownloadEnabled(true);
  }
}

// ---------- Tab dinamis ----------
function renderTabs() {
  const used = new Set(CATEGORY_ORDER);
  for (const cat of Object.values(state.classifications)) {
    used.add(cat);
  }

  categoryTabs.innerHTML = '';
  const allBtn = document.createElement('button');
  allBtn.dataset.tab = 'all';
  allBtn.className = `tab-btn px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${state.activeTab === 'all' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 border border-slate-200'}`;
  allBtn.textContent = 'Semua';
  categoryTabs.appendChild(allBtn);

  for (const cat of CATEGORY_ORDER) {
    const btn = document.createElement('button');
    btn.dataset.tab = cat;
    btn.className = `tab-btn px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${state.activeTab === cat ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 border border-slate-200'}`;
    btn.textContent = cat.replace(/_/g, ' ');
    categoryTabs.appendChild(btn);
  }

  // Kategori tambahan dari aturan kustom (bukan default)
  for (const cat of used) {
    if (CATEGORY_ORDER.includes(cat)) continue;
    const btn = document.createElement('button');
    btn.dataset.tab = cat;
    btn.className = `tab-btn px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${state.activeTab === cat ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 border border-slate-200'}`;
    btn.textContent = cat;
    categoryTabs.appendChild(btn);
  }
}

function updateTabStyles() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    const isActive = btn.dataset.tab === state.activeTab;
    btn.classList.toggle('bg-indigo-600', isActive);
    btn.classList.toggle('text-white', isActive);
    btn.classList.toggle('bg-white', !isActive);
    btn.classList.toggle('text-slate-700', !isActive);
    btn.classList.toggle('border', !isActive);
    btn.classList.toggle('border-slate-200', !isActive);
  });
}

// ---------- Panel aturan kustom (Pro) ----------
function renderCustomRulesPanel() {
  const section = document.getElementById('customRulesSection');
  if (!section) return;
  section.classList.remove('hidden');

  const list = document.getElementById('customRulesList');
  list.innerHTML = '';

  if (ruleManager.rules.length === 0) {
    list.innerHTML = '<p class="text-xs text-slate-500 italic">Belum ada aturan kustom. Tambahkan aturan di bawah ini.</p>';
  } else {
    for (const rule of ruleManager.rules) {
      const row = document.createElement('div');
      row.className = 'flex items-center gap-2 bg-slate-50 rounded p-2 border border-slate-200 text-xs';
      row.innerHTML = `
        <span class="w-1/3 font-medium truncate" title="${escapeHtml(rule.name)}">${escapeHtml(rule.name)}</span>
        <span class="w-1/6 text-slate-500">${rule.matchType}</span>
        <span class="w-1/6 text-slate-500 truncate" title="${escapeHtml(String(rule.value))}">${escapeHtml(String(rule.value))}</span>
        <span class="w-1/4 text-slate-500 truncate" title="${escapeHtml(rule.category)}">${escapeHtml(rule.category)}</span>
        <button data-remove="${rule.id}" class="ml-2 text-red-500 hover:text-red-700 text-sm">&times;</button>
      `;
      row.querySelector('[data-remove]').onclick = () => {
        ruleManager.remove(rule.id);
        renderCustomRulesPanel();
      };
      list.appendChild(row);
    }
  }

  // Form tambah aturan
  const form = document.getElementById('customRuleForm');
  form.onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('ruleName').value;
    const matchType = document.getElementById('ruleMatchType').value;
    const value = document.getElementById('ruleValue').value;
    const category = document.getElementById('ruleCategory').value;

    ruleManager.add({ name, matchType, value, category });
    form.reset();
    renderCustomRulesPanel();
    showToast('Aturan kustom ditambahkan.', 'success');
    // Re-classify file yang sedang ditampilkan agar aturan baru berlaku
    if (state.files.length > 0) {
      const files = [...state.files];
      processFiles(files);
    }
  };
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

init();
