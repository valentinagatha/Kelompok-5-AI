import {
  CATEGORIES,
  OCR_MIN_VALID_CHARS,
  DOCUMENT_RATIO,
  SCREEN_RATIOS,
  SCREEN_RATIO_TOLERANCE,
  SCREENSHOT_NAME_PATTERNS
} from './config.js';
import { countValidChars } from './ocrEngine.js';

function isDocumentRatio(ratio) {
  if (!ratio) return false;
  const r = Math.abs(ratio);
  const portrait = r >= DOCUMENT_RATIO.portraitMin && r <= DOCUMENT_RATIO.portraitMax;
  const landscape = r >= DOCUMENT_RATIO.landscapeMin && r <= DOCUMENT_RATIO.landscapeMax;
  return portrait || landscape;
}

function isScreenRatio(ratio) {
  if (!ratio) return false;
  const r = Math.abs(ratio);
  return SCREEN_RATIOS.some(screen => Math.abs(r - screen) <= SCREEN_RATIO_TOLERANCE);
}

function looksLikeScreenshotName(name) {
  return SCREENSHOT_NAME_PATTERNS.some(pattern => pattern.test(name));
}

// customRules: array { matchType, value, category } dari CustomRuleManager (Pro only)
// Aturan kustom dievaluasi SEBELUM aturan bawaan.
export function classify(file, meta, ocrResult, customRules = []) {
  const name = file.name || '';
  const ratio = meta?.ratio ?? null;
  const hasCameraMeta = meta?.hasCameraMeta === true;

  const ocrText = ocrResult?.text || '';
  const validOcrChars = countValidChars(ocrText);

  // 0. Aturan kustom (Pro)
  for (const rule of customRules) {
    let hit = false;
    const lcName = name.toLowerCase();
    const size = file.size || 0;
    const width = meta?.width || null;
    const height = meta?.height || null;

    switch (rule.matchType) {
      case 'keyword':
        hit = lcName.includes(String(rule.value).toLowerCase());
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

  // 1. Dokumen & Struk
  if (validOcrChars >= OCR_MIN_VALID_CHARS || isDocumentRatio(ratio)) {
    return CATEGORIES.DOKUMEN;
  }

  // 2. Screenshot
  if (looksLikeScreenshotName(name)) {
    return CATEGORIES.SCREENSHOT;
  }
  if (isScreenRatio(ratio) && !hasCameraMeta) {
    return CATEGORIES.SCREENSHOT;
  }

  // 3. Foto Kamera
  if (hasCameraMeta) {
    return CATEGORIES.FOTO_KAMERA;
  }

  // 4. Lainnya
  return CATEGORIES.LAINNYA;
}
