/** Split a multi-line field into clean bullet lines. */
export const bulletLines = (text = '') =>
  String(text)
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*[-\u2022*\u2013\u25AA]\s*/, '').trim())
    .filter(Boolean)

export function ensureUrl(url = '') {
  const t = String(url).trim()
  if (!t) return ''
  return /^(https?:|mailto:|tel:)/i.test(t) ? t : `https://${t}`
}

export function displayUrl(url = '') {
  return String(url)
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '')
}

/** An item counts as filled in when any of its text fields has content. */
export const isMeaningful = (item) =>
  !!item &&
  Object.entries(item).some(([k, v]) => k !== 'id' && typeof v === 'string' && v.trim().length > 0)

// Characters the built-in PDF fonts (WinAnsi encoding) can draw.
const PDF_SAFE = /[\u0020-\u007E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201A\u201C\u201D\u201E\u2020\u2021\u2022\u2026\u2030\u2039\u203A\u20AC\u2122]/

/**
 * Built-in PDF fonts only cover Western European characters. Strip accents
 * where possible and replace anything else with "?" so the PDF never breaks.
 */
export function sanitizeForPdf(input) {
  return Array.from(String(input).normalize('NFC'))
    .map((ch) => {
      if (PDF_SAFE.test(ch)) return ch
      if (ch === '\n' || ch === '\t') return ' '
      const plain = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      return /^[\u0020-\u007E]+$/.test(plain) ? plain : '?'
    })
    .join('')
}
