import { Briefcase, BadgeCheck, BookOpen, Check, ChevronDown, FolderGit2, GraduationCap, HeartHandshake, Languages, LayoutList, Sparkles, Trophy, User, Wrench } from 'lucide-react'
import { EDITOR_SECTIONS, LIST_SECTIONS } from '@/data/sections'
import { sectionHasContent } from '@/utils/resumeData'
import { useResumeStore } from '@/store/resumeStore'
import { cn } from '@/lib/utils'
import PersonalForm from './PersonalForm'
import ListForm from './ListForm'
import SkillsForm from './SkillsForm'
import InterestsForm from './InterestsForm'
import CustomSectionsForm from './CustomSectionsForm'

const ICONS = { User, Briefcase, GraduationCap, FolderGit2, Wrench, BadgeCheck, Trophy, Languages, HeartHandshake, BookOpen, Sparkles, LayoutList }

const filled = (key, data) => {
  if (key === 'personal') return !!(data.personal.fullName && data.personal.email)
  if (key === 'custom') return data.customSections.some((c) => c.items.length > 0)
  return sectionHasContent(key, data)
}

export default function ContentPanel({ resume, openKey, onOpenChange }) {
  const updateSection = useResumeStore((s) => s.updateSection)

  const renderBody = (sec) => {
    if (sec.key === 'personal') return <PersonalForm resume={resume} />
    if (sec.key === 'skills') return <SkillsForm resume={resume} />
    if (sec.key === 'interests') return <InterestsForm resume={resume} />
    if (sec.key === 'custom') return <CustomSectionsForm resume={resume} />
    return <ListForm def={LIST_SECTIONS[sec.key]} items={resume.data[sec.key]} onChange={(items) => updateSection(resume.id, sec.key, items)} />
  }

  return (
    <div className="space-y-2">
      {EDITOR_SECTIONS.map((sec, idx) => {
        const Icon = ICONS[sec.icon]
        const isOpen = openKey === sec.key
        const done = filled(sec.key, resume.data)
        const firstAdditional = sec.additional && !EDITOR_SECTIONS[idx - 1]?.additional
        return (
          <div key={sec.key}>
            {firstAdditional && <p className="px-1 pb-1 pt-4 text-xs font-medium text-muted-foreground">Additional sections</p>}
            <section className="rounded-xl border bg-card">
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`panel-${sec.key}`}
                  onClick={() => onOpenChange(isOpen ? '' : sec.key)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-muted/60"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="flex-1 text-sm font-semibold">{sec.label}</span>
                  {done && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-success/15 text-success" title="Section has content">
                      <Check className="h-3 w-3" aria-label="Complete" />
                    </span>
                  )}
                  <ChevronDown className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')} aria-hidden="true" />
                </button>
              </h3>
              {isOpen && (
                <div id={`panel-${sec.key}`} className="border-t p-3 sm:p-4">
                  {renderBody(sec)}
                </div>
              )}
            </section>
          </div>
        )
      })}
    </div>
  )
}
