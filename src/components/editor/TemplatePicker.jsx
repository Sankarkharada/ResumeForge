import { memo, useMemo } from 'react'
import { TEMPLATE_LIST } from '@/data/templates'
import { templateLook } from '@/data/defaultResume'
import { ResumeThumbnail } from '@/preview/ResumeThumbnail'
import { cn } from '@/lib/utils'

const Option = memo(function Option({ tpl, resume, selected, onSelect }) {
  // Show the user's own content in each template, using that template's default look.
  const sample = useMemo(
    () => ({ ...resume, templateId: tpl.id, settings: { ...resume.settings, ...templateLook(tpl.id) } }),
    [resume, tpl],
  )
  return (
    <button
      type="button"
      onClick={() => onSelect(tpl.id)}
      aria-pressed={selected}
      className={cn('rounded-xl border p-2 text-left transition-colors hover:bg-muted', selected && 'border-primary ring-2 ring-primary')}
    >
      <ResumeThumbnail resume={sample} className="rounded-md border" />
      <span className="mt-2 block text-sm font-medium">{tpl.name}</span>
    </button>
  )
})

export default function TemplatePicker({ resume, onSelect }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {TEMPLATE_LIST.map((t) => (
        <Option key={t.id} tpl={t} resume={resume} selected={resume.templateId === t.id} onSelect={onSelect} />
      ))}
    </div>
  )
}
