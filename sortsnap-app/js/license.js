// SortSnap lisensi Pro — validasi sisi klien (100% di browser)
//
// Simpan HANYA SHA-256 hash dari kode lisensi yang valid. Saat pengguna
// memasukkan kode, script melakukan hash pada input lalu membandingkannya
// dengan daftar hash di bawah ini. Kode yang cocok mengaktifkan Pro Tier
// dan disimpan ke localStorage (sortsnap_pro).

export const LS_PRO = 'sortsnap_pro';

// Daftar SHA-256 hash kode lisensi Pro yang valid.
// Daftar lengkap kode plaintext ada di file terpisah: LICENSE_KEYS.txt
export const VALID_LICENSE_HASHES = new Set([
  'fd1eab0518dc0b6c039790f786198dc2901d21c7ed66e64b7fc00b8ab3c74b58', // SNAP-PRO-2026-0001
  '73fdafddf6d4ebe5b5073d198585e9e66221edfbd6967d89490ee54468fe3fc3', // SNAP-PRO-2026-0002
  '4673040c55b4aa85619ebd24c858c6be9c3eaa8a467c070800b5af66415c912e'  // SNAP-PRO-2026-0003
]);

// SHA-256 hash teks (hex string)
export async function hashString(text) {
  const buf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(text)
  );
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

// Cek status Pro dari localStorage
export function isPro() {
  try {
    return localStorage.getItem(LS_PRO) === '1';
  } catch (err) {
    return false;
  }
}

// Aktifkan Pro Tier (simpan ke localStorage)
export function activatePro() {
  try {
    localStorage.setItem(LS_PRO, '1');
    localStorage.setItem('sortsnap_pro_activated_at', String(Date.now()));
  } catch (err) {
    console.warn('Gagal menyimpan status Pro ke localStorage', err);
  }
  window.dispatchEvent(new Event('sortsnap:pro-changed'));
}

// Nonaktifkan Pro Tier (kembali ke Free)
export function deactivatePro() {
  try {
    localStorage.removeItem(LS_PRO);
    localStorage.removeItem('sortsnap_pro_activated_at');
  } catch (err) {
    console.warn('Gagal menghapus status Pro', err);
  }
  window.dispatchEvent(new Event('sortsnap:pro-changed'));
}

// Validasi kode lisensi yang dimasukkan pengguna. Mengembalikan true jika valid.
export async function validateLicenseKey(code) {
  if (!code || !code.trim()) return false;
  const hash = await hashString(code.trim());
  return VALID_LICENSE_HASHES.has(hash);
}
