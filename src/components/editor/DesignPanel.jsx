import { useId, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { COLOR_PRESETS, FONT_LIST, getTemplate } from '@/data/templates'
import { SETTINGS_LIMITS } from '@/data/defaultResume'
import { useResumeStore } from '@/store/resumeStore'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/Dialog'
import { inputClass } from '@/components/ui/Field'
import { cn } from '@/lib/utils'
import TemplatePicker from './TemplatePicker'
import SectionOrderList from './SectionOrderList'

function Slider({ label, value, limits, step, unit = '', onChange }) {
  const id = useId()
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <label htmlFor={id} className="font-medium">{label}</label>
        <span className="tabular-nums text-muted-foreground">{value}{unit}</span>
      </div>
      <input id={id} type="range" min={limits[0]} max={limits[1]} step={step} value={value} className="w-full" onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  )
}

const Group = ({ title, children }) => (
  <section className="rounded-xl border bg-card p-4">
    <h3 className="mb-3 text-sm font-semibold">{title}</h3>
    {children}
  </section>
)

export default function DesignPanel({ resume }) {
  const { id, settings } = resume
  const updateSettings = useResumeStore((s) => s.updateSettings)
  const setTemplate = useResumeStore((s) => s.setTemplate)
  const resetSettings = useResumeStore((s) => s.resetSettings)
  const [confirmReset, setConfirmReset] = useState(false)
  const set = (key) => (value) => updateSettings(id, { [key]: value })

  return (
    <div className="space-y-4">
      <Group title="Template">
        <TemplatePicker
          resume={resume}
          onSelect={(tid) => {
            setTemplate(id, tid)
            toast.success(`Switched to ${getTemplate(tid).name}. Your content is unchanged.`)
          }}
        />
      </Group>

      <Group title="Colour and font">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Primary colour">
          {COLOR_PRESETS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Use colour ${c}`}
              aria-pressed={settings.primaryColor.toLowerCase() === c}
              onClick={() => set('primaryColor')(c)}
              className={cn('h-7 w-7 rounded-full border-2 border-card ring-1 ring-border', settings.primaryColor.toLowerCase() === c && 'ring-2 ring-foreground')}
              style={{ backgroundColor: c }}
            />
          ))}
          <label className="ml-1 flex items-center gap-2 text-xs text-muted-foreground">
            Custom
            <input type="color" value={settings.primaryColor} onChange={(e) => set('primaryColor')(e.target.value)} className="h-7 w-9 cursor-pointer rounded border bg-transparent p-0.5" aria-label="Custom colour" />
          </label>
        </div>
        <label htmlFor="font-family" className="mb-1.5 mt-4 block text-sm font-medium">Font family</label>
        <select id="font-family" className={inputClass} value={settings.fontFamily} onChange={(e) => set('fontFamily')(e.target.value)}>
          {FONT_LIST.map((f) => (
            <option key={f.id} value={f.id}>{f.label}</option>
          ))}
        </select>
        <p className="mt-1.5 text-xs text-muted-foreground">These fonts are built into every PDF reader, so text stays selectable and matches the preview.</p>
      </Group>

      <Group title="Size and spacing">
        <div className="space-y-4">
          <Slider label="Font size" value={settings.fontSize} limits={SETTINGS_LIMITS.fontSize} step={0.5} unit=" pt" onChange={set('fontSize')} />
          <Slider label="Heading size" value={settings.headingSize} limits={SETTINGS_LIMITS.headingSize} step={0.5} unit=" pt" onChange={set('headingSize')} />
          <Slider label="Line spacing" value={settings.lineHeight} limits={SETTINGS_LIMITS.lineHeight} step={0.05} onChange={set('lineHeight')} />
          <Slider label="Section spacing" value={settings.sectionSpacing} limits={SETTINGS_LIMITS.sectionSpacing} step={1} unit=" pt" onChange={set('sectionSpacing')} />
          <Slider label="Page margins" value={settings.margin} limits={SETTINGS_LIMITS.margin} step={1} unit=" pt" onChange={set('margin')} />
        </div>
      </Group>

      <Group title="Section order and visibility">
        <p className="mb-3 text-xs text-muted-foreground">Drag to reorder, or focus a handle and press space, then the arrow keys. The eye hides a section without deleting it.</p>
        <SectionOrderList resume={resume} />
      </Group>

      <Button variant="secondary" className="w-full" onClick={() => setConfirmReset(true)}>
        <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset customization
      </Button>
      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          resetSettings(id)
          toast.success('Customization reset. Your content is unchanged.')
        }}
        title="Reset customization?"
        description="Colour, font, sizes, spacing, margins and section order return to this template's defaults. Your content is not affected."
        confirmLabel="Reset"
      />
    </div>
  )
}
