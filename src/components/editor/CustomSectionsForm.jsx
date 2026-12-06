import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { CUSTOM_ITEM } from '@/data/sections'
import ListForm from './ListForm'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/Dialog'
import { inputClass } from '@/components/ui/Field'
import { useResumeStore } from '@/store/resumeStore'

export default function CustomSectionsForm({ resume }) {
  const { id, data } = resume
  const add = useResumeStore((s) => s.addCustomSection)
  const rename = useResumeStore((s) => s.renameCustomSection)
  const update = useResumeStore((s) => s.updateCustomItems)
  const remove = useResumeStore((s) => s.removeCustomSection)
  const [title, setTitle] = useState('')
  const [toDelete, setToDelete] = useState(null)

  const create = (e) => {
    e.preventDefault()
    if (data.customSections.length >= 12) {
      toast.error('You can add up to 12 custom sections.')
      return
    }
    add(id, title || 'Custom section')
    setTitle('')
  }

  return (
    <div className="space-y-4">
      {data.customSections.map((sec) => (
        <div key={sec.id} className="rounded-xl border p-3">
          <div className="mb-3 flex items-end gap-2">
            <div className="flex-1">
              <label htmlFor={`cs-${sec.id}`} className="mb-1.5 block text-sm font-medium">Section title</label>
              <input id={`cs-${sec.id}`} value={sec.title} maxLength={80} className={inputClass} onChange={(e) => rename(id, sec.id, e.target.value)} />
            </div>
            <Button variant="ghost" size="icon" aria-label={`Delete section ${sec.title}`} onClick={() => setToDelete(sec)}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
          <ListForm def={CUSTOM_ITEM} items={sec.items} onChange={(items) => update(id, sec.id, items)} />
        </div>
      ))}
      <form onSubmit={create} className="flex items-end gap-2">
        <div className="flex-1">
          <label htmlFor="new-custom" className="mb-1.5 block text-sm font-medium">New custom section</label>
          <input id="new-custom" value={title} maxLength={80} placeholder="e.g. Speaking, Awards, Open-source" className={inputClass} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <Button type="submit" variant="secondary">
          <Plus className="h-4 w-4" aria-hidden="true" /> Add section
        </Button>
      </form>
      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={() => remove(id, toDelete.id)}
        title="Delete this section?"
        description={`"${toDelete?.title}" and everything in it will be removed from this resume.`}
        confirmLabel="Delete section"
        danger
      />
    </div>
  )
}
