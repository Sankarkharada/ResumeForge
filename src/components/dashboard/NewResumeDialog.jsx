import { useEffect, useId, useState } from 'react'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { inputClass } from '@/components/ui/Field'
import { TEMPLATE_LIST } from '@/data/templates'

export default function NewResumeDialog({ open, onClose, onCreate, defaultTemplate = 'modern' }) {
  const [name, setName] = useState('')
  const [templateId, setTemplateId] = useState(defaultTemplate)
  const [sample, setSample] = useState(false)
  useEffect(() => {
    if (open) setTemplateId(defaultTemplate)
  }, [open, defaultTemplate])
  const nameId = useId()
  const tplId = useId()

  const submit = (e) => {
    e.preventDefault()
    onCreate({ name: name.trim() || 'Untitled resume', templateId, sample })
    setName('')
    setSample(false)
  }

  return (
    <Dialog open={open} onClose={onClose} title="Create a new resume" description="You can change the template and every detail later.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor={nameId} className="mb-1.5 block text-sm font-medium">Resume name</label>
          <input id={nameId} autoFocus value={name} maxLength={80} placeholder="e.g. Frontend developer - 2026" className={inputClass} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label htmlFor={tplId} className="mb-1.5 block text-sm font-medium">Template</label>
          <select id={tplId} value={templateId} className={inputClass} onChange={(e) => setTemplateId(e.target.value)}>
            {TEMPLATE_LIST.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={sample} onChange={(e) => setSample(e.target.checked)} className="h-4 w-4 accent-[hsl(var(--primary))]" />
          Start with sample content so I can see how it looks
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Create resume</Button>
        </div>
      </form>
    </Dialog>
  )
}
