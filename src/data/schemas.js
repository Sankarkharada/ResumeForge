import { z } from 'zod'
import { v4 as uuid } from 'uuid'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const URL_RE = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(:\d+)?(\/\S*)?$/i
const PHONE_RE = /^\+?[\d\s().-]{6,}$/
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/

/** Strict zod schema for one form field, driven by the field config. */
function fieldSchema(field) {
  const max = field.max ?? 200
  if (field.type === 'checkbox') return z.boolean()

  let s = z.string().max(max, `Keep this under ${max} characters`)
  if (field.type === 'email') s = s.refine((v) => !v || EMAIL_RE.test(v), 'Enter a valid email address')
  if (field.type === 'url') s = s.refine((v) => !v || URL_RE.test(v.trim()), 'Enter a valid link, e.g. github.com/you')
  if (field.type === 'tel') s = s.refine((v) => !v || PHONE_RE.test(v), 'Enter a valid phone number')
  if (field.type === 'month') s = s.refine((v) => !v || MONTH_RE.test(v), 'Use a valid month')
  if (field.required) s = s.refine((v) => v.trim().length > 0, 'This field is required')
  return s
}

/** Form schema for a list of fields (optionally with an id for list items). */
export function buildSchema(fields, { withId = false } = {}) {
  const shape = withId ? { id: z.string() } : {}
  for (const field of fields) shape[field.name] = fieldSchema(field)
  const hasDates = fields.some((x) => x.name === 'startDate') && fields.some((x) => x.name === 'endDate')
  const obj = z.object(shape).passthrough()
  if (!hasDates) return obj
  return obj.superRefine((v, ctx) => {
    if (v.startDate && v.endDate && !v.current && v.endDate < v.startDate) {
      ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'End date must be after the start date' })
    }
  })
}

const lenientString = (max) =>
  z
    .string()
    .catch('')
    .transform((v) => v.slice(0, max))

/** Forgiving schema used when importing files: bad values fall back to defaults. */
export function lenientItemSchema(fields) {
  const shape = { id: z.string().catch('').transform((v) => v || uuid()) }
  for (const field of fields) {
    shape[field.name] = field.type === 'checkbox' ? z.boolean().catch(false) : lenientString(field.max ?? 300)
  }
  return z.object(shape)
}
