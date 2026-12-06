import { SECTION_KEYS } from '@/data/defaultResume'
import { isMeaningful } from '@/utils/text'

export const customKey = (id) => `custom:${id}`
export const isCustomKey = (key) => key.startsWith('custom:')

export function sectionHasContent(key, data) {
  switch (key) {
    case 'summary':
      return !!data.personal.summary?.trim()
    case 'skills':
      return Object.values(data.skills).some((list) => list?.length > 0)
    case 'interests':
      return data.interests.length > 0
    default:
      if (isCustomKey(key)) {
        const sec = data.customSections.find((c) => customKey(c.id) === key)
        return !!sec && sec.items.some(isMeaningful)
      }
      return Array.isArray(data[key]) && data[key].some(isMeaningful)
  }
}

/** Sections to draw, in the user's order, skipping hidden and empty ones. */
export function visibleSectionKeys(resume) {
  const { data, settings } = resume
  const known = new Set([...SECTION_KEYS, ...data.customSections.map((c) => customKey(c.id))])
  return settings.sectionOrder.filter(
    (k) => known.has(k) && !settings.hiddenSections.includes(k) && sectionHasContent(k, data),
  )
}
