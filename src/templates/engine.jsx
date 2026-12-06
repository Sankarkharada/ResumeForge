import { getTemplate, getFont } from '@/data/templates'
import { SECTION_TITLES, SKILL_CATEGORIES } from '@/data/sections'
import { dateRange, fmtMonth } from '@/utils/dates'
import { bulletLines, ensureUrl, displayUrl } from '@/utils/text'
import { isCustomKey, visibleSectionKeys } from '@/utils/resumeData'

/**
 * One layout engine for all eight templates. It turns a resume into a list of
 * "blocks" built from four primitives (V = view, T = text, L = link, Img).
 * The same blocks render to HTML (live preview) and to react-pdf (PDF export),
 * so both outputs share one source of truth. All sizes are in points.
 */

export const PAGE = { width: 595.28, height: 841.89 }
export const PX_PER_PT = 96 / 72

const INK = '#1f2937'
const MUTED = '#6b7280'
const SUB = '#4b5563'

function parseHex(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '')
  if (!m) return [17, 24, 39]
  const n = parseInt(m[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const toHex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`

/** Mix a colour with white. amount 0 = original, 1 = white. */
export function tint(hex, amount) {
  return toHex(parseHex(hex).map((v) => v + (255 - v) * amount))
}

/** White or near-black, whichever reads better on the given background. */
export function onColor(hex) {
  const [r, g, b] = parseHex(hex)
  return 0.299 * r + 0.587 * g + 0.114 * b > 160 ? '#111827' : '#ffffff'
}

const bdr = (side, width, color) => ({
  [`border${side}Width`]: width,
  [`border${side}Color`]: color,
  [`border${side}Style`]: 'solid',
})
const pad = (t, r, b = t, l = r) => ({ paddingTop: t, paddingRight: r, paddingBottom: b, paddingLeft: l })

export function buildResume(resume, P) {
  const { V, T, L, Img } = P
  const { data, settings: s } = resume
  const tpl = getTemplate(resume.templateId)
  const font = getFont(s.fontFamily)
  const base = s.fontSize
  const color = s.primaryColor
  const lh = s.lineHeight
  const gap = s.sectionSpacing
  const entryGap = Math.round(base * 0.8 * 10) / 10
  const headFont = tpl.headingFont === 'mono' ? 'Courier' : font.pdf
  const p = data.personal

  const text = (extra) => ({ fontFamily: font.pdf, fontSize: base, lineHeight: lh, color: INK, ...extra })
  const bold = (extra) => text({ fontWeight: 'bold', ...extra })

  // Inline **bold** typed by the user renders as real bold, never as raw asterisks.
  const rich = (str) => {
    const parts = String(str).split(/\*\*(.+?)\*\*/g)
    if (parts.length === 1) return str
    return parts.map((part, i) => (i % 2 ? <T key={i} style={{ fontWeight: 'bold' }}>{part}</T> : part))
  }

  // Panel style applied to every block of the section being built (Fresher, Technical).
  let fx = {}
  const hasPanel = () => !!fx.backgroundColor

  const blocks = []
  const add = (node, keep = false, ahead = 40) =>
    blocks.push({ key: `b${blocks.length}`, node, keep, ahead })

  // ---------- inline helpers ----------
  const joinNodes = (items, col) =>
    items.flatMap((it, i) => {
      const node = it.href ? (
        <L key={`l${i}`} src={it.href} style={{ color: col, textDecoration: 'none' }}>
          {it.text}
        </L>
      ) : (
        it.text
      )
      return i ? [' | ', node] : [node]
    })

  const linkItems = (pairs, col) =>
    joinNodes(
      pairs
        .filter(([, url]) => url && url.trim())
        .map(([label, url]) => ({ text: tpl.showUrls ? displayUrl(url) : label, href: ensureUrl(url) })),
      col,
    )

  // ---------- header ----------
  const name = p.fullName.trim() || 'Your Name'
  const contactItems = [
    p.email && { text: p.email, href: `mailto:${p.email}` },
    p.phone && { text: p.phone, href: `tel:${p.phone.replace(/\s+/g, '')}` },
    p.location && { text: p.location },
    ...[p.linkedin, p.github, p.portfolio]
      .filter((u) => u && u.trim())
      .map((u) => ({ text: displayUrl(u), href: ensureUrl(u) })),
  ].filter(Boolean)
  const contactLine = (col, align) =>
    contactItems.length > 0 && (
      <T style={text({ color: col, textAlign: align, fontSize: base - 0.5, paddingTop: 3 })}>
        {joinNodes(contactItems, col)}
      </T>
    )

  const photo = tpl.photo && p.photo ? p.photo : ''
  const nameColor = tpl.nameColor === 'ink' ? INK : color
  const nameSize = Math.round(base * (tpl.header === 'creative' ? 3 : 2.6) * 10) / 10
  const nameStyle = (align) =>
    text({
      fontSize: nameSize,
      fontWeight: tpl.lightName ? 'normal' : 'bold',
      color: nameColor,
      textAlign: align,
      lineHeight: 1.2,
      letterSpacing: tpl.nameSpacing || 0,
      textTransform: tpl.nameCaps ? 'uppercase' : 'none',
      ...(tpl.header === 'tech' ? { fontFamily: 'Courier' } : {}),
    })
  const rule = () => {
    if (tpl.rule === 'thin') return <V style={{ marginTop: 8, height: 0.75, backgroundColor: '#9ca3af' }} />
    if (tpl.rule === 'thick') return <V style={{ marginTop: 8, height: 2, backgroundColor: color }} />
    if (tpl.rule === 'accent')
      return <V style={{ marginTop: 8, width: 40, height: 3, backgroundColor: color, alignSelf: tpl.header === 'center' ? 'center' : 'flex-start' }} />
    return null
  }

  if (tpl.header === 'card') {
    const fg = onColor(color)
    add(
      <V style={{ backgroundColor: color, borderRadius: 6, flexDirection: 'row', alignItems: 'center', ...pad(14, 16) }}>
        {photo && <Img src={photo} style={{ width: 58, height: 58, borderRadius: 29, objectFit: 'cover', marginRight: 14 }} />}
        <V style={{ flex: 1 }}>
          <T style={{ ...nameStyle('left'), color: fg }}>{name}</T>
          {p.title && <T style={text({ fontSize: base + 2, color: fg, paddingTop: 2 })}>{p.title}</T>}
          {contactLine(fg, 'left')}
        </V>
      </V>,
    )
  } else if (tpl.header === 'creative') {
    add(
      <V>
        <V style={{ flexDirection: 'row', alignItems: 'center' }}>
          {photo && <Img src={photo} style={{ width: 64, height: 64, borderRadius: 32, objectFit: 'cover', marginRight: 14 }} />}
          <V style={{ flex: 1 }}>
            <T style={nameStyle('left')}>{name}</T>
            {p.title && (
              <T style={text({ fontSize: base + 1, color: MUTED, letterSpacing: 1.5, textTransform: 'uppercase', paddingTop: 2 })}>{p.title}</T>
            )}
            {contactLine(SUB, 'left')}
          </V>
        </V>
        {rule()}
      </V>,
    )
  } else if (tpl.header === 'split') {
    add(
      <V>
        <V style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
          {photo && <Img src={photo} style={{ width: 56, height: 56, borderRadius: 6, objectFit: 'cover', marginRight: 12 }} />}
          <V style={{ flex: 1, paddingRight: 10 }}>
            <T style={nameStyle('left')}>{name}</T>
            {p.title && <T style={text({ fontSize: base + 2, color: SUB, paddingTop: 2 })}>{p.title}</T>}
          </V>
          <V style={{ maxWidth: 210, alignItems: 'flex-end' }}>
            {contactItems.map((it, i) => (
              <T key={i} style={text({ fontSize: base - 0.5, color: SUB, textAlign: 'right' })}>
                {joinNodes([it], SUB)}
              </T>
            ))}
          </V>
        </V>
        {rule()}
      </V>,
    )
  } else if (tpl.header === 'tech') {
    add(
      <V>
        <T style={nameStyle('left')}>{name}</T>
        {p.title && <T style={text({ fontFamily: 'Courier', fontSize: base + 1, color: SUB, paddingTop: 2 })}>{p.title}</T>}
        {contactLine(SUB, 'left')}
        {rule()}
      </V>,
    )
  } else {
    const align = tpl.header === 'center' ? 'center' : 'left'
    add(
      <V>
        {photo && tpl.header === 'center' && (
          <V style={{ alignItems: 'center', paddingBottom: 6 }}>
            <Img src={photo} style={{ width: 56, height: 56, borderRadius: 28, objectFit: 'cover' }} />
          </V>
        )}
        <T style={nameStyle(align)}>{name}</T>
        {p.title && (
          <T style={text({ fontSize: base + 1.5, color: SUB, textAlign: align, paddingTop: 2, fontStyle: tpl.italicSub ? 'italic' : 'normal' })}>{p.title}</T>
        )}
        {contactLine(SUB, align)}
        {rule()}
      </V>,
    )
  }

  // ---------- section titles ----------
  const sectionTitle = (title) => {
    const hs = s.headingSize
    const head = (extra) => ({ fontFamily: headFont, fontSize: hs, fontWeight: 'bold', lineHeight: 1.2, ...extra })
    const wrap = (inner) => (
      <V style={{ paddingTop: gap }}>
        {hasPanel() ? <V style={{ ...fx, paddingTop: 7 }}>{inner}</V> : inner}
      </V>
    )
    switch (tpl.heading) {
      case 'rule':
        return wrap(
          <V style={{ ...bdr('Bottom', 1, '#6b7280'), paddingBottom: 2 }}>
            <T style={head({ color: INK, textTransform: 'uppercase', letterSpacing: 0.8 })}>{title}</T>
          </V>,
        )
      case 'bar':
        return wrap(
          <V style={{ ...bdr('Left', 3, color), paddingLeft: 7 }}>
            <T style={head({ color, textTransform: 'uppercase', letterSpacing: 0.6 })}>{title}</T>
          </V>,
        )
      case 'band':
        return wrap(
          <V style={{ backgroundColor: tint(color, 0.88), ...pad(3, 8) }}>
            <T style={head({ color, textTransform: 'uppercase', letterSpacing: 1 })}>{title}</T>
          </V>,
        )
      case 'dot':
        return wrap(
          <V style={{ flexDirection: 'row', alignItems: 'center' }}>
            <V style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color, marginRight: 7 }} />
            <T style={head({ color, fontSize: hs + 1 })}>{title}</T>
          </V>,
        )
      case 'underline':
        return wrap(
          <V>
            <T style={head({ color, textTransform: 'uppercase', letterSpacing: 0.6 })}>{title}</T>
            <V style={{ marginTop: 3, width: 28, height: 2, backgroundColor: color }} />
          </V>,
        )
      case 'center':
        return wrap(
          <V style={{ ...bdr('Bottom', 0.5, tint(color, 0.4)), paddingBottom: 3 }}>
            <T style={head({ color, textAlign: 'center', textTransform: 'uppercase', letterSpacing: 2, fontWeight: 'normal' })}>{title}</T>
          </V>,
        )
      case 'tech':
        return wrap(
          <V style={{ flexDirection: 'row', alignItems: 'center' }}>
            <T style={head({ color, textTransform: 'uppercase', letterSpacing: 1.2 })}>{title}</T>
            <V style={{ flex: 1, height: 0.75, backgroundColor: tint(color, 0.45), marginLeft: 8 }} />
          </V>,
        )
      case 'pill':
        return wrap(
          <V style={{ alignSelf: 'flex-start', backgroundColor: color, borderRadius: 10, ...pad(2.5, 10) }}>
            <T style={head({ color: onColor(color), textTransform: 'uppercase', letterSpacing: 0.8 })}>{title}</T>
          </V>,
        )
      case 'hairline':
        return wrap(
          <V>
            <T style={head({ color: SUB, fontWeight: 'normal', textTransform: 'uppercase', letterSpacing: 2.5 })}>{title}</T>
            <V style={{ marginTop: 5, height: 0.5, backgroundColor: '#d1d5db' }} />
          </V>,
        )
      default:
        return wrap(
          <T style={head({ color: SUB, fontWeight: 'normal', textTransform: 'uppercase', letterSpacing: 2, fontSize: hs - 0.5, paddingBottom: 1 })}>{title}</T>,
        )
    }
  }

  // ---------- entries ----------
  const timeline = tpl.entry === 'timeline'
  const ws = timeline ? { ...bdr('Left', 1.5, tint(color, 0.55)), paddingLeft: 9, marginLeft: 3 } : {}
  const wrapEntry = (top, node) => <V style={{ paddingTop: top, ...ws, ...fx }}>{node}</V>
  const bulletColor = tpl.atsSafe ? INK : color

  const paragraph = (str, extra) => add(wrapEntry(2, <T style={text(extra)}>{rich(str)}</T>))
  const bullet = (line) =>
    add(
      wrapEntry(
        1.5,
        <V style={{ flexDirection: 'row', paddingLeft: 3 }}>
          <T style={text({ width: 10, color: bulletColor })}>{'\u2022'}</T>
          <T style={text({ flex: 1 })}>{rich(line)}</T>
        </V>,
      ),
    )
  const body = (str) => {
    const lines = bulletLines(str)
    if (lines.length === 1) paragraph(lines[0])
    else lines.forEach(bullet)
  }

  function entry({ title, subtitle, right, rightSub, extra, desc, bullets = [] }) {
    const sub = text({ color: SUB, fontStyle: tpl.italicSub ? 'italic' : 'normal' })
    const titleStyle = bold(hasPanel() ? { fontSize: base + 1 } : {})
    let head
    if (tpl.entry === 'stacked') {
      head = (
        <V>
          <T style={titleStyle}>{title}</T>
          {subtitle && <T style={sub}>{subtitle}</T>}
          {right && <T style={text({ color: MUTED })}>{right}</T>}
          {rightSub && <T style={text({ color: MUTED })}>{rightSub}</T>}
        </V>
      )
    } else {
      head = (
        <V style={{ flexDirection: 'row' }}>
          <V style={{ flex: 1, paddingRight: 8 }}>
            <T style={titleStyle}>{title}</T>
            {subtitle && <T style={sub}>{subtitle}</T>}
          </V>
          {(right || rightSub) && (
            <V style={{ maxWidth: 190, alignItems: 'flex-end' }}>
              {right && <T style={text({ color: MUTED, textAlign: 'right' })}>{right}</T>}
              {rightSub && <T style={text({ color: MUTED, textAlign: 'right' })}>{rightSub}</T>}
            </V>
          )}
        </V>
      )
    }
    add(wrapEntry(entryGap, head), true, 30)
    if (extra) paragraph(extra, { color: SUB, fontStyle: 'italic' })
    if (desc) body(desc)
    bullets.forEach(bullet)
  }

  // ---------- skills ----------
  const chip = (item, i) => {
    const solid = tpl.chip === 'solid'
    return (
      <T
        key={`${item}-${i}`}
        style={text({
          fontSize: base - 1,
          lineHeight: 1.2,
          color: solid ? onColor(color) : color,
          backgroundColor: solid ? color : tint(color, 0.88),
          borderRadius: 3,
          ...pad(2.5, 6),
          marginRight: 4,
          marginBottom: 4,
        })}
      >
        {item}
      </T>
    )
  }

  function skillBlocks() {
    SKILL_CATEGORIES.filter((c) => data.skills[c.key]?.length).forEach((c, i) => {
      const items = data.skills[c.key]
      if (tpl.skills === 'chips') {
        add(
          <V style={{ paddingTop: i ? 5 : 4, ...fx }}>
            <T style={bold({ fontSize: base - 0.5, color: SUB })}>{c.label}</T>
            <V style={{ flexDirection: 'row', flexWrap: 'wrap', paddingTop: 3 }}>{items.map(chip)}</V>
          </V>,
        )
      } else {
        const inline = tpl.skills === 'inline'
        add(
          <V style={{ paddingTop: i ? 2 : 4, ...fx }}>
            <T style={text()}>
              <T style={inline ? text({ color: MUTED }) : bold(tpl.headingFont === 'mono' ? { fontFamily: 'Courier', color } : {})}>{`${c.label}: `}</T>
              {items.join(inline ? ' \u00B7 ' : ', ')}
            </T>
          </V>,
        )
      }
    })
  }

  // ---------- sections ----------
  const links = (pairs) => {
    const nodes = linkItems(pairs, color)
    return nodes.length ? nodes : null
  }

  const SECTION_BUILDERS = {
    summary: () => paragraph(p.summary.trim(), { paddingTop: 0 }),
    experience: () =>
      data.experience
        .filter((e) => e.position || e.company)
        .forEach((e) =>
          entry({
            title: e.position || e.company,
            subtitle: [e.position ? e.company : '', e.type].filter(Boolean).join(' | '),
            right: dateRange(e.startDate, e.endDate, e.current),
            rightSub: e.location,
            bullets: [...bulletLines(e.responsibilities), ...bulletLines(e.achievements)],
          }),
        ),
    education: () =>
      data.education
        .filter((e) => e.institution || e.degree)
        .forEach((e) =>
          entry({
            title: e.degree ? `${e.degree}${e.field ? ` in ${e.field}` : ''}` : e.institution,
            subtitle: e.degree ? e.institution : e.field,
            right: dateRange(e.startDate, e.endDate),
            rightSub: e.grade ? `Grade: ${e.grade}` : '',
            desc: e.description,
          }),
        ),
    projects: () =>
      data.projects
        .filter((x) => x.title)
        .forEach((x) =>
          entry({
            title: x.title,
            subtitle: x.technologies ? `Tech: ${x.technologies}` : '',
            right: links([['GitHub', x.github], ['Live demo', x.demo]]),
            desc: x.description,
          }),
        ),
    skills: skillBlocks,
    certifications: () =>
      data.certifications
        .filter((c) => c.name)
        .forEach((c) =>
          entry({
            title: c.name,
            subtitle: c.issuer,
            right: fmtMonth(c.date),
            rightSub: links([['View credential', c.url]]),
          }),
        ),
    achievements: () =>
      data.achievements
        .filter((a) => a.title)
        .forEach((a) => entry({ title: a.title, right: fmtMonth(a.date), desc: a.description })),
    languages: () => {
      const line = data.languages
        .filter((l) => l.name)
        .map((l) => (l.level ? `${l.name} (${l.level})` : l.name))
        .join(', ')
      if (line) paragraph(line, { paddingTop: 0 })
    },
    volunteer: () =>
      data.volunteer
        .filter((v) => v.role || v.organization)
        .forEach((v) =>
          entry({
            title: v.role || v.organization,
            subtitle: v.role ? v.organization : '',
            right: dateRange(v.startDate, v.endDate),
            desc: v.description,
          }),
        ),
    publications: () =>
      data.publications
        .filter((x) => x.title)
        .forEach((x) =>
          entry({
            title: x.title,
            subtitle: x.publisher,
            right: fmtMonth(x.date),
            rightSub: links([['View publication', x.url]]),
            desc: x.description,
          }),
        ),
    interests: () => paragraph(data.interests.join(', '), { paddingTop: 0 }),
  }

  const PANEL_FEATURED = { backgroundColor: tint(color, 0.93), paddingLeft: 10, paddingRight: 10 }
  const PANEL_SKILLS = { backgroundColor: '#f1f5f9', paddingLeft: 9, paddingRight: 9 }

  for (const key of visibleSectionKeys(resume)) {
    const featured = (tpl.featured || []).includes(key)
    const skillsPanel = key === 'skills' && tpl.skillsPanel
    fx = featured ? PANEL_FEATURED : {}
    if (isCustomKey(key)) {
      const sec = data.customSections.find((c) => `custom:${c.id}` === key)
      add(sectionTitle(sec.title || 'Custom section'), true, 70)
      sec.items
        .filter((i) => i.heading)
        .forEach((i) => entry({ title: i.heading, subtitle: i.subheading, right: fmtMonth(i.date), desc: i.description }))
    } else {
      add(sectionTitle(SECTION_TITLES[key]), true, 70)
      if (skillsPanel) fx = PANEL_SKILLS
      SECTION_BUILDERS[key]()
    }
    if (hasPanel()) add(<V style={{ ...fx, height: 8 }} />)
    fx = {}
  }

  return {
    blocks,
    margin: s.margin,
    pageStyle: {
      paddingTop: s.margin,
      paddingRight: s.margin,
      paddingBottom: s.margin,
      paddingLeft: s.margin,
      fontFamily: font.pdf,
      fontSize: base,
      lineHeight: lh,
      color: INK,
      backgroundColor: '#ffffff',
    },
  }
}
