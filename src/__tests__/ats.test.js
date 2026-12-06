import { describe, it, expect } from 'vitest'
import { getCompletion, runAtsCheck } from '@/utils/atsChecker'
import { createBlankResume } from '@/data/defaultResume'
import { createDemoData } from '@/data/demoResume'

describe('ATS checklist and completion', () => {
  it('scores an empty resume low and flags missing basics', () => {
    const r = createBlankResume()
    expect(getCompletion(r)).toBe(0)
    const report = runAtsCheck(r)
    expect(report.checks.find((c) => c.id === 'name').status).toBe('fail')
    expect(report.score).toBeLessThan(40)
  })
  it('scores the demo resume high', () => {
    const r = createBlankResume({ data: createDemoData(), templateId: 'ats' })
    expect(getCompletion(r)).toBeGreaterThanOrEqual(90)
    expect(runAtsCheck(r).score).toBeGreaterThan(85)
  })
  it('recommends ATS Classic for styled templates only', () => {
    const data = createDemoData()
    expect(runAtsCheck(createBlankResume({ data, templateId: 'creative' })).recommend.templateId).toBe('ats')
    expect(runAtsCheck(createBlankResume({ data, templateId: 'ats' })).recommend).toBeNull()
  })
})
