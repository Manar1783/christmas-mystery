/** Loose answer matching: ignores Arabic diacritics, alef/ya/ta-marbuta forms,
 *  Arabic-Indic digits, punctuation, spaces and letter case. */
export function normalizeAnswer(value) {
  return String(value ?? '')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ئ/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ة/g, 'ه')
    .replace(/[\u200e\u200f\u061c]/g, '')
    .replace(/[\s\u00a0]+/g, '')
    .replace(/[–—−]/g, '-')
    .replace(/[.,،؛;:!！؟?]/g, '')
    .toLowerCase()
}

export function matchesAnswer(input, accepted) {
  const normalized = normalizeAnswer(input)
  if (!normalized) return false
  return (accepted || []).some((answer) => normalizeAnswer(answer) === normalized)
}

/** Splits a string into grapheme-ish chunks so Arabic joins stay intact while
 *  the text is revealed one character at a time. */
export function toChars(text) {
  return Array.from(String(text ?? ''))
}
