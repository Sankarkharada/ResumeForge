import { describe, it, expect } from 'vitest'
import { bulletLines, ensureUrl, displayUrl, sanitizeForPdf, isMeaningful } from '@/utils/text'
import { fmtMonth, dateRange } from '@/utils/dates'

describe('text helpers', () => {
  it('splits bullets and strips markers', () => {
    expect(bulletLines('- one\n\u2022 two\n\n  three ')).toEqual(['one', 'two', 'three'])
  })
  it('normalises urls', () => {
    expect(ensureUrl('github.com/a')).toBe('https://github.com/a')
    expect(displayUrl('https://www.github.com/a/')).toBe('github.com/a')
  })
  it('keeps PDF-safe characters and replaces unsupported ones', () => {
    expect(sanitizeForPdf('Caf\u00e9 \u2013 R\u00e9sum\u00e9')).toBe('Caf\u00e9 \u2013 R\u00e9sum\u00e9')
    expect(sanitizeForPdf('\u0101')).toBe('a')
    expect(sanitizeForPdf('\u0c05')).toBe('?')
  })
  it('detects meaningful items', () => {
    expect(isMeaningful({ id: 'x', a: '', b: ' ' })).toBe(false)
    expect(isMeaningful({ id: 'x', a: 'hi' })).toBe(true)
  })
  it('formats dates', () => {
    expect(fmtMonth('2023-05')).toBe('May 2023')
    expect(dateRange('2023-01', '', true)).toBe('Jan 2023 \u2013 Present')
  })
})
