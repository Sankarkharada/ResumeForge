import { z } from 'zod'
import { v4 as uuid } from 'uuid'
import { PERSONAL_FIELDS, LIST_SECTIONS, CUSTOM_ITEM, SKILL_CATEGORIES } from '@/data/sections'
import { lenientItemSchema } from '@/data/schemas'
import { SECTION_KEYS, SETTINGS_LIMITS, createBlankResume, defaultSettingsFor, emptyData } from '@/data/defaultResume'
import { TEMPLATES, FONTS } from '@/data/templates'
import { customKey } from '@/utils/resumeData'

export const EXPORT_APP = 'ResumeForge'
export const EXPORT_VERSION = 1
export const MAX_IMPORT_BYTES = 6 * 1024 * 1024

const num = (v, [min, max], fallback) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback

const list = (schema, max = 50) =>
  z.array(schema).catch([]).transform((a) => a.slice(0, max))

const personalSchema = lenientItemSchema(PERSONAL_FIELDS).omit({ id: true })
const customSchema = z.object({
  id: z.string().catch('').transform((v) => v || uuid()),
  title: z.string().catch('').transform((v) => v.slice(0, 80)),
  items: list(lenientItemSchema(CUSTOM_ITEM.fields)),
})
const tagList = z.array(z.string()).catch([]).transform((a) => a.map((s) => s.trim().slice(0, 60)).filter(Boolean).slice(0, 60))

function sanitizeSettings(raw, templateId, customIds) {
  const d = defaultSettingsFor(templateId)
  const s = raw && typeof raw === 'object' ? raw : {}
  const validKeys = new Set([...SECTION_KEYS, ...customIds])
  const order = Array.isArray(s.sectionOrder) ? s.sectionOrder.filter((k) => validKeys.has(k)) : []
  const unique = [...new Set(order)]
  for (const k of [...d.sectionOrder, ...customIds]) if (!unique.includes(k)) unique.push(k)
  return {
    primaryColor: /^#[0-9a-f]{6}$/i.test(s.primaryColor) ? s.primaryColor : d.primaryColor,
    fontFamily: FONTS[s.fontFamily] ? s.fontFamily : d.fontFamily,
    fontSize: num(s.fontSize, SETTINGS_LIMITS.fontSize, d.fontSize),
    headingSize: num(s.headingSize, SETTINGS_LIMITS.headingSize, d.headingSize),
    lineHeight: num(s.lineHeight, SETTINGS_LIMITS.lineHeight, d.lineHeight),
    sectionSpacing: num(s.sectionSpacing, SETTINGS_LIMITS.sectionSpacing, d.sectionSpacing),
    margin: num(s.margin, SETTINGS_LIMITS.margin, d.margin),
    sectionOrder: unique,
    hiddenSections: Array.isArray(s.hiddenSections) ? s.hiddenSections.filter((k) => validKeys.has(k)) : [],
  }
}

/**
 * Validate and clean imported JSON. Accepts the ResumeForge export wrapper or a
 * bare resume object. Throws an Error with a user-readable message when invalid.
 */
export function normalizeResume(input) {
  if (!input || typeof input !== 'object') throw new Error('This file is not a ResumeForge resume.')
  if (input.app && input.app !== EXPORT_APP) throw new Error('This file was not exported from ResumeForge.')
  if (typeof input.version === 'number' && input.version > EXPORT_VERSION) {
    throw new Error('This file was made by a newer version of ResumeForge.')
  }
  const src = input.resume && typeof input.resume === 'object' ? input.resume : input
  const d = src.data
  if (!d || typeof d !== 'object' || typeof d.personal !== 'object') {
    throw new Error('This file does not contain resume data.')
  }

  const data = emptyData()
  data.personal = { ...data.personal, ...personalSchema.parse(d.personal ?? {}), photo: typeof d.personal.photo === 'string' && d.personal.photo.startsWith('data:image/') ? d.personal.photo : '' }
  for (const [key, def] of Object.entries(LIST_SECTIONS)) {
    data[key] = list(lenientItemSchema(def.fields)).parse(d[key])
  }
  const skills = d.skills && typeof d.skills === 'object' ? d.skills : {}
  for (const c of SKILL_CATEGORIES) data.skills[c.key] = tagList.parse(skills[c.key])
  data.interests = tagList.parse(d.interests)
  data.customSections = list(customSchema, 12).parse(d.customSections)

  const templateId = TEMPLATES[src.templateId] ? src.templateId : 'modern'
  const name = typeof src.name === 'string' && src.name.trim() ? src.name.trim().slice(0, 80) : 'Imported resume'
  const resume = createBlankResume({ name, templateId, data })
  resume.settings = sanitizeSettings(src.settings, templateId, data.customSections.map((c) => customKey(c.id)))
  return resume
}

export function parseResumeFile(text) {
  let json
  try {
    json = JSON.parse(text)
  } catch {
    throw new Error('That file is not valid JSON.')
  }
  return normalizeResume(json)
}

export function serializeResume(resume) {
  return JSON.stringify(
    {
      app: EXPORT_APP,
      version: EXPORT_VERSION,
      exportedAt: new Date().toISOString(),
      resume: { name: resume.name, templateId: resume.templateId, settings: resume.settings, data: resume.data },
    },
    null,
    2,
  )
}
