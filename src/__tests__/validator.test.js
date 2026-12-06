import { describe, it, expect } from 'vitest'
import { normalizeResume, parseResumeFile, serializeResume } from '@/utils/resumeValidator'
import { createBlankResume } from '@/data/defaultResume'
import { createDemoData } from '@/data/demoResume'

describe('JSON import validation', () => {
  it('round-trips an export', () => {
    const original = createBlankResume({ name: 'Test', templateId: 'elegant', data: createDemoData() })
    const back = parseResumeFile(serializeResume(original))
    expect(back.name).toBe('Test')
    expect(back.templateId).toBe('elegant')
    expect(back.data.personal.fullName).toBe('Ananya Rao')
    expect(back.data.experience).toHaveLength(2)
    expect(back.id).not.toBe(original.id)
  })
  it('rejects garbage', () => {
    expect(() => parseResumeFile('not json')).toThrow()
    expect(() => normalizeResume({ hello: 'world' })).toThrow()
    expect(() => normalizeResume({ app: 'Other', data: {} })).toThrow()
  })
  it('clamps out-of-range settings and unknown templates', () => {
    const r = normalizeResume({ resume: { templateId: 'nope', settings: { fontSize: 99, primaryColor: 'red' }, data: { personal: { fullName: 'A' } } } })
    expect(r.templateId).toBe('modern')
    expect(r.settings.fontSize).toBe(12)
    expect(r.settings.primaryColor).toBe('#0b6b66')
  })
})
