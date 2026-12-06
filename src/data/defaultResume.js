import { v4 as uuid } from 'uuid'
import { getTemplate } from './templates'

export const SECTION_KEYS = [
  'summary', 'experience', 'education', 'projects', 'skills', 'certifications',
  'achievements', 'languages', 'volunteer', 'publications', 'interests',
]

export const SETTINGS_LIMITS = {
  fontSize: [8, 12],
  headingSize: [9, 16],
  lineHeight: [1.1, 1.8],
  sectionSpacing: [6, 30],
  margin: [20, 64],
}

export const emptyData = () => ({
  personal: {
    fullName: '', title: '', email: '', phone: '', location: '',
    linkedin: '', github: '', portfolio: '', summary: '', photo: '',
  },
  education: [],
  experience: [],
  projects: [],
  skills: { languages: [], frameworks: [], tools: [], technologies: [], soft: [] },
  certifications: [],
  achievements: [],
  languages: [],
  volunteer: [],
  publications: [],
  interests: [],
  customSections: [],
})

export function defaultSettingsFor(templateId) {
  const t = getTemplate(templateId)
  return {
    primaryColor: t.color,
    fontFamily: t.font,
    fontSize: 10,
    headingSize: t.headingSize,
    lineHeight: t.lineHeight ?? 1.4,
    sectionSpacing: t.spacing ?? 14,
    margin: t.margin ?? 40,
    sectionOrder: [...t.order],
    hiddenSections: [],
  }
}

export function createBlankResume({ name = 'Untitled resume', templateId = 'modern', data } = {}) {
  const now = Date.now()
  return {
    id: uuid(),
    name,
    templateId,
    createdAt: now,
    updatedAt: now,
    settings: defaultSettingsFor(templateId),
    data: data ?? emptyData(),
  }
}

/** The settings that give a template its look (everything except content and section order). */
export function templateLook(templateId) {
  const d = defaultSettingsFor(templateId)
  return {
    primaryColor: d.primaryColor,
    fontFamily: d.fontFamily,
    headingSize: d.headingSize,
    lineHeight: d.lineHeight,
    sectionSpacing: d.sectionSpacing,
    margin: d.margin,
  }
}

/**
 * Switch a resume to another template. Only `templateId` and the look settings change;
 * `data` (and the user's section order / hidden sections) are carried over untouched.
 */
export function applyTemplate(resume, templateId) {
  if (resume.templateId === templateId) return resume
  return { ...resume, templateId, settings: { ...resume.settings, ...templateLook(templateId) } }
}
