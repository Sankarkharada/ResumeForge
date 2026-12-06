import { describe, it, expect } from 'vitest'
import { createElement as h, isValidElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { buildResume } from '@/templates/engine'
import { HTML_PRIMITIVES } from '@/preview/htmlPrimitives'
import { TEMPLATE_LIST } from '@/data/templates'
import { applyTemplate, createBlankResume, templateLook } from '@/data/defaultResume'
import { createDemoData } from '@/data/demoResume'

const html = (resume) =>
  renderToStaticMarkup(<div>{buildResume(resume, HTML_PRIMITIVES).blocks.map((b) => <div key={b.key}>{b.node}</div>)}</div>)

// Plain stand-in primitives; the engine's element tree is inspected directly.
const P = { V: (p) => h('V', p), T: (p) => h('T', p), L: (p) => h('L', p), Img: (p) => h('Img', p) }
function walk(node, onString, onStyle) {
  if (Array.isArray(node)) return node.forEach((n) => walk(n, onString, onStyle))
  if (typeof node === 'string') return onString?.(node)
  if (isValidElement(node)) {
    if (node.props.style) onStyle?.(node.props.style)
    walk(node.props.children, onString, onStyle)
  }
}

const PDF_STYLE_KEYS = new Set([
  'flexDirection', 'flex', 'alignItems', 'alignSelf', 'justifyContent', 'flexWrap', 'width', 'height', 'maxWidth',
  'marginTop', 'marginRight', 'marginBottom', 'marginLeft', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'backgroundColor', 'color', 'fontSize', 'fontFamily', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing',
  'textTransform', 'textAlign', 'textDecoration', 'borderRadius', 'objectFit', 'opacity',
  'borderTopWidth', 'borderTopColor', 'borderTopStyle', 'borderBottomWidth', 'borderBottomColor', 'borderBottomStyle',
  'borderLeftWidth', 'borderLeftColor', 'borderLeftStyle', 'borderRightWidth', 'borderRightColor', 'borderRightStyle',
])

describe('template quality', () => {
  it('every template has a distinct header / heading / entry / skills design', () => {
    const sigs = TEMPLATE_LIST.map((t) => [t.header, t.heading, t.entry, t.skills].join('|'))
    expect(new Set(sigs).size).toBe(TEMPLATE_LIST.length)
  })

  it('every template has its own look defaults (colour, font, spacing)', () => {
    const looks = TEMPLATE_LIST.map((t) => JSON.stringify(templateLook(t.id)))
    expect(new Set(looks).size).toBe(TEMPLATE_LIST.length)
  })

  it('no template draws markdown symbols (## or **) from its own chrome', () => {
    for (const t of TEMPLATE_LIST) {
      const out = html(createBlankResume({ templateId: t.id, data: createDemoData() }))
      expect(out).not.toContain('##')
      expect(out).not.toContain('**')
    }
  })

  it('renders user-typed **bold** as formatting, not asterisks', () => {
    const data = createDemoData()
    data.experience[0].responsibilities = 'Cut costs by **40%** in one quarter'
    data.personal.summary = 'Engineer who ships **fast** and tests well, with five years of delivery behind them.'
    const out = html(createBlankResume({ templateId: 'fresher', data }))
    expect(out).not.toContain('**')
    expect(out).toContain('font-weight:bold">40%')
    expect(out).toContain('font-weight:bold">fast')
  })

  it('Fresher puts education and projects first, in highlighted panels', () => {
    const resume = createBlankResume({ templateId: 'fresher', data: createDemoData() })
    const out = html(resume)
    expect(out.indexOf('Education')).toBeLessThan(out.indexOf('Work Experience'))
    expect(out.indexOf('Projects')).toBeLessThan(out.indexOf('Work Experience'))
    expect(out).toContain('background-color:#')
  })

  it('Technical puts the skills panel right after the summary', () => {
    const out = html(createBlankResume({ templateId: 'technical', data: createDemoData() }))
    expect(out.indexOf('Skills')).toBeLessThan(out.indexOf('Work Experience'))
    expect(out.indexOf('Professional Summary')).toBeLessThan(out.indexOf('Skills'))
  })

  it('switching templates preserves every part of the data object', () => {
    let resume = createBlankResume({ templateId: 'modern', data: createDemoData() })
    resume.data.customSections = [{ id: 'c1', title: 'Speaking', items: [{ id: 'i1', heading: 'DevFest', subheading: '', date: '', description: 'Keynote' }] }]
    resume.data.personal.photo = 'data:image/jpeg;base64,AAAA'
    const before = JSON.stringify(resume.data)
    for (const t of TEMPLATE_LIST) {
      resume = applyTemplate(resume, t.id)
      expect(resume.templateId).toBe(t.id)
      expect(JSON.stringify(resume.data)).toBe(before)
    }
  })

  it('switching keeps the user\'s section order and hidden sections', () => {
    const base = createBlankResume({ templateId: 'modern', data: createDemoData() })
    base.settings.sectionOrder = [...base.settings.sectionOrder].reverse()
    base.settings.hiddenSections = ['interests']
    const next = applyTemplate(base, 'elegant')
    expect(next.settings.sectionOrder).toEqual(base.settings.sectionOrder)
    expect(next.settings.hiddenSections).toEqual(['interests'])
  })

  it('all content sections appear in every template (additional sections too)', () => {
    const data = createDemoData()
    data.volunteer = [{ id: 'v', role: 'Mentor', organization: 'CodeForGood', startDate: '2021-01', endDate: '2022-01', description: 'Weekly sessions' }]
    data.publications = [{ id: 'p', title: 'Scaling WebSockets', publisher: 'IEEE', date: '2023-02', url: 'doi.org/x', description: '' }]
    data.customSections = [{ id: 'c1', title: 'Speaking', items: [{ id: 'i1', heading: 'DevFest Talk', subheading: '', date: '', description: '' }] }]
    for (const t of TEMPLATE_LIST) {
      const resume = createBlankResume({ templateId: t.id, data })
      resume.settings.sectionOrder.push('custom:c1')
      const out = html(resume)
      for (const needle of ['Ananya Rao', 'Northwind', 'Osmania', 'CampusConnect', 'AWS Certified', 'Smart India', 'Telugu', 'Mentor', 'Scaling WebSockets', 'DevFest Talk', 'Chess']) {
        expect(out).toContain(needle)
      }
    }
  })
})

describe('PDF compatibility audit (what the engine hands to react-pdf)', () => {
  for (const t of TEMPLATE_LIST) {
    it(`${t.name} only uses supported styles, fonts and weights`, () => {
      const styles = []
      const resume = createBlankResume({ templateId: t.id, data: createDemoData() })
      resume.data.personal.photo = 'data:image/jpeg;base64,AAAA'
      for (const b of buildResume(resume, P).blocks) walk(b.node, null, (st) => styles.push(st))
      expect(styles.length).toBeGreaterThan(30)
      for (const st of styles) {
        for (const [k, v] of Object.entries(st)) {
          expect(PDF_STYLE_KEYS.has(k)).toBe(true)
          if (k === 'fontFamily') expect(['Helvetica', 'Times-Roman', 'Courier'].includes(v)).toBe(true)
          if (k === 'fontWeight') expect(['normal', 'bold'].includes(v)).toBe(true)
          if (k === 'fontStyle') expect(['normal', 'italic'].includes(v)).toBe(true)
        }
      }
    })

    it(`${t.name} blocks are plain strings/elements (nothing react-pdf cannot lay out)`, () => {
      const { blocks, pageStyle } = buildResume(createBlankResume({ templateId: t.id, data: createDemoData() }), P)
      expect(pageStyle.paddingTop).toBeGreaterThan(0)
      let chars = 0
      for (const b of blocks) {
        expect(isValidElement(b.node)).toBe(true)
        walk(b.node, (s) => { chars += s.length }, null)
      }
      expect(chars).toBeGreaterThan(1500)
    })
  }
})
