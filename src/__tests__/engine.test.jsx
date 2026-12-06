import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { buildResume } from '@/templates/engine'
import { HTML_PRIMITIVES } from '@/preview/htmlPrimitives'
import { TEMPLATE_LIST } from '@/data/templates'
import { createBlankResume } from '@/data/defaultResume'
import { createDemoData } from '@/data/demoResume'

describe('template engine', () => {
  for (const t of TEMPLATE_LIST) {
    it(`${t.name} renders all content from the shared data`, () => {
      const resume = createBlankResume({ templateId: t.id, data: createDemoData() })
      const { blocks } = buildResume(resume, HTML_PRIMITIVES)
      expect(blocks.length).toBeGreaterThan(15)
      const html = renderToStaticMarkup(<div>{blocks.map((b) => <div key={b.key}>{b.node}</div>)}</div>)
      for (const needle of ['Ananya Rao', 'Northwind Technologies', 'Osmania University', 'CampusConnect', 'React', 'AWS Certified']) {
        expect(html).toContain(needle)
      }
    })
  }

  it('omits hidden and empty sections', () => {
    const resume = createBlankResume({ data: createDemoData() })
    resume.settings.hiddenSections = ['projects']
    resume.data.certifications = []
    const html = renderToStaticMarkup(<div>{buildResume(resume, HTML_PRIMITIVES).blocks.map((b) => <div key={b.key}>{b.node}</div>)}</div>)
    expect(html).not.toContain('CampusConnect')
    expect(html).not.toContain('Certifications')
  })

  it('switching template keeps data identical', () => {
    const data = createDemoData()
    const a = createBlankResume({ templateId: 'modern', data })
    const b = { ...a, templateId: 'ats' }
    expect(JSON.stringify(a.data)).toBe(JSON.stringify(b.data))
  })
})
