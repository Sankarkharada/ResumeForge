import { createContext, useContext } from 'react'
import { PDF_FONT_TO_CSS } from '@/data/templates'

/**
 * HTML versions of the four layout primitives. They accept the same style
 * objects as react-pdf (numbers are points) so templates are written once.
 */

const UNITLESS = new Set(['flex', 'flexGrow', 'flexShrink', 'lineHeight', 'opacity', 'zIndex', 'fontWeight'])
const InText = createContext(false)

export function css(style) {
  const out = {}
  for (const [k, v] of Object.entries(style || {})) {
    if (v === undefined || v === null || v === false) continue
    if (k === 'fontFamily') out.fontFamily = PDF_FONT_TO_CSS[v] ?? v
    else if (typeof v === 'number' && !UNITLESS.has(k)) out[k] = `${v}pt`
    else out[k] = v
  }
  return out
}

const viewBase = { display: 'flex', flexDirection: 'column', boxSizing: 'border-box', minWidth: 0, flexShrink: 0 }
const textBase = { margin: 0, minWidth: 0, flexShrink: 0, overflowWrap: 'break-word' }

// eslint-disable-next-line no-unused-vars
export function V({ style, children, wrap, minPresenceAhead, ...rest }) {
  return (
    <div style={{ ...viewBase, ...css(style) }} {...rest}>
      {children}
    </div>
  )
}

export function T({ style, children }) {
  const nested = useContext(InText)
  if (nested) return <span style={css(style)}>{children}</span>
  return (
    <InText.Provider value>
      <div style={{ ...textBase, ...css(style) }}>{children}</div>
    </InText.Provider>
  )
}

export function L({ src, style, children }) {
  return (
    <a href={src} target="_blank" rel="noreferrer noopener" style={{ ...css(style) }}>
      {children}
    </a>
  )
}

export function Img({ src, style }) {
  return <img src={src} alt="" style={{ display: 'block', flexShrink: 0, ...css(style) }} />
}

export const HTML_PRIMITIVES = { V, T, L, Img }
