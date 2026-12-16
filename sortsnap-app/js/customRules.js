// SortSnap aturan kustom (Pro Tier only)
//
// Aturan mencocokkan file berdasarkan kata kunci nama file, ukuran file,
// atau dimensi gambar. Cocokkan pertama yang ditemukan menang.

import { LS_CUSTOM_RULES } from './config.js';

export class CustomRuleManager {
  constructor() {
    this.rules = [];
  }

  // Muat aturan dari localStorage (hanya berlaku untuk pengguna Pro)
  load() {
    try {
      const raw = localStorage.getItem(LS_CUSTOM_RULES);
      this.rules = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(this.rules)) this.rules = [];
    } catch (err) {
      console.warn('Gagal memuat aturan kustom', err);
      this.rules = [];
    }
    return this.rules;
  }

  // Simpan aturan ke localStorage
  save() {
    try {
      localStorage.setItem(LS_CUSTOM_RULES, JSON.stringify(this.rules));
    } catch (err) {
      console.warn('Gagal menyimpan aturan kustom', err);
    }
  }

  // Tambah aturan baru
  add(rule) {
    const newRule = {
      id: crypto.randomUUID ? crypto.randomUUID() : `rule-${Date.now()}`,
      name: rule.name.trim() || 'Aturan Baru',
      matchType: rule.matchType, // 'keyword' | 'minSize' | 'maxSize' | 'minWidth' | 'minHeight'
      value: rule.value,
      category: rule.category
    };
    this.rules.push(newRule);
    this.save();
    return newRule;
  }

  // Hapus aturan berdasarkan id
  remove(id) {
    this.rules = this.rules.filter(r => r.id !== id);
    this.save();
  }

  // Perbarui aturan (digunakan saat edit)
  update(id, changes) {
    const rule = this.rules.find(r => r.id === id);
    if (!rule) return false;
    Object.assign(rule, changes);
    this.save();
    return true;
  }

  // Cari kategori yang cocok untuk file. Kembalikan nama kategori atau null.
  match(file, meta) {
    if (!this.rules || this.rules.length === 0) return null;

    const name = (file.name || '').toLowerCase();
    const size = file.size || 0;
    const width = meta?.width || null;
    const height = meta?.height || null;

    for (const rule of this.rules) {
      let hit = false;

      switch (rule.matchType) {
        case 'keyword':
          hit = name.includes(String(rule.value).toLowerCase());
          break;
        case 'minSize':
          hit = size >= Number(rule.value);
          break;
        case 'maxSize':
          hit = size <= Number(rule.value);
          break;
        case 'minWidth':
          hit = width !== null && width >= Number(rule.value);
          break;
        case 'minHeight':
          hit = height !== null && height >= Number(rule.value);
          break;
        default:
          hit = false;
      }

      if (hit) return rule.category;
    }
    return null;
  }
}

export const ruleManager = new CustomRuleManager();
