// Only prefill a length supported by an unambiguous measurement in the source.
// Never substitute the shortfall, a panel dimension or a previous slider value.
export function verifiedStrip(story: string, proposed: unknown) {
  const normalized = story.replace(/[०-९೦-೯]/g, (d) =>
    String(d.charCodeAt(0) - (d >= '೦' ? 0xce6 : 0x966)),
  )
  const units = /(?<![\d.,-])(\d+(?:[.,]\d+)?)\s*(?:cm\b|centimet(?:er|re)s?\b|सेमी|ಸೆಂಮೀ)/giu
  const lengths = new Set(
    Array.from(normalized.matchAll(units), (m) => Number(m[1].replace(',', '.'))).filter(
      (n) => n !== 40 && n !== 100,
    ),
  )
  return typeof proposed === 'number' &&
    Number.isInteger(proposed) &&
    proposed >= 5 &&
    proposed <= 35 &&
    lengths.size === 1 &&
    lengths.has(proposed)
    ? proposed
    : null
}
