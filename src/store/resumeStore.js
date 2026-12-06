import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { toast } from 'sonner'
import { applyTemplate, createBlankResume, defaultSettingsFor } from '@/data/defaultResume'
import { createDemoData } from '@/data/demoResume'
import { normalizeResume } from '@/utils/resumeValidator'
import { customKey } from '@/utils/resumeData'
import { v4 as uuid } from 'uuid'

const STORAGE_KEY = 'resumeforge-v1'

const safeStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name)
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value)
    } catch {
      toast.error('Could not save: browser storage is full or blocked. Export your resume as JSON to keep a copy.', {
        id: 'storage-error',
      })
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name)
    } catch {
      /* ignore */
    }
  },
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/** Apply fn to one resume; fn returns the same object to signal "no change". */
const patch = (set, id, fn) =>
  set((state) => {
    const current = state.resumes[id]
    if (!current) return state
    const next = fn(current)
    if (next === current) return state
    return { resumes: { ...state.resumes, [id]: { ...next, updatedAt: Date.now() } } }
  })

const withData = (r, key, value) => (same(r.data[key], value) ? r : { ...r, data: { ...r.data, [key]: value } })

export const useResumeStore = create(
  persist(
    (set, get) => ({
      resumes: {},
      seeded: false,

      ensureSeeded: () => {
        if (get().seeded) return
        const demo = createBlankResume({ name: 'Sample resume (Ananya Rao)', templateId: 'modern', data: createDemoData() })
        set({ resumes: { ...get().resumes, [demo.id]: demo }, seeded: true })
      },

      createResume: ({ name, templateId = 'modern', sample = false } = {}) => {
        const resume = createBlankResume({
          name: name?.trim() || 'Untitled resume',
          templateId,
          data: sample ? createDemoData() : undefined,
        })
        set((s) => ({ resumes: { ...s.resumes, [resume.id]: resume } }))
        return resume.id
      },

      duplicateResume: (id) => {
        const src = get().resumes[id]
        if (!src) return null
        const now = Date.now()
        const copy = { ...JSON.parse(JSON.stringify(src)), id: uuid(), name: `${src.name} (copy)`, createdAt: now, updatedAt: now }
        set((s) => ({ resumes: { ...s.resumes, [copy.id]: copy } }))
        return copy.id
      },

      deleteResume: (id) =>
        set((s) => {
          const { [id]: _removed, ...rest } = s.resumes
          return { resumes: rest }
        }),

      renameResume: (id, name) => {
        const clean = name.trim().slice(0, 80)
        if (clean) patch(set, id, (r) => (r.name === clean ? r : { ...r, name: clean }))
      },

      importResume: (raw) => {
        const resume = normalizeResume(raw)
        set((s) => ({ resumes: { ...s.resumes, [resume.id]: resume } }))
        return resume.id
      },

      /** Replace one section (array/object) of resume data. */
      updateSection: (id, key, value) => patch(set, id, (r) => withData(r, key, value)),

      /** Merge text fields into personal info; the photo is managed separately. */
      patchPersonal: (id, values) =>
        patch(set, id, (r) => {
          const next = { ...r.data.personal, ...values, photo: r.data.personal.photo }
          return same(next, r.data.personal) ? r : { ...r, data: { ...r.data, personal: next } }
        }),

      setPhoto: (id, photo) =>
        patch(set, id, (r) => ({ ...r, data: { ...r.data, personal: { ...r.data.personal, photo } } })),

      updateSettings: (id, partial) =>
        patch(set, id, (r) => {
          const next = { ...r.settings, ...partial }
          return same(next, r.settings) ? r : { ...r, settings: next }
        }),

      /** Switching templates keeps all content; it only adopts the template's look. */
      setTemplate: (id, templateId) => patch(set, id, (r) => applyTemplate(r, templateId)),

      resetSettings: (id) =>
        patch(set, id, (r) => {
          const d = defaultSettingsFor(r.templateId)
          const customIds = r.data.customSections.map((c) => customKey(c.id))
          return { ...r, settings: { ...d, sectionOrder: [...d.sectionOrder, ...customIds] } }
        }),

      addCustomSection: (id, title) => {
        const cid = uuid()
        patch(set, id, (r) => ({
          ...r,
          data: { ...r.data, customSections: [...r.data.customSections, { id: cid, title: title.trim() || 'Custom section', items: [] }] },
          settings: { ...r.settings, sectionOrder: [...r.settings.sectionOrder, customKey(cid)] },
        }))
        return cid
      },

      renameCustomSection: (id, cid, title) =>
        patch(set, id, (r) => ({
          ...r,
          data: { ...r.data, customSections: r.data.customSections.map((c) => (c.id === cid ? { ...c, title } : c)) },
        })),

      updateCustomItems: (id, cid, items) =>
        patch(set, id, (r) => {
          const sec = r.data.customSections.find((c) => c.id === cid)
          if (!sec || same(sec.items, items)) return r
          return { ...r, data: { ...r.data, customSections: r.data.customSections.map((c) => (c.id === cid ? { ...c, items } : c)) } }
        }),

      removeCustomSection: (id, cid) =>
        patch(set, id, (r) => ({
          ...r,
          data: { ...r.data, customSections: r.data.customSections.filter((c) => c.id !== cid) },
          settings: {
            ...r.settings,
            sectionOrder: r.settings.sectionOrder.filter((k) => k !== customKey(cid)),
            hiddenSections: r.settings.hiddenSections.filter((k) => k !== customKey(cid)),
          },
        })),

      /** Manual save: state is already persisted on every change, this bumps the timestamp. */
      touch: (id) => patch(set, id, (r) => ({ ...r })),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ resumes: s.resumes, seeded: s.seeded }),
    },
  ),
)
