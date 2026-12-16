const JSZip = window.JSZip;
import { state } from './state.js';
import { CATEGORIES, CATEGORY_ORDER } from './config.js';

// Teks watermark kecil yang disertakan pada README di dalam ZIP untuk Free Tier
export const FREE_TIER_README = `SortSnap — Hasil Pengurutan File (Free Tier)
------------------------------------------------------------
File ini diurutkan dengan SortSnap Free (100% di browser, tidak ada upload).

Batasan Free Tier:
- Maksimal 25 file per sesi
- Hanya aturan kategori bawaan (Dokumen & Struk, Screenshot, Foto Kamera, Lainnya)

Upgrade ke Pro (Rp 29.000, Lifetime Access) untuk:
- File unlimited per sesi
- Aturan kategori kustom (kata kunci, ukuran, dimensi)
- Tanpa watermark pada README ini

Aktifasi melalui tombol "Upgrade ke Pro" di aplikasi SortSnap.
`;

export async function exportZip(onProgress, isPro = false) {
  const zip = new JSZip();

  // Kumpulkan semua kategori yang digunakan (termasuk kategori dari aturan kustom)
  const usedCategories = new Set(CATEGORY_ORDER);
  for (const fileObj of state.files) {
    const cat = state.classifications[fileObj.id] || CATEGORIES.LAINNYA;
    usedCategories.add(cat);
  }

  // Buat folder untuk setiap kategori
  for (const cat of usedCategories) {
    zip.folder(cat);
  }

  // Free Tier: sertakan file README dengan watermark teks di root ZIP
  if (!isPro) {
    zip.file('README.txt', FREE_TIER_README);
  }

  let processed = 0;
  const total = state.files.length;

  for (const fileObj of state.files) {
    const cat = state.classifications[fileObj.id] || CATEGORIES.LAINNYA;
    const folder = zip.folder(cat);
    const blob = fileObj.file.slice(0, fileObj.file.size, fileObj.file.type);
    folder.file(fileObj.name, blob);
    processed++;
    if (onProgress) onProgress(processed, total);
  }

  const content = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' }, metadata => {
    if (onProgress) onProgress(metadata.percent / 100 * total + total, total * 2);
  });

  const url = URL.createObjectURL(content);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sortsnap-rapi-${new Date().toISOString().slice(0, 10)}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
