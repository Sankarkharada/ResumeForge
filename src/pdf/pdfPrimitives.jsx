import { Children } from 'react'
import { View, Text, Link, Image } from '@react-pdf/renderer'
import { sanitizeForPdf } from '@/utils/text'

const clean = (children) =>
  Children.map(children, (c) => (typeof c === 'string' ? sanitizeForPdf(c) : c))

export const V = View
export const Img = Image

export function T({ children, ...props }) {
  return <Text {...props}>{clean(children)}</Text>
}

export function L({ children, ...props }) {
  return <Link {...props}>{clean(children)}</Link>
}
